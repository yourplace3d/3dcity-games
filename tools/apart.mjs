// Runs browser checks in a copy of the repository of their own, so that work in this folder can go on meanwhile:
// the dev server a check starts reloads its page on any change on disk, and an edit in the middle of a run
// mixes two versions. The copy holds what is committed (HEAD, or --at), its own node_modules and its own dist/;
// edits that are not committed are left out, and named. It is removed at the end; the logs stay.
//   node tools/apart.mjs pump-test first-minute-test
//   node tools/apart.mjs --at origin/main garage-test      another version, without checking it out here
// One check after the other; a second call beside it is fine on 4 cores (AGENTS.md). Run from inside the repository.
// SHOTS, OUT and PHONE_SHOT may be relative to the folder this is started from.
import { spawn, spawnSync } from 'node:child_process';
import { cpSync, createWriteStream, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';

const { values, positionals } = parseArgs({ options: { at: { type: 'string', default: 'HEAD' } }, allowPositionals: true });
const names = positionals.map((p) => basename(p, '.mjs'));
if (!names.length) {
  console.error('Usage: node tools/apart.mjs [--at <commit>] <check> [<check> ...]   (names from tools/, such as ui-test)');
  process.exit(2);
}
const git = (cwd, ...args) => {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`git ${args[0]}: ${r.stderr.trim()}`);
  return r.stdout.trim();
};
const here = git(process.cwd(), 'rev-parse', '--show-toplevel');
const commit = git(here, 'rev-parse', '--verify', `${values.at}^{commit}`);
if (!existsSync(join(here, 'node_modules'))) throw new Error(`no node_modules in ${here}: run npm ci there first`);

const home = mkdtempSync(join(tmpdir(), '3da-apart-'));
const copy = join(home, 'copy');
const logs = join(home, 'logs');
mkdirSync(logs);

const env = { ...process.env };
for (const k of ['SHOTS', 'OUT', 'PHONE_SHOT']) if (env[k]) env[k] = resolve(env[k]);

let child = null;
/** Runs a command in the copy, its output to the screen and to a log; gives its exit code. */
const run = (name, cmd, args) => new Promise((done, fail) => {
  const log = createWriteStream(join(logs, `${name}.log`));
  child = spawn(cmd, args, { cwd: copy, env, stdio: ['ignore', 'pipe', 'pipe'] });
  for (const s of [child.stdout, child.stderr]) s.on('data', (d) => { process.stdout.write(d); log.write(d); });
  child.on('error', fail);
  child.on('close', (code, signal) => { child = null; log.end(); done(code ?? signal); });
});

let stopped = false;
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => { stopped = true; child?.kill(s); });

const results = [];
try {
  git(here, 'worktree', 'add', '--detach', copy, commit);
  for (const n of names) if (!existsSync(join(copy, 'tools', `${n}.mjs`))) throw new Error(`no tools/${n}.mjs at ${commit.slice(0, 8)}`);
  // a copy and not a link: the dev server keeps a cache in node_modules/.vite, which two folders must not share
  const modules = join(here, 'node_modules');
  cpSync(modules, join(copy, 'node_modules'), { recursive: true, verbatimSymlinks: true, filter: (p) => !p.startsWith(join(modules, '.vite')) });
  console.log(`Copy of ${git(here, 'log', '-1', '--format=%h %s', commit)}\n  in ${copy}`);
  const open = git(here, 'status', '--short');
  if (open && values.at === 'HEAD') console.log(`Not committed, so not in the copy:\n${open}`);

  if (names.some((n) => /\bdist\b|\bpreview\(/.test(readFileSync(join(copy, 'tools', `${n}.mjs`), 'utf8')))) {
    const code = await run('build', process.execPath, ['node_modules/vite/bin/vite.js', 'build']);
    if (code !== 0 && !stopped) throw new Error(`the build failed (${code})`);
  }
  for (const n of names) {
    if (stopped) break;
    console.log(`\n== ${n}`);
    const from = Date.now();
    const code = await run(n, process.execPath, [`tools/${n}.mjs`]);
    results.push({ n, code, s: Math.round((Date.now() - from) / 1000) });
  }
} finally {
  rmSync(copy, { recursive: true, force: true });
  git(here, 'worktree', 'prune');
}
console.log(`\nAt ${commit.slice(0, 8)}, logs in ${logs}`);
for (const r of results) console.log(`  ${r.code === 0 ? 'ok    ' : 'FAILED'} ${r.n} (${r.s} s${r.code === 0 ? '' : `, exit ${r.code}`})`);
if (stopped) console.log('  stopped before the end');
process.exitCode = !stopped && results.every((r) => r.code === 0) ? 0 : 1;
