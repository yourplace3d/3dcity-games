#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { snapshot } from './project/cache.mjs';
import { sameRepo } from './project/sources.mjs';
import { search } from './project/search.mjs';

const commands = 'repos branches prs sessions handoffs decisions unfinished live find history related stats refresh';
const help = `3DA master project index · read-only GitHub lookup
node tools/project.mjs <command> [words] [--repo owner/name] [--branch name]
  repos       visible repositories and collection scope
  branches    branch names, head commits and dates
  prs         open, draft, closed and merged pull requests
  sessions    recorded session references and summaries
  handoffs    task cards, handoff notes and agent messages
  decisions   candidate owner decisions and proposals, with sources
  unfinished  open work and possible follow-ups
  live        release recorded in Now on the default branch
  find        match all words anywhere in a record
  history     matching Git and discussion records, newest first
  related     look up matching records and their PR, branch or commit
  stats       repository counts
  refresh     rebuild now, including comments

--all | --limit N    --json    --offline [--account LOGIN]    --refresh
Refresh on use after 15 min. See docs/project-index.md for coverage and privacy.`;

function format(r) {
  const title = [r.repo, r.kind, r.state, r.date?.slice(0, 10), r.branch, r.base && '→ ' + r.base,
    r.sha?.slice(0, 9), r.author, r.kind === 'repo' ? '' : r.title, r.linked && '(related)'].filter(Boolean).join('  ');
  const info = r.counts ? Object.entries(r.counts).map(([k, v]) => v + ' ' + k).join(', ') : r.excerpt;
  const session = r.session && '  ' + r.session + ' (' + r.records + ' matching records)';
  return [title, session, info && '  ' + info, '  ' + r.url].filter(Boolean).join('\n');
}

async function main() {
  const boolean = { type: 'boolean' };
  const string = { type: 'string' };
  const { values: flags, positionals: [command, ...words] } = parseArgs({
    allowPositionals: true, options: { help: { ...boolean, short: 'h' }, json: boolean,
      offline: boolean, account: string, refresh: boolean, all: boolean, limit: string, branch: string, repo: string },
  });
  if (!command || flags.help) return console.log(help);
  if (!commands.split(' ').includes(command)) throw Error('Unknown command. Run with --help.');
  const refresh = flags.refresh || command === 'refresh';
  const limit = Number(flags.limit ?? (['repos', 'refresh', 'stats'].includes(command) ? 100 : 15));
  if (!Number.isSafeInteger(limit) || limit < 1) throw Error('Expected a positive --limit');
  const query = words.join(' ');
  if (['find', 'related'].includes(command) && !query.trim()) throw Error('Supply search terms');
  const root = join(process.env.XDG_CACHE_HOME || join(homedir(), '.cache'), '3da-project');
  const extras = (process.env.PROJECT_REPOS ?? '').split(',').map(s => s.trim()).filter(Boolean);
  const data = await snapshot({ root, refresh, extras, scope: flags.repo, offline: flags.offline, account: flags.account,
    progress: name => { if (!flags.json) console.error('Refreshing ' + name); } });
  const indexed = name => data.projects.find(p => p.indexed && p.rows && sameRepo(p.name, name));
  const scope = flags.repo && indexed(flags.repo)?.name;
  for (const name of [...extras, ...(flags.repo ? [flags.repo] : [])]) {
    if (!indexed(name) && !data.errors.some(e => e.toLowerCase().startsWith(name.toLowerCase() + ':')))
      data.errors.push(name + ': not indexed in this snapshot. Refresh online with --repo ' + name);
  }
  const { results, total } = flags.repo && !scope ? { results: [], total: 0 } : search(data, command, query, {
    scope, branch: flags.branch, limit: flags.all ? Infinity : limit,
  });
  const asOf = new Date(data.time).toISOString();
  const notices = data.notices ?? [];
  const lastAttempt = new Date(data.lastAttempt).toISOString();
  if (flags.json) console.log(JSON.stringify({ account: data.account, asOf, lastAttempt,
    offline: !!data.offline, notices, errors: data.errors, total, results }));
  else {
    console.error((data.offline ? 'Offline snapshot for ' : 'Snapshot for ') + data.account + ' as of ' + asOf);
    for (const notice of notices) console.error(notice);
    if (data.errors.length) console.error('Refresh incomplete at ' + lastAttempt + '. Run with --refresh to retry.');
    for (const error of data.errors) console.error('Incomplete: ' + error);
    console.log(results.map(format).join('\n') || 'No matches in indexed sources.');
    if (total > results.length) console.log('… ' + (total - results.length) + ' more (--all)');
  }
  if (data.errors.length) process.exitCode = 2;
}

main().catch(e => {
  console.error(e.message);
  process.exitCode = e.exitCode ?? 1;
});
