import { execFileSync } from 'node:child_process';
import { parseArgs } from 'node:util';
import { load } from './codemap/build.mjs';
import { query } from './codemap/query.mjs';

const commands = 'find outline refs callers callees state tests impact changed stats';
try {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: {
    json: { type: 'boolean' }, all: { type: 'boolean' }, like: { type: 'boolean' },
    match: { type: 'string' }, depth: { type: 'string' }, base: { type: 'string' },
  } });
  const [command, target] = positionals;
  if (!commands.split(' ').includes(command) || positionals.length !== (['changed', 'stats'].includes(command) ? 1 : 2))
    throw Error('usage: node tools/codemap.mjs <' + commands + '> [target]');
  const depth = Number(values.depth ?? 1);
  if (!Number.isSafeInteger(depth) || depth < 1) throw Error('expected a positive depth');
  const diff = command === 'changed' ? execFileSync('git', ['diff', '--no-ext-diff', '--no-color', '-U0',
    '--end-of-options', values.base ?? 'origin/main', '--', 'src', 'tests'], { encoding: 'utf8', maxBuffer: 32 << 20 }) : '';
  const result = query(load(), command, target, { ...values, depth, diff });
  process.exitCode = result.status;
  if (values.json) console.log(JSON.stringify(result));
  else for (const row of result.rows) console.log(row.text);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
