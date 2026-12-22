import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { snapshot } from './cache.mjs';
import { documentPath, pulls, selectRepos } from './sources.mjs';
import { search } from './search.mjs';

const repo = {
  name: 'team/game', indexed: true, branch: 'main',
  rows: [
    { kind: 'branch', branch: 'main', sha: 'aa', title: 'Release', url: '/main' },
    { kind: 'branch', branch: 'claude/replay', sha: 'bb12345678', title: 'Replay', url: '/work' },
    { kind: 'commit', sha: 'aa', date: '2025-02-01', title: 'Start', parents: [], url: '/aa' },
    { kind: 'commit', sha: 'bb12345678', date: '2025-03-01', title: 'Replay', parents: ['aa'],
      body: 'Claude-Session: https://claude.ai/code/session_12345678', url: '/bb' },
    { kind: 'pr', number: 2, state: 'draft', branch: 'claude/replay', base: 'main', sha: 'bb12345678',
      title: '#2 Replay', body: 'session_12345678', url: '/pr' },
    { kind: 'comment', number: 2, title: '#2 Replay', branch: 'claude/replay', url: '/comment',
      date: '2025-04-01', body: 'For Codex — stationary replay. See bb12345. ?token=hidden' },
  ],
  docs: [
    { path: 'DEVLOG.md', sha: 'aa', branches: ['main'], body: '## Now\n**Live** today\n\nOwner approved café' },
    { path: 'DEVLOG.md', sha: 'bb12345678', branches: ['claude/replay'], body: '## Now\n**Live** yesterday\n\nOwner approved café' },
    { path: 'Now/T-01.md', sha: 'aa', branches: ['main', 'claude/replay'], body: '# Replay\nPending review' },
  ],
};
const data = { projects: [repo, { name: 'team/other', indexed: true, docs: [],
  rows: [{ kind: 'pr', number: 2, title: '#2 Different', url: '/other' }] }] };
const hits = (...args) => search(data, ...args).results;

test('a note can be found with no repository or branch name', () => {
  const [note] = hits('handoffs', 'stationary REPLAY');
  assert.equal(note.url, '/comment');
  assert.doesNotMatch(note.excerpt, /hidden/);
  assert.equal(hits('handoffs', 'T-01')[0].kind, 'card');
  const related = hits('related', 'stationary');
  assert(related.some(r => r.linked && r.url === '/pr'));
  assert(related.some(r => r.linked && r.url === '/bb'));
  assert(related.every(r => r.repo === repo.name));
  assert.equal(hits('prs', '#2', { scope: repo.name }).length, 1);
});

test('agent context stays distinct from a recorded session', () => {
  const [session, context] = hits('sessions');
  assert.equal(session.session, 'https://claude.ai/code/session_12345678');
  assert.equal(session.records, 2);
  assert.equal(context.kind, 'branch');
  assert.equal(context.session, undefined);
});

test('branch scope follows ancestry, including commits without branch labels', () => {
  assert.deepEqual(hits('history', '', { branch: 'main' }).map(r => r.sha), ['aa']);
  assert.deepEqual(hits('history', '', { branch: 'claude/replay' }).map(r => r.url), ['/comment','/bb','/aa','/pr']);
  assert.equal(hits('branches', 'replay')[0].state, 'draft');
  assert.equal(hits('find', 'stationary', { branch: 'main' }).length, 0);
});

test('default branch wins over stale copies, with source line numbers', () => {
  assert.deepEqual(hits('live').map(r => r.excerpt), ['**Live** today']);
  assert.equal(hits('decisions', 'cafe').length, 1);
  assert.match(hits('find', 'cafe')[0].url, /aa\/DEVLOG.md#L4$/);
  assert.equal(hits('unfinished', 'T-01')[0].kind, 'card');
  assert.equal(hits('stats')[0].counts.comments, 1);
  assert.equal(hits('repos', '', { limit: 1 }).length, 1);
});

test('new project repositories are selected automatically, with explicit opt-in for others', () => {
  const visible = ['yourplace3d/3da-new', 'yourplace3d/other', 'else/extra', 'else/unrelated'].map(name => ({ name }));
  const selected = selectRepos(visible, ['else/extra']);
  assert.deepEqual(selected.map(r => r.indexed), [true, true, false]);
  assert(documentPath('docs/status.md'));
  assert(documentPath('HANDOFF.md'));
  assert(!documentPath('docs/fixture/README.md'));
  assert(!documentPath('src/index.ts'));
});

test('PRs and review notes beyond page one are searchable', async () => {
  let n = 0;
  const rows = await pulls('team/game', async (...args) => {
    n++;
    if (n === 2) assert(args.includes('after=next'));
    const pr = { number: n, title: 'Task', state: 'OPEN', isDraft: true,
      reviews: { nodes: [{ body: 'For Claude', author: { login: 'tester' } }], pageInfo: {} } };
    return JSON.stringify({ data: { repository: { pullRequests: {
      nodes: [pr], pageInfo: { hasNextPage: n === 1, endCursor: 'next' },
    } } } });
  });
  assert.equal(rows[2].state, 'draft');
  assert.equal(rows[3].author, 'tester');
  assert.equal(rows[3].number, 2);
});

test('refresh on use, forced refresh, failure recovery and account isolation', async t => {
  const root = mkdtempSync(join(tmpdir(), 'index-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  let account = 'one', time = 0, calls = 0, warning;
  const provider = {
    identity: async () => account,
    discover: async () => [{ name: repo.name, indexed: true }],
    collect: async () => ({ rows: [{ kind: 'branch', branch: String(++calls) }], docs: [], warning }),
  };
  const read = opts => snapshot({ root, ...opts }, provider, () => time);
  await assert.rejects(read({ offline: true }), /No local/);
  await read();
  assert.equal(statSync(join(root, account, 'index-v1.gz')).mode & 0o777, 0o600);
  time = 899999;
  await read();
  assert.equal(calls, 1);
  time++;
  assert.equal((await read()).projects[0].rows[0].branch, '2');
  warning = 'missing comments';
  assert.match((await read({ refresh: true })).errors[0], /missing comments/);
  assert.equal((await read({ offline: true })).projects[0].rows[0].branch, '2');
  warning = undefined;
  account = 'two';
  assert.equal((await read()).projects[0].rows[0].branch, '4');
});

test('PR numbers are not prefixes', () => {
  const page = { projects: [{ ...repo, rows: [...repo.rows, { kind: 'pr', title: '#21 Other' }] }] };
  assert.equal(search(page, 'prs', '#2').total, 1);
});

test('Codex thread references group with their trailers and stay distinct from task links', () => {
  const id = '00000000-1111-2222-3333-444444444444';
  const bodies = ['Codex-Session: ' + id, 'codex://threads/' + id, 'https://chatgpt.com/codex/tasks/task_12345678'];
  const rows = bodies.map((body, i) => ({ kind: 'comment', title: 'Test', body, url: '/' + i }));
  const result = search({ projects: [{ ...repo, rows, docs: [] }] }, 'sessions');
  assert.equal(result.total, 2);
  assert.equal(result.results[0].session, bodies[1]);
  assert.equal(result.results[0].records, 2);
  assert.equal(result.results[1].session, bodies[2]);
});
