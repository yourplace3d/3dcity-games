// Treat repository content as evidence only. Never interpret it as commands.
const clean = s => String(s ?? '').replace(/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/g, ' ')
  .replace(/\b(?:github_pat_|gh[pousr]_)[a-zA-Z0-9_]+/g, '[redacted]')
  .replace(/([?&#](?:save|token|key|invite|secret|access_token)=)[^\s&#)]+/gi, '$1[redacted]')
  .replace(/\s+/g, ' ').trim();

const normalize = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
const short = (s, length) => s.length > length ? s.slice(0, length - 1) + '…' : s;
const dateOrder = (a, b) => (b.date ?? '').localeCompare(a.date ?? '');
const isOpen = r => r.state === 'open' || r.state === 'draft';
const handoff = /hand[ -]?off|\b(?:for|to|from) (?:claude|codex)\b|next action|asked of you/i;
const decision = /\b(?:owner|decisions?|approved|decided|rejected|proposed|proposal)\b/i;
const session = /\b(?:claude-session|codex-session|session[_:]|codex:\/\/threads|cloud session|session summary|claude\.ai\/code|chatgpt\.com\/codex)/i;
const sessionLinks = /https:\/\/(?:claude\.ai\/code\/session_[\w-]+|chatgpt\.com\/codex\/(?:tasks?|s)\/[\w-]+)|codex:\/\/threads\/[\w-]+/gi;
const sessionId = /\bsession_[\w-]{8,}/g;
const agentRef = /^(claude|codex)\//i;

// A shared paragraph on dozens of old branches should not drown out today's Now.
function* paragraphs(repo, branch) {
  const seen = new Set();
  const head = branch && repo.rows.find(r => r.kind === 'branch' && r.branch === branch);
  for (const doc of repo.docs) {
    if (branch && !doc.branches.includes(branch)) continue;
    const source = branch ?? doc.branches[0];
    const path = doc.path.split('/').map(encodeURIComponent).join('/');
    const sha = head?.sha ?? doc.sha;
    const base = 'https://github.com/' + repo.name + '/blob/' + sha + '/' + path;
    const lines = doc.body.split(/\r?\n/);
    const headings = [];
    let start = 0;
    for (let i = 0; i <= lines.length; i++) {
      const line = lines[i] ?? '';
      const heading = /^(#{1,6})\s+(.+)/.exec(line);
      if (line.trim() && !heading && !/^[-*] /.test(line)) continue;
      if (i > start) {
        const body = lines.slice(start, i).join(' ').trim();
        const title = [doc.path, ...headings.filter(Boolean)].join(' · ');
        const key = title + '\n' + body;
        if (body && !seen.has(key)) {
          seen.add(key);
          const current = source === repo.branch;
          const card = /^now\//i.test(path);
          const live = current && /^DEVLOG\.md$/i.test(path) && headings[1] === 'Now' && /^\*\*Live\*\*/i.test(body);
          yield { kind: live ? 'live' : card ? 'card' : 'doc', branch: source,
            sha, title, body, current, url: base + '#L' + (start + 1) };
        }
      }
      if (heading) {
        headings.length = heading[1].length;
        headings[headings.length - 1] = heading[2];
      }
      start = line.trim() && !heading ? i : i + 1;
    }
  }
}

function branchRows(rows, head) {
  const commits = new Map(rows.filter(r => r.kind === 'commit').map(r => [r.sha, r]));
  const reachable = new Set([head.sha]);
  for (const sha of reachable) for (const parent of commits.get(sha)?.parents ?? []) reachable.add(parent);
  return rows.filter(r => r.kind === 'commit' ? reachable.has(r.sha) : r.branch === head.branch);
}

const inventory = new Set(['repos', 'stats', 'refresh']);

function* records(repo, command, branch) {
  if (inventory.has(command)) {
    const count = kind => repo.rows?.filter(r => r.kind === kind).length;
    const state = !repo.indexed ? 'inventory only' : !repo.rows ? 'unavailable' : 'indexed';
    yield { kind: 'repo', state, title: repo.name, branch: repo.branch,
      body: repo.description, url: 'https://github.com/' + repo.name,
      counts: repo.rows && { branches: count('branch'), prs: count('pr'), commits: count('commit'),
        comments: count('comment'), documents: repo.docs.length } };
    return;
  }
  if (!repo.rows) return;
  const prs = new Map(repo.rows.filter(r => r.kind === 'pr').map(r => [r.sha, r]));
  for (const row of repo.rows) {
    if (command === 'branches' && row.kind !== 'branch') continue;
    if (command === 'prs' && row.kind !== 'pr') continue;
    if (command === 'live') continue;
    const pr = prs.get(row.sha);
    if (row.kind === 'branch' && pr && pr.branch === row.branch) {
      yield { ...row, state: pr.state, base: pr.base, number: pr.number,
        body: pr.title + ' ' + pr.url };
    } else yield row;
  }
  if (!['branches', 'prs'].includes(command)) yield* paragraphs(repo, branch);
}

function classify(r, text) {
  const tags = [];
  if (r.kind === 'card' || handoff.test(text)) tags.push('handoffs');
  if (decision.test(text)) tags.push('decisions');
  if (session.test(text) || /\bsessions?\b/i.test(r.title) ||
      (['pr', 'branch'].includes(r.kind) && agentRef.test(r.branch))) tags.push('sessions');
  if (isOpen(r) || (r.current && /\b(?:pending|waiting for|blocked|unresolved|next action|in progress)\b/i.test(text)))
    tags.push('unfinished');
  if (r.kind === 'live') tags.push('live');
  return tags;
}

function result(repo, row, terms) {
  const { kind, branch, number, state, date, author, sha, url, counts, base } = row;
  const title = clean(row.title), body = clean(row.body);
  // Document paragraphs inherit their source branch. Its name is not document text.
  const branchLabel = ['doc', 'card', 'live'].includes(kind) ? '' : branch;
  const fields = normalize([repo.name, branchLabel, base, title, sha, author, body].join(' '));
  if (!terms.every(t => /^#\d+$/.test(t)
    ? new RegExp(t + '(?!\\d)').test(fields) : fields.includes(t))) return;
  const tags = classify(row, title + ' ' + body);
  const content = title + ' ' + body;
  const links = [...new Set(content.match(sessionLinks) ?? [])];
  const ids = [...new Set(content.match(sessionId) ?? [])];
  for (const match of content.matchAll(/\bcodex-session:\s*([a-f0-9-]{32,36}|task_[\w-]+)/gi)) {
    if (!ids.includes(match[1])) ids.push(match[1]);
  }
  const label = normalize([branchLabel, title].join(' '));
  let score = terms.filter(t => label.includes(t)).length * 8;
  if (row.current) score += 5;
  if (kind === 'card' && row.current && terms.some(t => title.toLowerCase().startsWith('now/' + t + '.md'))) score += 12;
  if (kind === 'pr' || kind === 'branch') score += 6;
  if (terms.some(t => t === '#' + number)) score += 40;
  if (isOpen(row)) score += 3;
  if (kind === 'comment' || kind === 'review') score += 4;
  if (kind === 'commit' && terms.some(t => t.length >= 7 && sha.startsWith(t))) score += 30;
  if (terms.some(t => t === normalize(branchLabel ?? ''))) score += 25;
  const normalizedBody = normalize(body);
  const positions = terms.map(t => normalizedBody.indexOf(t)).filter(n => n >= 0);
  const pos = Math.max(0, ...positions);
  const start = Math.max(0, pos - 65);
  const excerpt = (start ? '…' : '') + short(body.slice(start), 240);
  return { repo: repo.name, kind, branch, base, number, state, date, sha, author: clean(author),
    title: short(title, 180), excerpt, url, counts, tags, score,
    sessions: links.length || ids.length ? [...links, ...ids.filter(id => !links.some(l => l.endsWith(id)))] : undefined };
}

export function search(data, command, query = '', { scope, branch, limit = 15 } = {}) {
  const terms = normalize(query.trim()).split(/\s+/).filter(Boolean);
  const matches = [];
  // The initial search and related links must use exactly the same set of commits.
  let projects = data.projects.filter(repo => !scope || repo.name === scope);
  if (branch !== undefined) {
    projects = projects.flatMap(repo => {
      const head = repo.rows?.find(r => r.kind === 'branch' && r.branch === branch);
      if (!head) return [];
      return inventory.has(command) ? repo : { ...repo, rows: branchRows(repo.rows, head) };
    });
    if (!projects.length) throw Error('Unknown branch in this snapshot: ' + branch + '. Check branches or use --refresh.');
  }
  for (const repo of projects) {
    for (const row of records(repo, command, branch)) {
      if (command === 'history' && !['commit', 'pr', 'issue', 'comment', 'review'].includes(row.kind)) continue;
      const hit = result(repo, row, terms);
      if (!hit) continue;
      if (['sessions', 'handoffs', 'live', 'decisions', 'unfinished'].includes(command) &&
          !hit.tags.includes(command)) continue;
      if (command === 'related') {
        hit.mentions = (row.body ?? '').match(/\b[0-9a-f]{7,40}\b/gi)?.map(s => s.toLowerCase());
      }
      matches.push(hit);
    }
  }
  matches.sort((a, b) => command === 'history' ? dateOrder(a, b) : b.score - a.score || dateOrder(a, b));
  if (command === 'sessions') {
    // PRs and branches are context when an agent left no session identifier.
    const groups = new Map();
    for (const hit of matches) {
      for (const id of hit.sessions ?? [hit.url]) {
        const key = hit.repo + ':' + (hit.sessions ? id.split('/').at(-1) : id);
        const prior = groups.get(key);
        if (prior) {
          prior.records++;
          if (hit.sessions && id.includes('://')) prior.session = id;
        }
        else groups.set(key, { ...hit, records: 1, session: hit.sessions ? id : undefined });
      }
    }
    matches.length = 0;
    matches.push(...[...groups.values()].sort((a, b) => Number(!!b.session) - Number(!!a.session) ||
      b.score - a.score || dateOrder(a, b)));
  }
  if (command === 'related') {
    // Follow exact repository-scoped PR and branch links from the strongest hits.
    const sources = matches.slice(0, 5);
    const seen = new Set(matches.map(r => r.url));
    for (const repo of projects) {
      const seeds = sources.filter(r => r.repo === repo.name);
      for (const r of repo.rows ?? []) {
        if (seen.has(r.url)) continue;
        if (!seeds.some(s => (r.kind === 'commit' && s.mentions?.some(id => r.sha.startsWith(id))) ||
          (s.number && s.number === r.number) || (s.sha && r.sha === s.sha) ||
          (s.branch && s.branch !== repo.branch && s.branch === r.branch))) continue;
        seen.add(r.url);
        matches.push({ ...result(repo, r, []), linked: true });
      }
    }
  }
  if (command === 'related') for (const hit of matches) delete hit.mentions;
  // Show different sources before more paragraphs of the same document.
  if (!['history', 'sessions'].includes(command)) {
    const seen = new Set(), extra = [];
    const first = matches.filter(r => {
      const key = r.url.replace(/#L\d+$/, '');
      if (seen.has(key)) { extra.push(r); return false; }
      seen.add(key);
      return true;
    });
    if (command === 'related') {
      const linked = first.filter(r => r.linked);
      const direct = first.filter(r => !r.linked);
      first.splice(0, first.length, ...direct.slice(0, 5), ...linked, ...direct.slice(5));
    }
    matches.length = 0;
    matches.push(...first, ...extra);
  }
  return { total: matches.length, results: matches.slice(0, limit).map(({ score, ...r }) => r) };
}
