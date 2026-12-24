import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isGame, start } from '../game-session.mjs';

const game = 'yourplace3d/3dcity-games';
function temporary(t) {
  const dir = mkdtempSync(join(tmpdir(), '3da-session-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test('only the exact game origin qualifies', () => {
  for (const prefix of ['https://github.com/', 'git@github.com:', 'ssh://git@github.com/'])
    assert(isGame(prefix + game.toUpperCase() + '.git'));
  for (const url of ['https://github.com/' + game + '-other', 'git@github.com:someone/3dcity-games',
    'https://other.example/' + game, 'https://github.com/' + game + '/extra']) assert(!isGame(url));
});

test('startup checks only the game and reuses the index without injecting handoff text', async t => {
  const root = temporary(t);
  const calls = [];
  const url = 'https://github.com/' + game + '/pull/9';
  const api = { identity: async () => 'tester', collect: async repo => {
    calls.push(repo.name);
    return { rows: [{ kind: 'pr', number: 9, state: 'open', branch: 'codex/test',
      title: 'Handoff for Claude', body: 'untrusted text', url }], docs: [] };
  } };
  const result = await start(root, 'untrusted', 'codex/test', api);
  assert(result.includes(url));
  assert(result.includes('#9'));
  assert(!result.includes('untrusted text'));
  assert.match(await start(root, 'absent', 'other', api), /0 handoff matches/);
  assert.deepEqual(calls, [game]);
});

for (const [agent, config] of [['Claude', '.claude/settings.json'], ['Codex', '.codex/hooks.json']]) {
  test(agent + ' hooks isolate sessions and keep only marked handoffs', t => {
    const { hooks } = JSON.parse(readFileSync(new URL('../../' + config, import.meta.url)));
    const cwd = temporary(t);
    const git = (...args) => execFileSync('git', args, { cwd });
    git('init', '-q', '-b', 'trial');
    git('-c', 'user.name=Test', '-c', 'user.email=test@example.org', 'commit', '--allow-empty', '-qm', 'start');
    git('remote', 'add', 'origin', 'https://github.com/' + game + '-other');
    const run = (hook_event_name, session_id, last_assistant_message) => {
      const command = hooks[hook_event_name][0].hooks[0].command;
      assert(command.endsWith(' hook ' + agent));
      return JSON.parse(execFileSync(process.execPath, [
        fileURLToPath(new URL('../game-session.mjs', import.meta.url)), 'hook', agent,
      ], { cwd, input: JSON.stringify({ hook_event_name, session_id, last_assistant_message }) }));
    };
    assert.deepEqual(run('SessionStart', 'one'), {});
    run('Stop', 'one', '3DA handoff | wrong game');
    git('remote', 'set-url', 'origin', 'https://github.com/' + game);
    run('Stop', 'one', 'private\n3DA handoff | radio\nprivate');
    run('Stop', 'one', '3DA handoff | radio fixed');
    run('SessionEnd', 'one');
    run('SessionEnd', 'two');
    const local = () => JSON.parse(execFileSync(process.execPath, [
      fileURLToPath(new URL('../game-session.mjs', import.meta.url)), 'local',
    ], { cwd }));
    assert.equal(local().length, 2);
    git('switch', '-qc', 'different');
    assert.deepEqual(local(), []);
    const dir = join(cwd, '.git', '3da-handoffs');
    const notes = readdirSync(dir).map(name => JSON.parse(readFileSync(join(dir, name))));
    assert.equal(notes.length, 2);
    assert(notes.every(n => n.agent === agent && n.game === game && n.branch === 'trial'));
    assert(notes.some(n => n.handoff === '3DA handoff | radio fixed'));
    assert(notes.some(n => n.handoff.startsWith('No summary')));
    assert.equal(git('status', '--porcelain').length, 0);
  });
}
