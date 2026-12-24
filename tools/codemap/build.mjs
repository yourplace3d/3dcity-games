import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, readdirSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { createHash } from 'node:crypto';

const version = 5;
const require = createRequire(import.meta.url);
const local = (root, path) => relative(root, path).split(sep).join('/');

function fingerprint(root, dependencies) {
  const hash = createHash('sha256').update(String(version));
  // Do not reuse a graph from a checkout without the assertion warnings.
  hash.update(readFileSync(new URL(import.meta.url)));
  const inputs = ['tsconfig.json', 'package.json', 'package-lock.json', ...dependencies];
  for (const dir of ['src', 'tests']) {
    for (const file of readdirSync(join(root, dir), { recursive: true })) {
      if (/\.(?:[cm]?tsx?|json)$/.test(file)) inputs.push(join(dir, file));
    }
  }
  for (const path of inputs.sort()) {
    const stat = statSync(join(root, path), { throwIfNoEntry: false });
    hash.update(JSON.stringify([path, stat?.size, stat?.mtimeMs]));
  }
  return hash.digest('hex');
}

export function load(root = process.cwd()) {
  root = resolve(root);
  const dir = join(root, 'node_modules/.cache/codemap');
  const path = join(dir, 'graph.json');
  try {
    const { key, dependencies, graph } = JSON.parse(readFileSync(path, 'utf8'));
    if (key === fingerprint(root, dependencies)) return { ...graph, hit: true };
  } catch (error) {
    if (error.code !== 'ENOENT' && !(error instanceof SyntaxError)) throw error;
  }
  const start = performance.now();
  const ts = require('typescript');
  const config = ts.getParsedCommandLineOfConfigFile(join(root, 'tsconfig.json'), {}, {
    ...ts.sys, onUnRecoverableConfigFileDiagnostic(d) { throw Error(String(d.messageText)); },
  });
  if (config.errors.length) throw Error(String(config.errors[0].messageText));
  const program = ts.createProgram(config.fileNames, config.options);
  const files = program.getSourceFiles();
  const project = [], dependencies = [];
  for (const file of files) {
    const path = local(root, file.fileName);
    if (/^(src|tests)\//.test(path)) project.push(file);
    else dependencies.push(path);
  }
  const graph = index(ts, program.getTypeChecker(), root, project);
  graph.buildMs = Math.round(performance.now() - start);
  const key = fingerprint(root, dependencies);
  mkdirSync(dir, { recursive: true });
  const temp = path + '.' + process.pid;
  writeFileSync(temp, JSON.stringify({ key, dependencies, graph }));
  renameSync(temp, path);
  return { ...graph, hit: false };
}

function declarationKind(ts, n, file) {
  if (ts.isFunctionDeclaration(n) || ts.isFunctionExpression(n)) return 'function';
  if (ts.isClassLike(n)) return 'class';
  if (ts.isInterfaceDeclaration(n)) return 'interface';
  if (ts.isTypeAliasDeclaration(n)) return 'type';
  if (ts.isEnumDeclaration(n)) return 'enum';
  if (ts.isVariableDeclaration(n) && ts.isVariableDeclarationList(n.parent) &&
      ts.isSourceFile(n.parent.parent.parent))
    return n.parent.flags & ts.NodeFlags.Const ? 'const' : 'let';
  if (ts.isObjectLiteralExpression(n.parent)) {
    if (file === 'src/lang/en.ts' && n.parent.parent.name?.text === 'en') return 'text';
    return;
  }
  if (ts.isMethodDeclaration(n) || ts.isMethodSignature(n)) return 'method';
  if (ts.isAccessor(n)) return 'accessor';
  if (ts.isPropertyDeclaration(n) || ts.isPropertySignature(n) ||
      (ts.isParameter(n) && ts.isParameterPropertyDeclaration(n, n.parent)))
    return 'field';
}

function usage(ts, name) {
  let n = name;
  if (ts.isPropertyAccessExpression(n.parent) && n.parent.name === n) n = n.parent;
  while (ts.isParenthesizedExpression(n.parent) || ts.isNonNullExpression(n.parent)) n = n.parent;
  const p = n.parent;
  if (p.expression === n) {
    if (ts.isCallExpression(p) || ts.isNewExpression(p)) return 'call';
    if (ts.isExpressionWithTypeArguments(p) && ts.isHeritageClause(p.parent))
      return p.parent.token === ts.SyntaxKind.ExtendsKeyword ? 'extends' : 'implements';
  }
  if (ts.isBinaryExpression(p) && p.left === n && ts.isAssignmentOperator(p.operatorToken.kind))
    return 'write';
  if ((ts.isPrefixUnaryExpression(p) || ts.isPostfixUnaryExpression(p)) &&
      [ts.SyntaxKind.PlusPlusToken, ts.SyntaxKind.MinusMinusToken].includes(p.operator)) return 'write';
  return ts.isPartOfTypeNode(name) || ts.isTypeQueryNode(p) ? 'type' : 'read';
}

function index(ts, checker, root, files) {
  const nodes = [], pending = [], unseen = [];
  const importedBindings = new Map();
  const assertions = [];
  const byDeclaration = new Map(), groups = new Map();
  const unalias = s => s && s.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(s) : s;
  for (const source of files) {
    const file = local(root, source.fileName);
    const line = pos => source.getLineAndCharacterOfPosition(pos).line + 1;
    const module = { id: file, file, kind: 'file', line: 1, endLine: line(source.end),
      signature: '', doc: '', exported: false };
    nodes.push(module);
    byDeclaration.set(source, module);

    function visit(n, owner) {
      const kind = n.name && declarationKind(ts, n, file);
      if (kind) {
        const statement = ts.isVariableDeclaration(n) ? n.parent.parent : n;
        const name = n.name.text ?? n.name.getText();
        const id = kind === 'text' ? 'Texts.' + name : owner === module ? name : owner.id + '.' + name;
        const comment = statement.jsDoc?.at(-1)?.comment;
        const doc = (ts.getTextOfJSDocComment(comment) ?? '').replace(/\s+/g, ' ').split(/(?<=[.!?]) /)[0];
        owner = { id, file, kind, line: line(statement.getStart()), endLine: line(n.end),
          signature: statement.getText().split(/\r?\n/, 1)[0], doc,
          exported: !!(ts.getCombinedModifierFlags(statement) & ts.ModifierFlags.Export) };
        nodes.push(owner);
        byDeclaration.set(n, owner);
        if (!groups.has(id)) groups.set(id, []);
        groups.get(id).push(owner);
      }
      // An explicit double assertion can make a private method appear as
      // an unrelated field on a test interface. Keep the two symbols distinct.
      if (file.startsWith('tests/') && ts.isAsExpression(n) && ts.isAsExpression(n.expression) &&
          n.expression.type.kind === ts.SyntaxKind.UnknownKeyword) {
        const original = checker.getTypeAtLocation(n.expression.expression);
        const asserted = checker.getTypeAtLocation(n);
        for (const property of asserted.getProperties()) {
          const member = original.getProperty(property.name);
          if (member && member !== property) assertions.push({
            file, original: member.valueDeclaration, asserted: property.valueDeclaration,
          });
        }
      }
      if (ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) {
        if (n.moduleSpecifier) {
          const target = checker.getSymbolAtLocation(n.moduleSpecifier)?.declarations?.[0];
          const clause = n.importClause ?? n.exportClause;
          const bindings = clause?.namedBindings ?? n.exportClause;
          const names = [n.importClause?.name, ...(bindings?.elements ?? (bindings ? [bindings] : []))]
            .filter(Boolean).map(b => b.getText());
          if (!clause && ts.isExportDeclaration(n)) names.push('*');
          pending.push({ owner, target, kind: 'import', names, line: line(n.getStart()) });
        }
        return;
      }
      if (ts.isCallExpression(n) && n.expression.kind === ts.SyntaxKind.ImportKeyword &&
          n.arguments.length && ts.isStringLiteralLike(n.arguments[0])) {
        const target = checker.getSymbolAtLocation(n.arguments[0])?.declarations?.[0];
        const names = [];
        const awaited = n.parent;
        if (ts.isAwaitExpression(awaited) && ts.isVariableDeclaration(awaited.parent) &&
            ts.isObjectBindingPattern(awaited.parent.name)) {
          // Unlike static import aliases, these locals resolve to BindingElements.
          const namespace = checker.getTypeAtLocation(awaited);
          for (const binding of awaited.parent.name.elements) {
            if (binding.dotDotDotToken || !ts.isIdentifier(binding.name)) continue;
            const key = (binding.propertyName ?? binding.name).text;
            if (!key) continue;
            names.push(key === binding.name.text ? key : key + ' as ' + binding.name.text);
            const symbol = namespace.getProperty(key);
            if (symbol) importedBindings.set(binding, unalias(symbol));
          }
        }
        pending.push({ owner: module, target, kind: 'import', names, line: line(n.getStart()) });
      }
      if (ts.isElementAccessExpression(n)) {
        unseen.push({ file, line: line(n.getStart()), expression: n.getText().replace(/\s+/g, ' '),
          key: ts.isStringLiteralLike(n.argumentExpression) ? n.argumentExpression.text : null,
          receiver: checker.getTypeAtLocation(n.expression).symbol?.name });
      }
      if (ts.isIdentifier(n) || ts.isPrivateIdentifier(n)) {
        const p = n.parent;
        const symbol = checker.getSymbolAtLocation(n);
        const shorthand = ts.isShorthandPropertyAssignment(p) && p.name === n;
        if (shorthand || (p.name !== n || ts.isPropertyAccessExpression(p))) {
          const s = unalias(shorthand ? checker.getShorthandAssignmentValueSymbol(p) : symbol);
          if (s) pending.push({ owner, symbol: s, kind: usage(ts, n), line: line(n.getStart()),
            bindingKey: ts.isBindingElement(p) && p.propertyName === n ? p : undefined });
        }
      }
      ts.forEachChild(n, child => visit(child, owner));
    }
    visit(source, module);
  }

  // Resolve forward references and transient (mapped type) symbols after the single walk.
  for (const [id, group] of groups) {
    if (group.length === 1) continue;
    for (const [i, node] of group.entries()) {
      const duplicate = group.some(other => other !== node && other.file === node.file);
      const suffix = duplicate ? ':' + node.line + '.' + i : '';
      node.id = node.file + suffix + ':' + id;
    }
  }
  const edges = [];
  for (const { owner, target, symbol, bindingKey, ...edge } of pending) {
    const imported = importedBindings.get(symbol?.valueDeclaration);
    if (bindingKey && importedBindings.has(bindingKey)) continue;
    const declarations = (imported ?? symbol)?.declarations ?? [target];
    const declaration = declarations.find(d => d &&
      (edge.kind === 'write' ? ts.isSetAccessorDeclaration(d) : ts.isGetAccessorDeclaration(d)))
      ?? declarations.find(d => d?.body && byDeclaration.has(d)) ?? declarations[0];
    const to = byDeclaration.get(declaration);
    if (to) edges.push({ from: owner.id, to: to.id, ...edge });
  }
  // The interface may also be used for other objects. Warn only about
  // same-file calls, never infer a direct call edge from the assertion.
  const possible = new Map();
  for (const { file, original, asserted } of assertions) {
    const member = byDeclaration.get(original), alias = byDeclaration.get(asserted);
    if (!member || !alias || member === alias) continue;
    const key = file + ':' + alias.id;
    if (!possible.has(key)) possible.set(key, new Set());
    possible.get(key).add(member.id);
  }
  const filesById = new Map(nodes.map(n => [n.id, n.file]));
  for (const edge of edges) {
    if (edge.kind !== 'call') continue;
    const file = filesById.get(edge.from);
    for (const target of possible.get(file + ':' + edge.to) ?? []) {
      unseen.push({ file, line: edge.line, target, key: null, expression: 'possible call via cast to ' + edge.to });
    }
  }
  return { nodes, edges, unseen };
}
