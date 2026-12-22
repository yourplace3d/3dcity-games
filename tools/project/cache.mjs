import { existsSync, readdirSync, mkdirSync, readFileSync, writeFileSync, renameSync, unlinkSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync, gunzipSync } from 'node:zlib';
import { randomUUID } from 'node:crypto';
import * as github from './sources.mjs';

const ttl = 15 * 60 * 1000;
const privateDir = path => mkdirSync(path, { mode: 0o700, recursive: true });

function save(path, data) {
  const temp = path + '.' + randomUUID();
  writeFileSync(temp, gzipSync(JSON.stringify(data), { level: 1 }), { mode: 0o600, flag: 'wx' });
  renameSync(temp, path);
}

function read(path) {
  try {
    return JSON.parse(gunzipSync(readFileSync(path)));
  } catch (e) {
    if (e.code === 'ENOENT') return null;
    throw Error('Unreadable index. Run project refresh to rebuild it.');
  }
}

const indexFile = 'index-v1.gz';
const partialFile = 'partial.gz';
const validLogin = /^[\w-]+$/;

function offlineAccount(root, login) {
  if (login !== undefined && !validLogin.test(login)) throw Error('Invalid GitHub account');
  const accounts = readdirSync(root, { withFileTypes: true })
    .filter(entry => entry.isDirectory() && validLogin.test(entry.name) &&
      [indexFile, partialFile].some(file => existsSync(join(root, entry.name, file))))
    .map(entry => entry.name);
  if (login !== undefined) {
    const found = accounts.find(name => name.toLowerCase() === login.toLowerCase());
    if (!found) throw Error('No local snapshot for ' + login);
    return found;
  }
  if (!accounts.length) throw Error('No local snapshot yet. Run project refresh online first.');
  if (accounts.length > 1) throw Error('Multiple offline snapshots. Choose --account LOGIN.');
  return accounts[0];
}

// The GitHub account is part of the cache key. Only offline reads can select it.
export async function snapshot({ root, extras = [], offline, refresh, scope, account: login, progress = () => {} },
  provider = github, now = Date.now) {
  privateDir(root);
  let account;
  if (offline) {
    if (refresh) throw Error('Cannot refresh offline');
    account = offlineAccount(root, login);
  } else {
    if (login !== undefined) throw Error('--account requires --offline');
    try {
      account = await provider.identity();
    } catch {
      throw Error('Cannot identify GitHub user. Check gh auth status or use --offline for a local snapshot.');
    }
  }
  if (!validLogin.test(account)) throw Error('Invalid GitHub account');
  const dir = join(root, account);
  privateDir(dir);
  const path = join(dir, indexFile);
  const attemptPath = join(dir, 'attempt.gz');
  const partial = join(dir, partialFile);
  const requested = [...new Set([...extras, ...(scope ? [scope] : [])])];
  const reusable = saved => saved && now() - saved.time < ttl && requested.every(name =>
    saved.projects.some(p => github.sameRepo(p.name, name) && p.indexed) ||
    saved.requested?.some(n => github.sameRepo(n, name)));
  const previous = refresh ? null : read(partial) ?? read(path);
  if (previous && previous.account !== account) throw Error('Snapshot account mismatch. Run project refresh.');
  if (offline || reusable(previous)) {
    if (!previous) throw Error('No local snapshot for ' + account);
    const attempt = read(attemptPath);
    return { ...previous, offline: !!offline, lastAttempt: attempt?.time ?? previous.time,
      errors: [...new Set([...previous.errors, ...(attempt?.errors ?? [])])] };
  }

  const lock = join(dir, 'refresh.lock');
  try {
    writeFileSync(lock, String(process.pid), { flag: 'wx', mode: 0o600 });
  } catch (e) {
    if (e.code !== 'EEXIST') throw e;
    const pid = Number(readFileSync(lock, 'utf8'));
    if (Number.isSafeInteger(pid) && pid > 0) {
      try { process.kill(pid, 0); } catch (err) {
        if (err.code === 'ESRCH') {
          unlinkSync(lock);
          return snapshot({ root, extras, offline, refresh, scope, progress }, provider, now);
        }
      }
    }
    throw Error('A refresh is running. Retry shortly or use --offline.');
  }
  try {
    const { projects, notices = [], errors = [], limited, requested: resolved = requested } =
      await provider.discover(requested);
    const queue = projects.filter(repo => repo.indexed);
    async function worker() {
      while (queue.length) {
        const repo = queue.shift();
        progress(repo.name);
        const folder = join(dir, repo.name);
        privateDir(folder);
        try {
          const { rows, docs, warning } = await provider.collect(repo, folder);
          if (warning) errors.push(repo.name + ': ' + warning);
          Object.assign(repo, { rows, docs });
        } catch (error) {
          errors.push(repo.name + ': ' + error.message);
        }
      }
    }
    await Promise.all([worker(), worker(), worker()]);
    const covered = projects.filter(p => p.rows).map(p => p.name);
    if (!covered.length) {
      const message = resolved.length ? 'Repositories not indexed: ' + resolved.join(', ')
        : 'No project repositories visible. Check GitHub access.';
      const error = Error(errors.join('\n') || message);
      error.exitCode = resolved.length ? 2 : 1;
      throw error;
    }
    if (limited) notices.push('Snapshot covers: ' + covered.join(', '));
    const time = now();
    const result = { account, time, lastAttempt: time, projects, notices, errors, requested: resolved };
    // Prefer a fresh complete snapshot. Otherwise cache usable partial results
    // separately so a persistent outage doesn't force collection on every read.
    if (!errors.length) {
      save(path, result);
      rmSync(partial, { force: true });
    } else if (!reusable(read(path))) {
      save(partial, result);
    }
    save(attemptPath, { time, errors });
    return result;
  } catch (error) {
    save(attemptPath, { time: now(), errors: [error.message] });
    throw error;
  } finally {
    unlinkSync(lock);
  }
}
