// Shared by Claude Code and Codex. Only the game is eligible for automatic collection.
import { execFileSync } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { snapshot } from './project/cache.mjs';
import { collect, identity } from './project/sources.mjs';
import { search } from './project/search.mjs';

const game = 'yourplace3d/3dcity-games';
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();

export function isGame(url) {
  return /^(?:https:\/\/github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)yourplace3d\/3dcity-games(?:\.git)?\/?$/i.test(url);
}

export async function start(root, topic, branch, api = { identity, collect }) {
  // --repo alone filters results but normal project discovery can still fetch other projects.
  const data = await snapshot({ root, scope: game }, {
    identity: api.identity, collect: api.collect,
    discover: async () => ({ projects: [{ name: game, branch: 'main', indexed: true }] }),
  });
  // A new work branch may have no matches yet. Never substitute another task.
  const query = topic || (branch === 'main' || branch === 'HEAD' ? '3DA handoff |' : branch);
  const { results, total } = search(data, 'handoffs', query, { scope: game, limit: 5 });
  const prs = data.projects[0].rows.filter(r => r.kind === 'pr' && r.branch === branch &&
    ['open', 'draft'].includes(r.state)).map(r => '#' + r.number);
  // Never inject indexed prose into a hook's instruction context.
  return [`Index as of ${new Date(data.time).toISOString()} · ${total} handoff matches`,
    'Open PR candidates for this branch (verify head repository and SHA): ' + (prs.join(', ') || 'none'),
    ...results.map(r => r.url).filter(url => url?.startsWith('https://github.com/' + game + '/')),
    ...(data.errors.length ? ['Incomplete index. Verify coverage on GitHub.'] : [])].join('\n');
}

function localNotes(branch) {
  const dir = git('rev-parse', '--git-path', '3da-handoffs');
  let names;
  try { names = readdirSync(dir); }
  catch (error) { if (error.code === 'ENOENT') return []; throw error; }
  return names.filter(name => /^[a-f0-9]{64}\.json$/.test(name))
    .map(name => JSON.parse(readFileSync(join(dir, name), 'utf8')))
    .filter(note => note.game === game && note.branch === branch)
    .sort((a, b) => b.time.localeCompare(a.time)).slice(0, 3);
}

function finish(event, agent, branch, sha) {
  if (!event.session_id) return;
  const dir = git('rev-parse', '--git-path', '3da-handoffs');
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const key = createHash('sha256').update(JSON.stringify([agent, event.session_id, branch])).digest('hex');
  const path = join(dir, key + '.json');
  const note = event.last_assistant_message?.split(/\r?\n/).findLast(line => line.startsWith('3DA handoff | '));
  // Preserve a substantive note across follow-up questions and SessionEnd.
  const record = JSON.stringify({ game, agent, branch, sha, time: new Date().toISOString(),
    handoff: note?.slice(0, 1000) || 'No summary recorded. Verify the task and checks before continuing.' });
  if (!note) {
    try { writeFileSync(path, record, { flag: 'wx', mode: 0o600 }); }
    catch (e) { if (e.code !== 'EEXIST') throw e; }
    return;
  }
  const temp = path + '.' + randomUUID();
  writeFileSync(temp, record, { flag: 'wx', mode: 0o600 });
  renameSync(temp, path);
}

async function main() {
  const [, , mode, ...args] = process.argv;
  const hook = mode === 'hook';
  const event = hook ? JSON.parse(readFileSync(0, 'utf8')) : {};
  if (!isGame(git('remote', 'get-url', 'origin'))) {
    if (hook) return console.log('{}');
    throw Error('Wrong origin. Expected github.com/' + game);
  }
  const branch = git('rev-parse', '--abbrev-ref', 'HEAD');
  const sha = git('rev-parse', 'HEAD');
  if (mode === 'local') return console.log(JSON.stringify(localNotes(branch), null, 2));
  if (hook && ['Stop', 'SessionEnd'].includes(event.hook_event_name)) {
    finish(event, args[0], branch, sha);
    return console.log('{}');
  }
  if (hook ? event.hook_event_name !== 'SessionStart' : mode !== 'start')
    throw Error('Use node tools/game-session.mjs start [topic]');
  const root = join(process.env.XDG_CACHE_HOME || join(homedir(), '.cache'), '3da-game-session');
  let context = `3DA · ${game} · ${branch} · ${sha}\n`;
  try {
    if (localNotes(branch).length) context += 'Local notes for this branch: node tools/game-session.mjs local\n';
    context += await start(root, hook ? '' : args.join(' '), branch);
  } catch {
    context += 'Index unavailable. Check gh auth status and verify Now and the game PRs directly.';
    if (!hook) process.exitCode = 1;
  }
  console.log(hook ? JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart',
    additionalContext: context } }) : context);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
