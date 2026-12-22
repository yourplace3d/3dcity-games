import { mkdirSync, readFileSync, writeFileSync, renameSync, unlinkSync } from 'node:fs';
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

// The GitHub account is part of the cache key. No credentials in paths, URLs or snapshots.
export async function snapshot({ root, extras = [], offline, refresh, scope, progress = () => {} },
  provider = github, now = Date.now) {
  privateDir(root);
  let account;
  if (offline) {
    account = read(join(root, 'last.gz'))?.account;
    if (!account) throw Error('No local snapshot yet. Run project refresh online first.');
  } else {
    try {
      account = await provider.identity();
    } catch {
      throw Error('Cannot identify GitHub user. Check gh auth status or use --offline for the last local snapshot.');
    }
  }
  if (!/^[\w-]+$/.test(account)) throw Error('Invalid GitHub account');
  const dir = join(root, account);
  privateDir(dir);
  const path = join(dir, 'index-v1.gz');
  const previous = refresh ? null : read(path);
  if (offline) {
    if (!previous) throw Error('No local snapshot for ' + account);
    return { ...previous, offline: true };
  }
  const fresh = previous && !previous.errors.length && now() - previous.time < ttl;
  const requested = [...new Set([...extras, ...(scope ? [scope] : [])])];
  if (fresh && requested.every(name => previous.projects.some(p => p.name === name && p.indexed)))
    return previous;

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
    const projects = await provider.discover(requested);
    const errors = [];
    const queue = projects.filter(repo => repo.indexed);
    if (!queue.length) throw Error('No project repositories visible. Check GitHub access.');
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
    const result = { account, time: now(), projects, errors };
    if (!projects.some(p => p.rows)) throw Error(errors.join('\n'));
    // Keep the last complete snapshot when a refresh partially fails.
    if (!errors.length) {
      save(path, result);
      save(join(root, 'last.gz'), { account });
    }
    return result;
  } finally {
    unlinkSync(lock);
  }
}
