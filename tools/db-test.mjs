// Disposable-database checks for the online save and the one-owner-per-home functions.
//
//   node tools/db-test.mjs             baseline, then proposed
//   node tools/db-test.mjs baseline    the SQL in docs/supabase as the live project runs it: the known defects are
//                                      reproduced (KNOWN), and what #143 fixed is guarded
//   node tools/db-test.mjs proposed    the same plus docs/supabase/proposed/*.sql (not applied anywhere): the defects are gone
//
// Needs a PostgreSQL the test may write to, reached by the usual PG* variables, for instance
//   PGHOST=/tmp/pgd PGPORT=5544 PGUSER=postgres PGDATABASE=postgres node tools/db-test.mjs
// The database's public schema is DROPPED and made again, so this refuses anything but a local socket or
// localhost. Never point it at a hosted project. It makes no network call and reads no player data.
//
// The functions are called as the browser role (`anon`) with Supabase's default grants in place, so a table or
// function that is not closed to browsers fails here. A KNOWN line is a defect on purpose (docs/save-and-ownership-findings.md);
// when the SQL is fixed the baseline fails and its KNOWN checks are to be turned into ordinary ones.
import { execFileSync, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const host = process.env.PGHOST ?? '';
if (!(host.startsWith('/') || ['localhost', '127.0.0.1', '::1'].includes(host))) {
  console.error('Refusing to run: PGHOST must be a local socket directory or localhost. This test drops the public schema.');
  process.exit(2);
}
const mode = process.argv[2] ?? 'both';
if (!['both', 'baseline', 'proposed'].includes(mode)) {
  console.error('Usage: node tools/db-test.mjs [baseline|proposed]');
  process.exit(2);
}

const root = fileURLToPath(new URL('../docs/supabase/', import.meta.url));
const run = (args, input) => execFileSync('psql', ['-qAt', '-v', 'ON_ERROR_STOP=1', ...args], { encoding: 'utf8', input, stdio: ['pipe', 'pipe', 'pipe'] }).trim();
/** One statement, as the superuser or as a browser (`anon`). */
const q = (sql, role) => run(['-c', (role ? `set role ${role}; ` : '') + sql]);
const load = (...files) => files.forEach((f) => run(['-f', join(root, f)]));
/** Two statements at once, in two sessions. */
const together = (a, b) => Promise.all([a, b].map((sql) => new Promise((resolve) => {
  const p = spawn('psql', ['-qAt', '-v', 'ON_ERROR_STOP=1', '-c', 'set role anon; ' + sql]);
  let out = '', err = '';
  p.stdout.on('data', (d) => (out += d));
  p.stderr.on('data', (d) => (err += d));
  p.on('close', (code) => resolve({ code, out: out.trim(), err: err.trim() }));
})));

let proposed = false;
function fresh(withProposals) {
  proposed = withProposals;
  q('set client_min_messages = warning; drop schema if exists public cascade; create schema public');
  q(`do $$ begin create role anon nologin; exception when duplicate_object then null; end $$;
     do $$ begin create role authenticated nologin; exception when duplicate_object then null; end $$;
     grant usage on schema public to anon, authenticated;
     alter default privileges in schema public grant all on tables to anon, authenticated;
     alter default privileges in schema public grant all on functions to anon, authenticated;
     alter default privileges in schema public grant all on sequences to anon, authenticated`);
  load('saves_and_rooms.sql', 'saves_limits.sql', 'home_claims.sql', 'home_claims_positions.sql');
  if (withProposals) load('proposed/saves_history.sql', 'proposed/saves_compare_and_swap.sql', 'proposed/home_upgrade_confirm.sql');
  // switched on an hour ago: homes bought before that are from before the start
  q("update public.home_claims_start set at = now() - interval '1 hour'");
}

let passed = 0, failed = 0, known = 0;
const check = (label, got, want) => {
  if (got === want) { passed++; console.log('  ok     ' + label); }
  else { failed++; console.log(`  FAIL   ${label}  (got ${JSON.stringify(got)}, wanted ${JSON.stringify(want)})`); }
};
const defect = (label, got, want) => {
  if (got === want) { known++; console.log('  KNOWN  ' + label); }
  else { failed++; console.log(`  FAIL   a known defect no longer reproduces: ${label} (got ${JSON.stringify(got)}). Update this test.`); }
};

const A = 'a'.repeat(40), B = 'b'.repeat(40), C = 'c'.repeat(40);
const T = Date.now();
const list = (b, k, u) => JSON.stringify([{ b, k, u, la: 52.5, lo: 13.4, c: null, t: T }]);
const claim = (code, b, k) => q(`select public.home_claim('${code}','${b}','${k}',20,52.5,13.4)`, 'anon');
const sync = (code, b, k, u) => q(`select public.homes_sync('${code}','',false,'${list(b, k, u)}'::jsonb)`, 'anon');
const syncNothing = (code) => q(`select public.homes_sync('${code}','',false,'[]'::jsonb)`, 'anon');
const kindOf = (b, code) => q(`select coalesce(string_agg(c.kind${proposed ? " || case when c.confirmed then '' else ' (unconfirmed)' end" : ''}, ','), '(none)')
  from public.home_claims c where c.building = '${b}' and c.key_hash = public.code_hash('${code}')`);
const seenBy = (code, b) => q(`select coalesce(string_agg(t.kind, ','), '(none)') from public.homes_taken_at('${code}', 52.4, 13.3, 52.6, 13.5) t where t.building = '${b}'`, 'anon');
const ageUpgrades = (minutes) => q(`update public.home_claims set upgraded_at = upgraded_at - interval '${minutes} minutes' where not confirmed`);
const denied = (sql) => {
  try { q(sql, 'anon'); return 'allowed'; } catch (e) { return /permission denied/.test(String(e.stderr)) ? 'denied' : 'other: ' + String(e.stderr).slice(0, 90); }
};

const SAVE = 's'.repeat(40);
const cash = () => q(`select public.save_get('${SAVE}')->'data'->>'cash'`, 'anon');
const revision = () => q(`select public.save_get('${SAVE}')->>'updated_at'`, 'anon');

async function baseline() {
  console.log('\nBaseline: the SQL in docs/supabase as the live project runs it');
  fresh(false);
  console.log(' An upgrade of a flat the game never paid for (interrupted)');
  claim(A, 'u1', 'flat'); sync(A, 'u1', 'flat', 400); claim(A, 'u1', 'building'); sync(A, 'u1', 'flat', 400); sync(A, 'u1', 'flat', 400);
  defect('the accepted upgrade stays a building through every sync', kindOf('u1', A), 'building');
  defect('another player is refused a flat in it', claim(B, 'u1', 'flat'), 'taken');
  console.log(' A new claim the game cancelled (fixed in #143)');
  claim(C, 'u2', 'flat'); syncNothing(C);
  check('the next sync removes it', kindOf('u2', C), '(none)');
  console.log(' The game holds a building, the server a flat');
  claim(A, 'u3', 'flat'); sync(A, 'u3', 'building', 1);
  defect('the server keeps a flat', kindOf('u3', A), 'flat');
  defect('a stranger can buy a flat in the building', claim(B, 'u3', 'flat'), 'ok');
  console.log(' Two devices, one save code');
  q(`select public.save_put('${SAVE}','Ann','{"cash":100}'::jsonb)`, 'anon');
  q(`select public.save_put('${SAVE}','Ann','{"cash":150}'::jsonb)`, 'anon');
  q(`select public.save_put('${SAVE}','Ann','{"cash":120}'::jsonb)`, 'anon');
  defect("the second device's save, made on the old revision, silently replaces the first's", cash(), '120');
  let told = 0;
  for (let i = 1; i <= 20; i++) {
    const [x, y] = await together(`select public.save_put('${SAVE}','Ann','{"cash":1,"d":1,"r":${i}}'::jsonb)`, `select public.save_put('${SAVE}','Ann','{"cash":2,"d":2,"r":${i}}'::jsonb)`);
    told += x.code || y.code ? 1 : 0;
  }
  defect('two devices saving at once: neither is ever told (20 rounds)', told, 0);
  defect('there is no revision column to tell with', q("select string_agg(column_name, ',' order by ordinal_position) from information_schema.columns where table_name = 'saves'"), 'key_hash,name,data,created_at,updated_at');
}

async function proposedSuite() {
  console.log('\nProposed: the same plus docs/supabase/proposed/*.sql');
  console.log(' Applied on top of a database that already holds saves and claims (how it would really go)');
  fresh(false);
  claim(A, 'm1', 'flat'); claim(A, 'm2', 'building'); claim(B, 'm3', 'house');
  q(`select public.save_put('${SAVE}','Ann','{"cash":77}'::jsonb)`, 'anon');
  const before = q('select count(*) || \' claims, \' || count(distinct key_hash) || \' owners\' from public.home_claims');
  const savedAt = revision();
  load('proposed/saves_history.sql', 'proposed/saves_compare_and_swap.sql', 'proposed/home_upgrade_confirm.sql');
  proposed = true;
  check('every existing claim is untouched and confirmed', q('select count(*) || \' claims, \' || count(distinct key_hash) || \' owners\' from public.home_claims where confirmed and prev_kind is null and upgraded_at is null'), before);
  check('the saved game and its time are untouched', `${cash()} ${revision() === savedAt}`, '77 true');
  check('nothing is in the history yet', q('select count(*) from public.saves_history'), '0');
  check('a purchase and a save work straight away', `${claim(B, 'm1', 'flat')} ${JSON.parse(q(`select public.save_put_if('${SAVE}','Ann','{"cash":78}'::jsonb, '${savedAt}')`, 'anon')).ok}`, 'ok true');
  fresh(true);
  console.log(' Closed to browsers like every other table and helper');
  check('the history table cannot be read', denied('select 1 from public.saves_history limit 1'), 'denied');
  check('the history keeper cannot be called', denied(`select public.save_keep('x','replaced','n','{}'::jsonb)`), 'denied');
  check('the sweep cannot be called', denied(`select public.home_sweep('x')`), 'denied');

  console.log(' Saves: two devices on the same revision');
  const r0 = JSON.parse(q(`select public.save_put_if('${SAVE}','Ann','{"cash":100}'::jsonb)`, 'anon')).updated_at;
  const first = JSON.parse(q(`select public.save_put_if('${SAVE}','Ann','{"cash":150}'::jsonb, '${r0}')`, 'anon'));
  check('device 1 saves on the revision it read', first.ok, true);
  const second = JSON.parse(q(`select public.save_put_if('${SAVE}','Ann','{"cash":120}'::jsonb, '${r0}')`, 'anon'));
  check('device 2, on the old revision, is refused with a conflict', second.conflict === true && second.ok === false, true);
  check('the refusal carries the server game', second.data.cash, 150);
  check("device 1's game survives", cash(), '150');
  const kept = JSON.parse(q(`select public.save_history('${SAVE}')`, 'anon'));
  check("device 2's game is kept as a conflict copy", kept.some((x) => x.reason === 'conflict'), true);
  // as a browser would: the time comes from the list, never from the table
  const back = q(`select public.save_history_get('${SAVE}', '${kept.find((x) => x.reason === 'conflict').saved_at}')->'data'->>'cash'`, 'anon');
  check('and can be read back with the save code', back, '120');
  check('the same data sent again on a stale revision is no conflict (a lost reply)', JSON.parse(q(`select public.save_put_if('${SAVE}','Ann','{"cash":150}'::jsonb, '${r0}')`, 'anon')).ok, true);
  check('a save that is gone answers missing, not a new save', JSON.parse(q(`select public.save_put_if('${'t'.repeat(40)}','Bo','{"cash":1}'::jsonb, '${r0}')`, 'anon')).missing, true);

  console.log(' Saves: two sessions at once, both on the current revision (40 rounds)');
  let won = 0, refused = 0, other = 0;
  for (let i = 1; i <= 40; i++) {
    const at = revision();
    const [x, y] = await together(`select (public.save_put_if('${SAVE}','Ann','{"cash":1000,"d":1,"r":${i}}'::jsonb, '${at}'))->>'ok'`, `select (public.save_put_if('${SAVE}','Ann','{"cash":2000,"d":2,"r":${i}}'::jsonb, '${at}'))->>'ok'`);
    for (const r of [x, y]) r.out === 'true' ? won++ : r.out === 'false' ? refused++ : other++;
  }
  check('exactly one winner a round', `${won}/${refused}/${other}`, '40/40/0');

  console.log(' Saves: the history stays small, and the old save_put keeps what it overwrites');
  for (let n = 1; n <= 6; n++) q(`select public.save_put('${SAVE}','Ann','{"cash":${5000 + n}}'::jsonb)`, 'anon');
  check('at most 3 copies are kept', q(`select count(*) from public.saves_history where key_hash = public.code_hash('${SAVE}')`), '3');
  check('the newest of them is what the last save replaced', q(`select data->>'cash' from public.saves_history where key_hash = public.code_hash('${SAVE}') order by saved_at desc limit 1`), '5005');

  console.log(' Saves: two OLD-style saves overlap (pages opened before the new game): no game is lost without a trace');
  let traceless = 0;
  for (let i = 1; i <= 20; i++) {
    q(`select public.save_put('${SAVE}','Ann','{"tag":"before${i}"}'::jsonb)`, 'anon');
    await together(`select public.save_put('${SAVE}','Ann','{"tag":"d1-${i}"}'::jsonb)`, `select public.save_put('${SAVE}','Ann','{"tag":"d2-${i}"}'::jsonb)`);
    const tags = q(`select string_agg(t, ',') from (select data->>'tag' t from public.saves where key_hash = public.code_hash('${SAVE}')
      union all select data->>'tag' from public.saves_history where key_hash = public.code_hash('${SAVE}')) x`);
    if (![`before${i}`, `d1-${i}`, `d2-${i}`].every((t) => tags.split(',').includes(t))) traceless++;
  }
  check('every game is either the saved one or in the history (20 rounds)', traceless, 0);

  console.log(' Upgrade accepted, the game cannot charge and keeps the flat');
  claim(A, 'u1', 'flat'); sync(A, 'u1', 'flat', 400); claim(A, 'u1', 'building'); sync(A, 'u1', 'flat', 400);
  check('in flight, the reservation stands', kindOf('u1', A), 'building (unconfirmed)');
  check('another player is still refused during the 15 minutes', claim(B, 'u1', 'flat'), 'taken');
  ageUpgrades(20);
  check('after 15 minutes the map shows the flat again', seenBy(B, 'u1'), 'flat');
  check('the next player can buy a flat', claim(B, 'u1', 'flat'), 'ok');
  check("and A's claim is a flat again", kindOf('u1', A), 'flat');
  sync(A, 'u1', 'flat', 400);
  check("A's next sync leaves it a flat", kindOf('u1', A), 'flat');

  console.log(' A healthy upgrade, then a stale second device syncs its old flat');
  claim(A, 'u2', 'flat'); sync(A, 'u2', 'flat', 400); claim(A, 'u2', 'building'); sync(A, 'u2', 'building', 1);
  check('the game confirms it', kindOf('u2', A), 'building');
  ageUpgrades(20); sync(A, 'u2', 'flat', 400);
  check('a stale flat cannot undo it', kindOf('u2', A), 'building');
  check('others still cannot take a flat in it', claim(B, 'u2', 'flat'), 'taken');

  console.log(' The upgrade was real but its confirmation never arrived');
  claim(A, 'u3', 'flat'); sync(A, 'u3', 'flat', 400); claim(A, 'u3', 'building'); ageUpgrades(20); sync(A, 'u3', 'flat', 400);
  check('expired and unconfirmed: back to a flat', kindOf('u3', A), 'flat');
  sync(A, 'u3', 'building', 1);
  check('the real device syncs its building later: lifted again, nobody was in it', kindOf('u3', A), 'building');
  claim(A, 'u4', 'flat'); sync(A, 'u4', 'flat', 400); claim(A, 'u4', 'building'); ageUpgrades(20); sync(A, 'u4', 'flat', 400);
  claim(C, 'u4', 'flat');
  sync(A, 'u4', 'building', 1);
  check('residual: a stranger took a flat in the gap, so the server keeps A at a flat', kindOf('u4', A), 'flat');

  console.log(" The first-home story's reservation: a NEW claim for the worn flat is a building while the game holds a flat");
  claim(A, 'u5', 'building'); sync(A, 'u5', 'flat', 400);
  check('stays a whole-building claim', kindOf('u5', A), 'building');
  ageUpgrades(60); sync(A, 'u5', 'flat', 400);
  check('after any time and any number of syncs', kindOf('u5', A), 'building');
  check("the story's later purchase of the rest is accepted as before", claim(A, 'u5', 'building'), 'ok');

  console.log(' The game holds a building, the server a flat');
  claim(A, 'u6', 'flat'); sync(A, 'u6', 'building', 1);
  check('nobody else in it: repaired', kindOf('u6', A), 'building');
  claim(A, 'u7', 'flat'); claim(B, 'u7', 'flat'); sync(A, 'u7', 'building', 1);
  check('another player holds a flat in it: left as a flat', kindOf('u7', A), 'flat');

  console.log(' The game retries an upgrade it timed out on');
  claim(A, 'u8', 'flat'); claim(A, 'u8', 'building'); ageUpgrades(14);
  check('a retry inside the window is accepted', claim(A, 'u8', 'building'), 'ok');
  ageUpgrades(5);
  check('and renewed the window', kindOf('u8', A), 'building (unconfirmed)');

  console.log(' Unchanged behaviour');
  claim(C, 'u9', 'flat'); syncNothing(C);
  check('a cancelled new claim is still removed (#143)', kindOf('u9', C), '(none)');
  claim(A, 'u10', 'house');
  check('a house still blocks other claims', claim(B, 'u10', 'flat'), 'taken');
}

try {
  if (mode !== 'proposed') await baseline();
  if (mode !== 'baseline') await proposedSuite();
} catch (e) {
  console.error('\nThe test stopped:', String(e.stderr ?? e.message).trim().split('\n').slice(0, 4).join('\n'));
  process.exit(1);
}
console.log(`\n${passed} passed, ${known} known defects reproduced, ${failed} failed`);
process.exit(failed ? 1 : 0);
