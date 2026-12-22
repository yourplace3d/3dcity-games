const location = n => n.file + ':' + n.line;
const range = n => location(n) + '-' + n.endLine;
const counts = items => {
  const result = {};
  for (const { kind } of items) result[kind] = (result[kind] ?? 0) + 1;
  return result;
};

function touched(nodes, diff) {
  const result = new Set();
  let file;
  for (const line of diff.split('\n')) {
    if (line.startsWith('+++ b/')) file = line.slice(6);
    const match = /^@@ .*?\+(\d+)(?:,(\d+))? @@/.exec(line);
    if (!match) continue;
    const start = Number(match[1]), end = start + Number(match[2] ?? 1) - 1;
    const overlap = nodes.filter(n => n.file === file && n.kind !== 'file' &&
      n.line <= (end < start ? start : end) && n.endLine >= (end < start ? start + 1 : start));
    for (const n of overlap) {
      // A change confined to a method should not pull in the entire class.
      if (!overlap.some(child => child !== n && child.line >= n.line && child.endLine <= n.endLine &&
        child.line <= start && child.endLine >= end && child.id.startsWith(n.id + '.'))) result.add(n);
    }
  }
  return [...result];
}

function adjacency(edges, forward) {
  const links = new Map();
  for (const e of edges) {
    const key = forward ? e.from : e.to;
    if (!links.has(key)) links.set(key, []);
    links.get(key).push(e);
  }
  return links;
}

function tree(roots, links, forward, depth, byId) {
  // Choose the shortest path before rendering the tree so a deep first
  // encounter cannot hide a shallower caller's descendants.
  const queue = roots.map(id => ({ id, level: 0, children: [] }));
  const seen = new Map(queue.map(r => [r.id, r]));
  for (const parent of queue) {
    if (parent.level >= depth) continue;
    for (const e of links.get(parent.id) ?? []) {
      if (e.kind !== 'call') continue;
      const id = forward ? e.to : e.from;
      const previous = seen.get(id);
      if (previous) {
        previous.repeated = true;
        continue;
      }
      const child = { id, level: parent.level + 1, repeated: false,
        file: byId.get(e.from).file, line: e.line, children: [] };
      parent.children.push(child);
      seen.set(id, child);
      queue.push(child);
    }
  }
  const rows = [];
  const stack = queue.slice(0, roots.length).reverse();
  while (stack.length) {
    const { children, ...row } = stack.pop();
    if (row.level) rows.push(row);
    stack.push(...children.reverse());
  }
  return rows;
}

// Search backwards in breadth-first order. A file target includes its declarations.
// A named import can also reach a symbol passed around as a value without calling it.
function tests(roots, links, byId) {
  const queue = roots.map(id => [id]);
  const seen = new Set(roots), found = new Map();
  for (const path of queue) {
    const node = byId.get(path[0]);
    if (node.file.startsWith('tests/') && !found.has(node.file))
      found.set(node.file, { file: node.file, path });
    const add = id => {
      if (seen.has(id)) return;
      seen.add(id);
      queue.push([id, ...path]);
    };
    for (const e of links.get(node.id) ?? []) {
      if (e.kind === 'call' || e.kind === 'import') add(e.from);
    }
    if (node.exported) {
      const name = node.id.split(':').at(-1);
      for (const e of links.get(node.file) ?? []) {
        if (e.kind === 'import' && e.names.some(s => s === '*' || s.startsWith('* as ') ||
          s.replace(/^type /, '').split(' ')[0] === name)) add(e.from);
      }
    }
  }
  return [...found.values()];
}

// State belongs to the property. Keep both declarations individually
// addressable for find/refs, and never combine members from different files.
function accessorPair(matches) {
  if (matches.length !== 2 || !matches.every(n => n.kind === 'accessor')) return false;
  const [a, b] = matches;
  const name = n => n.id.split(':').at(-1);
  return a.file === b.file && name(a) === name(b) &&
    matches.some(n => /\bget\s/.test(n.signature)) && matches.some(n => /\bset\s/.test(n.signature));
}

export function query(graph, command, target = '', options = {}) {
  const { nodes, edges } = graph;
  const byId = new Map(nodes.map(n => [n.id, n]));
  const rows = [];
  const add = (text, data) => rows.push({ text, ...data });
  let status = 0;
  let subjects = [];
  let footer;
  const describe = n => add([n.id, n.kind, range(n), n.signature, n.doc].filter(Boolean).join('  '), { node: n });
  const reference = e => {
    const file = byId.get(e.from).file;
    add(file + ':' + e.line + '  ' + e.kind + '  ' + e.from + (e.names ? '  ' + e.names.join(', ') : ''),
      { file, ...e });
  };
  if (command === 'stats') {
    const files = counts(nodes).file;
    add('files ' + files, { files });
    for (const [label, items] of [['nodes', nodes], ['edges', edges]]) {
      const kinds = counts(items);
      add(label + ' ' + items.length + '  ' + Object.entries(kinds).map(pair => pair.join(' ')).join(', '),
        { [label]: items.length, kinds });
    }
    add('build ' + graph.buildMs + ' ms  cache ' + (graph.hit ? 'hit' : 'miss'),
      { buildMs: graph.buildMs, hit: graph.hit });
  } else if (command === 'outline') {
    for (const n of nodes) {
      if (n.file !== target || n.kind === 'file' || (options.match &&
        !(n.id + ' ' + n.signature + ' ' + n.doc).toLowerCase().includes(options.match.toLowerCase()))) continue;
      const name = n.id.split(':').at(-1);
      add('  '.repeat(name.split('.').length - 1) + [n.id, n.kind, range(n), n.doc].filter(Boolean).join('  '),
        { node: n });
    }
    if (byId.get(target)?.kind !== 'file') status = 1;
  } else if (command === 'find' && options.like) {
    nodes.filter(n => n.kind !== 'file' && n.id.toLowerCase().includes(target.toLowerCase())).forEach(describe);
  } else {
    if (command === 'changed') {
      subjects = touched(nodes, options.diff ?? '');
      subjects.forEach(describe);
    } else {
      subjects = byId.has(target) ? [byId.get(target)] : nodes.filter(n => n.id.endsWith(target));
      if (subjects.length !== 1 && !(command === 'state' && accessorPair(subjects))) {
        status = subjects.length ? 2 : 1;
        subjects.forEach(describe);
      } else if (command === 'find') describe(subjects[0]);
    }
    if (!status && command !== 'find') {
      const roots = subjects.flatMap(n => n.kind === 'file' && command !== 'refs'
        ? nodes.filter(item => item.file === n.file).map(item => item.id) : [n.id]);
      const forward = command === 'callees';
      const links = adjacency(edges, forward);
      const uses = links.get(subjects[0]?.id) ?? [];
      if (command === 'refs') {
        uses.slice().sort((a, b) => byId.get(a.from).file.localeCompare(byId.get(b.from).file) ||
          a.line - b.line).forEach(reference);
      } else if (command === 'state') {
        for (const kind of ['write', 'read']) {
          const group = subjects.flatMap(n => links.get(n.id) ?? []).filter(e =>
            e.kind === kind || (kind === 'read' && e.kind === 'call'));
          add(kind + 's (' + group.length + ')', { kind, count: group.length });
          group.forEach(reference);
        }
      } else {
        const impact = command === 'impact' || command === 'changed';
        if (command !== 'tests') {
          const calls = tree(roots, links, forward, impact ? 3 : options.depth ?? 1, byId);
          add((forward ? 'calls' : 'called by') + ' (' + calls.filter(r => r.level === 1).length + ')',
            { direction: forward ? 'callees' : 'callers' });
          for (const r of calls) add('  '.repeat(r.level) + r.id + '  ' + location(r) +
            (r.repeated ? ' (seen)' : ''), r);
        }
        if (impact || command === 'tests') {
          const results = tests(roots, links, byId);
          for (const r of results) add((r.file === r.path[0] ? '' : r.file + '  ') + r.path.join(' → '), r);
          if (results.length) footer = 'npx vitest run ' + results.map(r => r.file).join(' ');
          else add('no linked tests', { count: 0 });
        }
      }
    }
  }
  if (status === 1) add('not found ' + target, { target });
  const warnings = [];
  if (!status && subjects.length && command !== 'find') {
    for (const u of graph.unseen) {
      if (subjects.some(n => n.kind === 'file' ? n.file === u.file :
        (u.key && n.id.endsWith('.' + u.key)) || (!u.key && u.receiver &&
          n.id.split(':').at(-1).startsWith(u.receiver + '.'))))
        warnings.push(location(u) + ' ' + u.expression);
    }
    warnings.push('browser checks (window.game) and dynamic keys outside the type checker');
  }
  const limit = 40 - Number(!!footer) - Number(!!warnings.length);
  const more = !options.all && rows.length > limit ? rows.length - limit + 1 : 0;
  if (more) rows.splice(limit - 1);
  if (more) add('… ' + more + ' more (--all)', { more });
  if (footer) add(footer, { command: footer });
  if (warnings.length) add('not seen: ' + warnings.join(', '), { unseen: warnings });
  return { status, rows };
}
