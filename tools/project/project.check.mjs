import test from 'node:test';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { snapshot } from './cache.mjs';
import { conversations, discover, documentPath, missingBlobs, pulls, selectRepos } from './sources.mjs';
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

function cacheFixture(t) {
  const cacheHome = mkdtempSync(join(tmpdir(), 'index-test-'));
  t.after(() => rmSync(cacheHome, { recursive: true, force: true }));
  const root = join(cacheHome, '3da-project');
  const provider = {
    login: 'one', time: 1000,
    identity: async () => provider.login,
    discover: async () => ({ projects: [{ name: repo.name, indexed: true }] }),
    collect: async () => ({ rows: [{ kind: 'branch', branch: provider.login }], docs: [], warning: provider.warning }),
  };
  return { root, cacheHome, provider, read: options => snapshot({ root, ...options }, provider, () => provider.time) };
}

test('refresh after 15 minutes, with a private file and fallback to the last complete snapshot', async t => {
  const { root, read, provider } = cacheFixture(t);
  let calls = 0;
  provider.collect = async () => ({ rows: [{ kind: 'branch', branch: String(++calls) }], docs: [], warning: provider.warning });
  await assert.rejects(read({ offline: true }), /No local/);
  await read();
  assert.equal(statSync(join(root, provider.login, 'index-v1.gz')).mode & 0o777, 0o600);
  provider.time += 899999;
  await read();
  assert.equal(calls, 1);
  provider.time++;
  assert.equal((await read()).projects[0].rows[0].branch, '2');
  provider.warning = 'missing comments';
  assert.match((await read({ refresh: true })).errors[0], /missing comments/);
  assert.equal((await read({ offline: true })).projects[0].rows[0].branch, '2');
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

test('related follows referenced commits in branch ancestry only', () => {
  const branch = 'claude/replay';
  // The handoff mentions both the feature's parent and a sibling on another branch.
  const page = { projects: [{ ...repo, rows: [
    { kind: 'branch', branch, sha: 'dd12345678', url: '/work' },
    { kind: 'commit', sha: 'bb12345678', parents: [], url: '/bb' },
    { kind: 'commit', sha: 'cc12345678', parents: ['bb12345678'], url: '/cc' },
    { kind: 'commit', sha: 'dd12345678', parents: ['bb12345678'], url: '/dd' },
    { kind: 'comment', branch, title: 'Followup', body: 'See bb12345 and cc12345', url: '/note' },
  ] }] };
  const links = search(page, 'related', 'followup', { branch }).results.filter(r => r.kind === 'commit');
  assert.deepEqual(links.map(r => r.url), ['/bb']);
  assert(links[0].linked);
  assert(hits('related', 'stationary', { branch }).some(r => r.kind === 'commit' && r.url === '/bb'));
});

test('returning to a cached account never silently selects another offline snapshot', async t => {
  const { read, provider } = cacheFixture(t);
  await read();
  provider.login = 'two';
  await read();
  provider.login = 'one';
  assert.equal((await read()).account, 'one');
  provider.identity = () => { throw Error('offline'); };
  await assert.rejects(read({ offline: true }), /--account/);
  for (const account of ['one', 'two']) {
    const saved = await read({ offline: true, account });
    assert.equal(saved.account, account);
    assert.equal(saved.projects[0].rows[0].branch, account);
  }
  await assert.rejects(read({ offline: true, account: 'unknown' }), /No local/);
  await assert.rejects(read({ offline: true, account: '../one' }), /Invalid/);
  await assert.rejects(read({ account: 'one' }), /--offline/);
});

test('partial and fatal refresh failures stay visible until the next complete refresh', async t => {
  const { read, provider } = cacheFixture(t);
  const saved = await read();
  provider.time++;
  provider.warning = 'missing reviews';
  assert.match((await read({ refresh: true })).errors[0], /missing reviews/);
  for (const offline of [false, true]) {
    const cached = await read({ offline });
    assert.equal(cached.time, saved.time);
    assert.match(cached.errors[0], /missing reviews/);
    assert.equal(cached.lastAttempt, provider.time);
  }
  provider.warning = undefined;
  provider.login = 'two';
  assert.deepEqual((await read()).errors, []);
  provider.login = 'one';
  provider.time++;
  const discover = provider.discover;
  provider.discover = async () => { throw Error('collection failed'); };
  await assert.rejects(read({ refresh: true }), /collection failed/);
  assert.match((await read()).errors[0], /collection failed/);
  provider.discover = discover;
  provider.time++;
  await read({ refresh: true });
  const clean = await read({ offline: true, account: 'one' });
  assert.equal(clean.time, provider.time);
  assert.equal(clean.lastAttempt, clean.time);
  assert.deepEqual(clean.errors, []);
});

test('offline CLI identifies the account, warns on stale data and returns exit 2', async t => {
  const { read, provider, cacheHome } = cacheFixture(t);
  const cli = (...args) => spawnSync(process.execPath, [
    fileURLToPath(new URL('../project.mjs', import.meta.url)), 'stats', '--offline', ...args,
  ], { encoding: 'utf8', env: { ...process.env, XDG_CACHE_HOME: cacheHome } });
  await read();
  provider.time++;
  provider.warning = 'reviews unavailable';
  await read({ refresh: true });
  const result = cli();
  assert.equal(result.status, 2);
  assert.match(result.stderr, /Offline snapshot for one/);
  assert.match(result.stderr, /reviews unavailable/);
  const json = cli('--json', '--account', 'one');
  assert.equal(json.status, 2);
  const response = JSON.parse(json.stdout);
  assert.equal(response.account, 'one');
  assert.equal(response.asOf, new Date(1000).toISOString());
  assert.equal(response.lastAttempt, new Date(1001).toISOString());
  assert.match(response.errors[0], /reviews unavailable/);
  provider.login = 'two';
  provider.warning = undefined;
  await read();
  const ambiguous = cli();
  assert.equal(ambiguous.status, 1);
  assert.equal(ambiguous.stdout, '');
  assert.match(ambiguous.stderr, /--account/);
  assert.equal(cli('--account', 'two').status, 0);
});

test('visible companion IDs survive renames without adding unseen projects', () => {
  const selected = selectRepos([
    { name: 'team/renamed', id: 1501260798 },
    { name: 'yourplace3d/second', id: 1460346711 },
    { name: 'team/unrelated', id: 99 },
  ], []);
  assert.deepEqual(selected.map(r => [r.name, r.indexed]), [['team/renamed', true], ['yourplace3d/second', true]]);
  assert.deepEqual(selectRepos([], []), []);
});

test('restricted listings still resolve explicit repositories and the default game', async () => {
  const api = async command => {
    if (command === '--paginate') throw Error('HTTP 403');
    assert.match(command, /^repos\//);
    return JSON.stringify({ name: command.slice(6), branch: 'main' });
  };
  const result = await discover(['org/game', 'org/maps'], api);
  assert.deepEqual(result.projects.map(p => p.name), ['org/game', 'org/maps', 'yourplace3d/3dcity-games']);
  assert(result.projects.every(p => p.indexed));
  assert.equal(result.notices.length, 2);
  assert.deepEqual(result.errors, []);
  assert.equal((await discover([], api)).projects[0].name, 'yourplace3d/3dcity-games');
});

test('REST fallback restarts pagination and includes reviews and handoff comments', async () => {
  const calls = [];
  const api = async (command, path) => {
    calls.push(command === 'graphql' ? command : path);
    if (command === 'graphql') {
      if (calls.length > 1) throw Error('GraphQL unavailable');
      return JSON.stringify({ data: { repository: { pullRequests: {
        nodes: [{ number: 3 }], pageInfo: { hasNextPage: true, endCursor: 'next' },
      } } } });
    }
    assert.equal(command, '--paginate');
    if (path.includes('/pulls?state=all&')) return JSON.stringify({
      number: 3, title: 'Run', state: 'closed', merged_at: 'today', head: { ref: 'fix', sha: 'abc' },
      base: { ref: 'main' }, html_url: 'https://github.com/team/game/pull/3',
    });
    if (path.includes('/pulls/3/reviews?')) return JSON.stringify({ body: 'Approved', author: { login: 'test' } });
    if (path.includes('/issues/comments?')) return JSON.stringify({ url: 'https://github.com/team/game/pull/3#issuecomment-1', body: 'For Claude' });
    return '';
  };
  const { rows, warning } = await conversations('team/game', api);
  assert.deepEqual(calls.slice(0, 2), ['graphql', 'graphql']);
  assert(!warning);
  assert.deepEqual(rows.map(r => [r.kind, r.number, r.branch]), [['pr', 3, 'fix'], ['review', 3, 'fix'], ['comment', 3, 'fix']]);
  assert.equal(rows[0].state, 'merged');
  assert.equal(rows[0].sha, 'abc');
  assert.equal(rows[1].author, 'test');
});

test('missing Markdown is determined without asking Git 2.43 to look up absent objects', async () => {
  const git = async (...args) => {
    assert(args.includes('--batch-all-objects'));
    return Buffer.from('cached\nother\n');
  };
  assert.deepEqual(await missingBlobs(git, ['cached', 'absent']), ['absent']);
});

test('a first partial snapshot is usable offline and cached for 15 minutes', async t => {
  const { read, provider } = cacheFixture(t);
  let calls = 0;
  provider.collect = async () => ({ rows: [], docs: [], warning: ++calls < 3 ? 'comment gap' : undefined });
  const first = await read();
  provider.time++;
  for (const offline of [true, false]) {
    const cached = await read({ offline });
    assert.equal(cached.time, first.time);
    assert.match(cached.errors[0], /comment gap/);
  }
  assert.equal(calls, 1);
  provider.time += 900000;
  const second = await read();
  assert.equal(calls, 2);
  assert.equal((await read({ offline: true })).time, second.time);
  assert.deepEqual((await read({ refresh: true })).errors, []);
  assert.deepEqual((await read({ offline: true })).errors, []);
});

test('unknown branch is distinct from a known branch with no matches', () => {
  assert.throws(() => hits('find', 'none', { branch: 'typo' }), /branch.*typo/i);
  assert.throws(() => hits('find', 'none', { branch: 'main', scope: 'team/other' }), /branch.*main/i);
  assert.deepEqual(hits('find', 'none', { branch: 'main', scope: repo.name }), []);
});

test('a branch name cannot turn unrelated paragraphs into hits', () => {
  const found = hits('find', 'replay', { branch: 'claude/replay' });
  assert(found.some(r => r.kind === 'card'));
  assert(!found.some(r => r.title.includes('DEVLOG.md')));
});

test('one blocked discussion endpoint cannot erase other handoffs', async () => {
  const { rows, warning } = await conversations('team/game', async (command, path) => {
    if (command === 'graphql' || path.includes('/pulls?')) throw Error('PRs unavailable');
    if (path.includes('/issues/comments?')) return JSON.stringify({
      url: 'https://github.com/team/game/pull/42#issuecomment-1', body: 'For Codex',
    });
    return '';
  });
  assert.match(warning, /PRs unavailable/);
  assert.equal(rows[0].number, 42);
  assert.equal(rows[0].body, 'For Codex');
});

test('one unavailable repository does not cause a retry loop for the others', async t => {
  const { read, provider } = cacheFixture(t);
  const extras = ['team/game', 'team/maps'];
  let calls = 0;
  provider.discover = async () => ({
    projects: extras.map(name => ({ name, indexed: true })), notices: ['limited scope'],
  });
  provider.collect = async project => {
    calls++;
    if (project.name === 'team/maps') throw Error('unavailable');
    return { rows: repo.rows, docs: [] };
  };
  await read({ extras });
  const result = await read({ extras });
  assert.equal(calls, 2);
  assert.deepEqual(result.notices, ['limited scope']);
  assert.match(result.errors[0], /team\/maps: unavailable/);
  assert.equal(search(result, 'handoffs', 'stationary').results[0].url, '/comment');
});

const game = 'yourplace3d/3dcity-games';
const maps = 'Adam2kg/Maps';
const auto = 'Adam2kg/3da-Maps';

function restricted(t) {
  const fixture = cacheFixture(t);
  const collected = [];
  fixture.provider.discover = names => discover(names, async command => {
    if (command === '--paginate') throw Error('HTTP 403');
    const name = [game, maps, auto].find(n => 'repos/' + n.toLowerCase() === command.toLowerCase());
    if (!name) throw Error('HTTP 404');
    return JSON.stringify({ name, branch: 'main' });
  });
  fixture.provider.collect = async ({ name }) => {
    collected.push(name);
    return { rows: name === game ? repo.rows : [], docs: [] };
  };
  const stats = scope => spawnSync(process.execPath, [
    fileURLToPath(new URL('../project.mjs', import.meta.url)), 'stats', '--offline', '--repo', scope, '--json',
  ], { encoding: 'utf8', env: { ...process.env, PROJECT_REPOS: '', XDG_CACHE_HOME: fixture.cacheHome } });
  return { ...fixture, collected, stats };
}

test('mixed PROJECT_REPOS keeps the lower-case request alongside the game', async t => {
  const { read, collected } = restricted(t);
  const result = await read({ extras: [game, maps.toLowerCase()], refresh: true });
  assert.deepEqual(collected.sort(), [maps, game]);
  assert.deepEqual(result.requested, [game, maps]);
  assert.deepEqual(result.errors, []);
});

test('a lone lower-case request resolves without an access error', async t => {
  const { read, collected } = restricted(t);
  const result = await read({ extras: [maps.toLowerCase()], refresh: true });
  assert(collected.includes(maps));
  assert(result.requested.includes(maps));
  assert.deepEqual(result.errors, []);
});

test('warm --repo ignores case without collecting or replacing the snapshot', async t => {
  const { read, provider, collected, stats } = restricted(t);
  const first = await read({ extras: [game, auto] });
  collected.length = 0;
  provider.time++;
  const scope = auto.toLowerCase();
  const next = await read({ scope });
  assert.deepEqual(collected, []);
  assert.equal(next.time, first.time);
  assert.deepEqual((await read({ offline: true })).projects, first.projects);
  const result = stats(scope);
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout).results.map(r => r.repo), [auto]);
});

test('plain search after a restricted --repo refresh still finds the game', async t => {
  const { read } = restricted(t);
  await read({ scope: maps, refresh: true });
  const result = await read();
  assert.equal(search(result, 'related', 'stationary').results[0]?.repo, game);
  assert(result.notices.some(n => n.includes(game) && n.includes(maps)));
});

test('a missing requested repository exits 2 and names the gap', async t => {
  const { read, stats } = restricted(t);
  await read({ extras: [game, 'org/missing'] });
  const result = stats('org/missing');
  assert.equal(result.status, 2, result.stderr);
  const response = JSON.parse(result.stdout);
  assert.match(response.errors.join(' '), /org\/missing/);
  assert.deepEqual(response.results, []);
});

test('shared document links to the requested branch head', () => {
  const [doc] = hits('find', 'Pending review', { branch: 'claude/replay' });
  assert.equal(doc.sha, 'bb12345678');
  assert.equal(doc.url, 'https://github.com/team/game/blob/bb12345678/Now/T-01.md#L2');
});

test('case variants resolve once and listed projects need no direct lookup', async () => {
  const lookups = [];
  const result = await discover([maps.toLowerCase(), maps, game.toUpperCase()], async (command, path) => {
    if (command === '--paginate') return path.startsWith('orgs/') ? JSON.stringify({ name: game }) : '';
    lookups.push(command);
    return JSON.stringify({ name: maps });
  });
  assert.deepEqual(lookups, ['repos/' + maps.toLowerCase()]);
  assert.deepEqual(result.requested, [maps, game]);
  assert(selectRepos([{ name: maps }], [maps.toLowerCase()])[0].indexed);
});

test('no accessible requested repository reports the name and exit 2', async t => {
  const { read, provider } = cacheFixture(t);
  provider.discover = names => discover(names, async command => {
    if (command === '--paginate') return '';
    throw Error('HTTP 404');
  });
  await assert.rejects(read({ scope: 'org/missing' }), { exitCode: 2, message: /org\/missing: HTTP 404/ });
});
