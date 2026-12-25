// Read only GitHub and our own bare mirrors. Never run code from indexed repositories.
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

function run(program, args, input) {
  return new Promise((resolve, reject) => {
    const child = execFile(program, args, {
      encoding: 'buffer', maxBuffer: 128 << 20, timeout: 180000,
      env: { ...process.env, GH_PROMPT_DISABLED: '1', GIT_TERMINAL_PROMPT: '0',
        GIT_NO_LAZY_FETCH: '1', GH_HOST: 'github.com' },
    }, (error, stdout, stderr) => {
      if (error) {
        const message = stderr.toString().split('\n').find(s => /HTTP |fatal:|error:|gh:/.test(s));
        reject(new Error(message?.slice(0, 220) || (program + ' failed (' + error.code + ')')));
      } else resolve(stdout);
    });
    child.stdin.on('error', () => {}); // execFile reports a failed reader above.
    child.stdin.end(input);
  });
}

async function gh(...args) {
  return (await run('gh', ['api', '--hostname', 'github.com', ...args])).toString();
}

export const identity = () => gh('user', '--jq', '.login').then(s => s.trim());

async function pages(path, filter, api = gh) {
  const data = await api('--paginate', path + (path.includes('?') ? '&' : '?') + 'per_page=100', '--jq', '.[] | ' + filter + ' | @json');
  return data.trim() ? data.trim().split('\n').map(line => JSON.parse(line)) : [];
}

// Only match companion IDs in the signed-in user's visible repositories.
// Keep private names out of this public checkout and follow repository renames.
const companions = [1501260798, 1460346711];

export const sameRepo = (a, b) => a.toLowerCase() === b.toLowerCase();

export function selectRepos(visible, extras) {
  const result = new Map();
  for (const repo of visible) {
    const [org, name] = repo.name.split('/');
    const team = org.toLowerCase() === 'yourplace3d';
    const project = companions.includes(repo.id) || (team ? /^3d(a($|-)|city|[-]city$)/i.test(name)
      : /^Adam2kg$/i.test(org) && /^3da-/i.test(name));
    const indexed = project || extras.some(name => sameRepo(name, repo.name));
    if (team || indexed) result.set(repo.name.toLowerCase(), { ...repo, indexed });
  }
  return [...result.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export async function discover(extras, api = gh) {
  const fields = '{id,name:.full_name,branch:.default_branch,private:.private,description:.description,archived:.archived}';
  const notices = [], errors = [];
  async function listing(path, query) {
    try {
      return await pages(path, query, api);
    } catch (error) {
      // A repository-bound session may read named projects but cannot enumerate them.
      if (/HTTP 403|sessions are bound/i.test(error.message) && !/rate limit/i.test(error.message))
        notices.push(path + ' listing denied. Discovery is limited. Use PROJECT_REPOS or --repo for known repositories.');
      else errors.push(path + ': ' + error.message);
      return [];
    }
  }
  const visible = await listing('orgs/yourplace3d/repos', fields);
  const filter = '(.owner.login=="Adam2kg" and (.name|startswith("3da-")))';
  const companionsFilter = companions.map(id => '.id==' + id).join(' or ');
  visible.push(...await listing('user/repos', 'select(' + filter + ' or ' + companionsFilter + ') | ' + fields));
  const limited = notices.length > 0 || errors.length > 0;
  const requested = [];
  for (const name of limited ? [...extras, 'yourplace3d/3dcity-games'] : extras) {
    if (requested.some(n => sameRepo(n, name))) continue;
    if (!/^[\w.-]+\/[\w.-]+$/.test(name) || name.split('/').some(s => /^\.+$/.test(s)))
      throw Error('Expected owner/repository');
    let repo = visible.find(r => sameRepo(r.name, name));
    try {
      if (!repo) {
        repo = JSON.parse(await api('repos/' + name, '--jq', fields));
        if (!sameRepo(repo.name, name)) throw Error('GitHub returned ' + repo.name);
        visible.push(repo);
      }
      requested.push(repo.name);
    } catch (error) {
      requested.push(name);
      errors.push(name + ': ' + error.message);
    }
  }
  return { projects: selectRepos(visible, requested), requested, limited, notices, errors };
}

// Each connection has its own cursor. Fetch review bodies as well as inline comments.
async function graphqlPulls(name, api) {
  const [owner, repo] = name.split('/');
  const rows = [];
  let cursor = null;
  do {
    const query = `query($owner:String!,$repo:String!,$after:String) {
      repository(owner:$owner,name:$repo) {
        pullRequests(first:50,after:$after) {
          pageInfo { endCursor hasNextPage }
          nodes { author { login } number url title body state isDraft updatedAt headRefName headRefOid baseRefName
            reviews(first:10) { nodes { author { login } body url submittedAt } pageInfo { hasNextPage } }
          }
        }
      }
    }`;
    const args = ['graphql', '-f', 'query=' + query, '-f', 'owner=' + owner, '-f', 'repo=' + repo];
    if (cursor) args.push('-f', 'after=' + cursor);
    const response = JSON.parse(await api(...args));
    if (response.errors) throw Error('Incomplete GitHub pull request response');
    const page = response.data.repository.pullRequests;
    rows.push(...page.nodes);
    cursor = page.pageInfo.hasNextPage ? page.pageInfo.endCursor : null;
  } while (cursor);
  return rows;
}

export async function pulls(name, api = gh, warnings = []) {
  const path = 'repos/' + name + '/pulls';
  let prs;
  try {
    prs = await graphqlPulls(name, api);
  } catch {
    // Restart from page one so a failed GraphQL cursor cannot duplicate PRs.
    const all = await pages(path + '?state=all',
      '{number,title,body,user,html_url,updated_at,merged_at,state,draft,head:{ref:.head.ref,sha:.head.sha},base:{ref:.base.ref}}', api);
    prs = all.map(pr => ({
      number: pr.number, title: pr.title, body: pr.body, author: pr.user, url: pr.html_url,
      updatedAt: pr.updated_at, state: pr.merged_at ? 'MERGED' : pr.state.toUpperCase(), isDraft: pr.draft,
      headRefName: pr.head.ref, headRefOid: pr.head.sha, baseRefName: pr.base.ref,
    }));
  }
  const rows = [];
  for (const pr of prs) {
    const title = '#' + pr.number + ' ' + pr.title;
    rows.push({ kind: 'pr', author: pr.author?.login, number: pr.number, title, body: pr.body, url: pr.url,
      date: pr.updatedAt, state: pr.isDraft && pr.state === 'OPEN' ? 'draft' : pr.state.toLowerCase(),
      branch: pr.headRefName, base: pr.baseRefName, sha: pr.headRefOid });
    let reviews = pr.reviews?.nodes;
    if (!reviews || pr.reviews.pageInfo.hasNextPage) {
      try {
        reviews = await pages(path + '/' + pr.number + '/reviews', '{body,author:.user,url:.html_url,submittedAt:.submitted_at}', api);
      } catch (error) {
        warnings.push('Reviews #' + pr.number + ': ' + error.message);
      }
    }
    for (const review of reviews ?? []) {
      if (review.body) rows.push({ kind: 'review', title, author: review.author?.login, body: review.body,
        date: review.submittedAt, url: review.url, branch: pr.headRefName, number: pr.number });
    }
  }
  return rows;
}

export async function conversations(name, api = gh) {
  const path = 'repos/' + name;
  const warnings = [];
  // One unavailable endpoint should never discard an unrelated handoff.
  async function available(label, request) {
    try { return await request; } catch (error) {
      warnings.push(label + ': ' + error.message);
      return [];
    }
  }
  const rows = await available('PRs', pulls(name, api, warnings));
  const issues = await available('Issues', pages(path + '/issues?state=all',
    'select(.pull_request == null) | {kind:"issue",author:.user.login,number,title,body,date:.updated_at,state,url:.html_url}', api));
  for (const issue of issues) issue.title = '#' + issue.number + ' ' + issue.title;
  rows.push(...issues);
  const parents = new Map(rows.filter(r => ['issue', 'pr'].includes(r.kind)).map(r => [r.number, r]));
  for (const endpoint of ['issues/comments', 'pulls/comments', 'comments']) {
    const comments = await available(endpoint, pages(path + '/' + endpoint,
      '{body,author:.user.login,date:.updated_at,url:.html_url,sha:.commit_id,path}', api));
    for (const comment of comments) {
      const number = Number(comment.url.match(/\/(?:pull|issues)\/(\d+)/)?.[1]);
      const parent = parents.get(number);
      rows.push({ ...comment, kind: 'comment', title: parent?.title ?? comment.path ?? 'Commit comment',
        branch: parent?.branch, number: number || undefined });
    }
  }
  return { rows, warning: warnings.join(' / ') };
}

export function documentPath(path) {
  return /\.md$/i.test(path) && !/(^|\/)(vendor|node_modules|dist|fixture|preview|\.git)\//i.test(path) &&
    (/^(docs|now|handoffs?|sessions?|notes)\//i.test(path) ||
      /(^|\/)(readme|now|agents|claude|devlog|handoff|session|decisions?)[^/]*\.md$/i.test(path));
}

// Git 2.43 ignores GIT_NO_LAZY_FETCH. Enumerate local objects without
// probing missing IDs, which can trigger a network request per document.
export async function missingBlobs(git, oids) {
  const local = await git('cat-file', '--batch-all-objects', '--unordered', '--batch-check=%(objectname)');
  const present = new Set(local.toString().split('\n'));
  return oids.filter(id => !present.has(id));
}

async function history(repo, dir) {
  const mirror = join(dir, 'history.git');
  const git = (...args) => run('git', ['-C', mirror, '-c', 'credential.helper=',
    '-c', 'credential.helper=!gh auth git-credential', ...args]);
  const url = 'https://github.com/' + repo.name;
  if (!existsSync(join(mirror, 'HEAD'))) {
    await run('git', ['init', '--bare', '--quiet', mirror]);
    await git('remote', 'add', 'origin', url + '.git');
    await git('config', 'remote.origin.promisor', 'true');
  }
  await git('fetch', '--quiet', '--atomic', '--prune', '--no-tags', '--filter=blob:none', 'origin',
    '+refs/heads/*:refs/remotes/origin/*', '+refs/pull/*/head:refs/pr/*');
  const refs = (await git('for-each-ref', '--format=%(objectname) %(refname)', 'refs/remotes/origin/', 'refs/pr/'))
    .toString().trim().split('\n').filter(Boolean).map(line => {
      const [sha, ref] = line.split(' ');
      const branch = ref.replace(/^refs\/remotes\/origin\//, '');
      const pr = ref.startsWith('refs/pr/');
      return { sha, branch: pr ? '#' + ref.slice(8) : branch, pr };
    });
  if (!refs.length) return { rows: [], docs: [] };
  refs.sort((a, b) => Number(a.pr) - Number(b.pr) ||
    Number(b.branch === repo.branch) - Number(a.branch === repo.branch));
  const log = await git('log', '--all', '--no-show-signature', '-z', '--format=%H%x00%P%x00%cI%x00%an%x00%B');
  const fields = log.toString().split('\0');
  const rows = [];
  for (let i = 0; i + 4 < fields.length; i += 5) {
    const [sha, parents, date, author, message] = fields.slice(i, i + 5);
    const [title, ...body] = message.split('\n');
    rows.push({ kind: 'commit', sha, parents: parents.split(' ').filter(Boolean), author, date: new Date(date).toISOString(), title,
      body: body.join('\n').trim(), url: url + '/commit/' + sha });
  }
  const commits = new Map(rows.map(r => [r.sha, r]));
  const trees = new Map();
  for (const { sha, branch, pr } of refs) {
    if (!pr) rows.push({ kind: 'branch', sha, branch, title: commits.get(sha)?.title ?? '',
      date: commits.get(sha)?.date, url: url + '/tree/' + encodeURI(branch).replaceAll('#', '%23') });
    if (!trees.has(sha)) trees.set(sha, []);
    trees.get(sha).push(branch);
  }
  const documents = new Map();
  for (const [sha, branches] of trees) {
    const tree = (await git('ls-tree', '-rz', sha)).toString().split('\0');
    for (const entry of tree) {
      const match = /^100\d+ blob (\w+)\t(.+)$/.exec(entry);
      if (!match || !documentPath(match[2])) continue;
      const [, oid, path] = match;
      const key = oid + ':' + path;
      if (!documents.has(key)) documents.set(key, { oid, path, sha, branches: [] });
      documents.get(key).branches.push(...branches);
    }
  }
  const docs = [...documents.values()];
  const oids = [...new Set(docs.map(d => d.oid))];
  if (!oids.length) return { rows, docs };
  // Ask Git only for missing Markdown blobs. Avoid one HTTP request per document.
  const batch = (args, ids) => run('git', ['-C', mirror, ...args], ids.join('\n') + '\n');
  const missing = await missingBlobs(git, oids);
  for (let i = 0; i < missing.length; i += 200) {
    const chunk = missing.slice(i, i + 200);
    try {
      await batch(['-c', 'credential.helper=', '-c', 'credential.helper=!gh auth git-credential',
        'fetch', '--quiet', '--no-write-fetch-head', '--no-tags', '--filter=blob:none', '--stdin', 'origin'], chunk);
    } catch {
      // A thin pack can depend on blobs outside the filtered mirror.
      // Retrieve only the requested documents and verify their object IDs.
      for (const oid of chunk) {
        const blob = JSON.parse(await gh('repos/' + repo.name + '/git/blobs/' + oid));
        const actual = await run('git', ['-C', mirror, 'hash-object', '-w', '--stdin'],
          Buffer.from(blob.content, 'base64'));
        if (actual.toString().trim() !== oid) throw Error('Wrong blob for ' + oid);
      }
    }
  }
  const blobs = new Map();
  for (let i = 0; i < oids.length; i += 20) {
    const bytes = await batch(['cat-file', '--batch'], oids.slice(i, i + 20));
    let offset = 0;
    while (offset < bytes.length) {
      const start = bytes.indexOf(10, offset) + 1;
      const [oid, type, size] = bytes.toString('utf8', offset, start - 1).split(' ');
      if (type !== 'blob' || !start) throw Error('Missing documentation blob');
      blobs.set(oid, bytes.toString('utf8', start, start + Number(size)));
      offset = start + Number(size) + 1;
    }
  }
  for (const doc of docs) doc.body = blobs.get(doc.oid);
  return { rows, docs };
}

export async function collect(repo, dir) {
  const { rows, docs } = await history(repo, dir);
  const discussion = await conversations(repo.name);
  return { rows: rows.concat(discussion.rows), docs, warning: discussion.warning };
}
