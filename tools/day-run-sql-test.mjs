// docs/supabase/day_runs.sql run in a scratch PostgreSQL: the tables and functions of the trial of a day's run
// (`src/dayRun.ts`). NEVER the game's own database: this makes a database of its own (`day_run_test_…`) in
// whatever server `psql` reaches, and drops it again. Checked there:
//   the file applies, after `public.code_hash()` from saves_and_rooms.sql and the roles a Supabase project has
//   a browser (the role `anon`) reaches the two functions and nothing else: no table, no helper
//   the first run sent for a city and day is its course; a browser has one run on it, its best; another course
//     is told so; yesterday's day is told so; a full board is told so; a week of days is kept
//   what cannot be is refused: a score no run pays, a time no car drives, a course that is not a run of three
//     in that city, a name that is no city, a number that is no browser's
//   the sums are the game's: the length of a course in straight lines and whether a city's run can be one, for
//     300 courses made by chance, here (`day_metres`, `day_course_ok`) and there (`courseMetres`, `courseOk`)
//   a name is cleaned as the game cleans it (`day_name`, `cleanDayName`): the list of tests/dayNameCases.ts,
//     3,000 names made by chance, and every character there is, one by one, kept or dropped or a space the same
//     here and there; whatever is sent as a name is kept cleaned or not at all; a browser's later run replaces
//     its name or takes it off, also where that run is not its best; the board hands the names out; the header's
//     line blanks one by hand
// Needs a PostgreSQL to play in. PSQL is the command that reaches it as a superuser (default `psql`; on a machine
// where the server runs under its own user: PSQL="runuser -u postgres -- psql").
// PSQL="runuser -u postgres -- psql" node tools/day-run-sql-test.mjs
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createServer } from 'vite';

const [cmd, ...pre] = (process.env.PSQL || 'psql').split(/\s+/);
const DB = `day_run_test_${Date.now().toString(36)}`;
/** SQL run in a database; what it printed, a line a row. `fails`: it is to fail, and the error is given back. */
function run(db, text, fails = false) {
  try {
    const out = execFileSync(cmd, [...pre, '-X', '-q', '-At', '-v', 'ON_ERROR_STOP=1', '-d', db, '-f', '-'], { input: text, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024, env: { ...process.env, PGCLIENTENCODING: 'UTF8' } }).trim();
    if (fails) assert.fail(`was to be refused: ${text}\n${out}`);
    return out;
  } catch (e) {
    if (!fails || e instanceof assert.AssertionError) throw e;
    return String(e.stderr ?? e.message);
  }
}
/** as a browser calls: the role every visitor has */
const anon = (text, fails = false) => run(DB, `set role anon;\n${text}`, fails);
const json = (text) => JSON.parse(anon(text));
const q = (v) => `'${String(v).replace(/'/g, "''")}'`;
const send = (city, day, player, score, ms, course) => `select public.day_run_send(${q(city)}, ${q(day)}, ${q(player)}, ${score}, ${ms}, ${q(JSON.stringify(course))}::jsonb);`;
/** the same with a name, each argument by its name as the game's request gives them; `name`: SQL for it (`q('Ada')`, `null`, …) */
const sendNamed = (city, day, player, score, ms, course, name) =>
  `select public.day_run_send(city => ${q(city)}, day => ${q(day)}, player => ${q(player)}, score => ${score}, ms => ${ms}, course => ${q(JSON.stringify(course))}::jsonb, name => ${name});`;
/** SQL for text made of code points, so that any character reaches the database as itself (`t.str`, made below) */
const fromPoints = (c) => `t.str('{${c.join(',')}}')`;
const pointsOf = (s) => [...s].map((ch) => ch.codePointAt(0));
/** a name as a query gives it back: its bytes, or `null` */
const shown = (expr) => `select coalesce(encode(convert_to(${expr}, 'utf8'), 'hex'), 'null');`;
const hex = (str) => (str === '' ? 'null' : Buffer.from(str, 'utf8').toString('hex'));

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
let made = [];
try {
  const { courseMetres, courseOk, cityCentre, packCourse, cleanDayName, DAY_MAX_SCORE, DAY_NAME_KEEPS, DAY_NAME_SPACES, DAY_TOP_SPEED } = await vite.ssrLoadModule('/src/dayRun.ts');
  const { CITY_LIST } = await vite.ssrLoadModule('/src/places.ts');
  const { NAME_CASES, chanceNames } = await vite.ssrLoadModule('/tests/dayNameCases.ts');

  run('postgres', `create database ${DB};`);
  assert.equal(run(DB, 'show server_encoding;'), 'UTF8', 'a server that keeps its text in UTF-8, as a Supabase project does');
  // the roles a Supabase project has, where this server has none
  for (const role of ['anon', 'authenticated']) {
    if (run('postgres', `select 1 from pg_roles where rolname = '${role}';`) === '1') continue;
    run('postgres', `create role ${role} nologin;`);
    made.push(role);
  }
  // public.code_hash(), as saves_and_rooms.sql has it
  const saves = readFileSync(new URL('../docs/supabase/saves_and_rooms.sql', import.meta.url), 'utf8');
  const hash = saves.match(/create function public\.code_hash\(code text\)[\s\S]*?\$\$;\nrevoke all on function public\.code_hash\(text\)[^\n]*\n/);
  assert.ok(hash, 'saves_and_rooms.sql has public.code_hash(), kept from browsers');
  run(DB, 'grant usage on schema public to anon, authenticated;\n' + hash[0]);
  const file = readFileSync(new URL('../docs/supabase/day_runs.sql', import.meta.url), 'utf8');
  const before = run(DB, `select count(*) from pg_class where relnamespace = 'public'::regnamespace;`) + ' ' + run(DB, `select count(*) from pg_proc where pronamespace = 'public'::regnamespace;`);
  assert.equal(before, '0 1', 'a database with none of it yet: no table, and code_hash()');
  // in one go, as the owner's project gets it
  run(DB, file);
  const tables = run(DB, `select string_agg(relname, ',' order by relname) from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r';`);
  const functions = run(DB, `select string_agg(p.oid::regprocedure::text, '; ' order by proname) from pg_proc p where pronamespace = 'public'::regnamespace and proname ~ '^day_';`);
  assert.equal(tables, 'day_cities,day_runs,day_times');
  assert.equal(functions, [
    'day_course(jsonb)', 'day_course_ok(integer[],double precision,double precision)', 'day_hop(double precision,double precision,double precision,double precision)',
    'day_metres(integer[])', 'day_name(text)', 'day_run(text,text)', 'day_run_send(text,date,text,integer,integer,jsonb,text)', 'day_standing(text,date,text)',
  ].join('; '));
  console.log('applied in one go to a database with none of it: three tables, eight functions');
  assert.equal(run(DB, `select count(*) from public.day_cities;`), String(CITY_LIST.length));
  // for the tests alone, in a schema of its own: text from code points
  run(DB, `create schema t; grant usage on schema t to anon;
create function t.str(c integer[]) returns text language sql immutable as $$ select coalesce(string_agg(chr(x), '' order by i), '') from unnest(c) with ordinality as u(x, i) $$;`);

  const today = run(DB, `select to_char((now() at time zone 'utc')::date, 'YYYY-MM-DD');`);
  const P = ['a', 'b', 'c', 'd'].map((c) => c.repeat(40));
  // a run of three near the Brandenburg Gate (the course of tests/dayRun.test.ts), and another
  const at = (lat, lon) => ({ lat, lon });
  const course = packCourse({ start: at(52.5163, 13.3777), legs: [{ from: at(52.5175, 13.381), to: at(52.519, 13.388) }, { from: at(52.52, 13.39), to: at(52.5215, 13.396) }, { from: at(52.52, 13.399), to: at(52.517, 13.405) }] });
  const other = course.map((v, i) => (i === 13 ? v + 40 : v));
  // its length in straight lines, as tests/dayRun.test.ts has it from the game's sum
  assert.equal(courseMetres(course), 2166);
  assert.equal(run(DB, `select public.day_metres('{${course.join(',')}}');`), '2166');

  // ---------------------------------------------------------------- what a browser reaches
  for (const t of ['day_cities', 'day_runs', 'day_times']) assert.match(anon(`select * from public.${t};`, true), /permission denied/, t);
  assert.match(anon(`insert into public.day_runs (city, day, course, metres) values ('Berlin', current_date, '[]', 0);`, true), /permission denied/);
  for (const f of [`public.day_standing('Berlin', current_date, null)`, `public.day_metres('{1,2}')`, `public.day_hop(0, 0, 1, 1)`, `public.day_course('[]')`, `public.day_course_ok('{1,2}', 0, 0)`, `public.day_name('Ada')`, `public.code_hash('x')`]) {
    assert.match(anon(`select ${f};`, true), /permission denied/, f);
  }
  assert.match(anon(`update public.day_times set name = 'x';`, true), /permission denied/);
  // by the database's own books: what each of a project's two roles for visitors may run or read in `public`
  const may = (role) => [
    run(DB, `select coalesce(string_agg(p.oid::regprocedure::text, '; ' order by proname), '') from pg_proc p where pronamespace = 'public'::regnamespace and has_function_privilege('${role}', p.oid, 'execute');`),
    run(DB, `select count(*) from pg_class c where relnamespace = 'public'::regnamespace and relkind = 'r' and has_table_privilege('${role}', c.oid, 'select, insert, update, delete, truncate, references, trigger');`),
  ];
  assert.deepEqual(may('anon'), ['day_run(text,text); day_run_send(text,date,text,integer,integer,jsonb,text)', '0']);
  assert.deepEqual(may('authenticated'), ['', '0']);
  console.log('a browser reaches day_run() and day_run_send(), no table and no helper');

  // ---------------------------------------------------------------- a day
  assert.deepEqual(json(`select public.day_run('Berlin');`), { day: today, course: null, runs: 0, best: [], mine: null, rank: null });
  assert.match(anon(`select public.day_run('Atlantis');`, true), /no such city/);
  let a = json(send('Berlin', today, P[0], 1500, 150000, course));
  assert.deepEqual(a, { day: today, course, runs: 1, best: [[1500, 150000, null]], mine: [1500, 150000, null], rank: 1, taken: true, set: true });
  // the same browser again: a worse run changes nothing, a better one takes its place; still one run
  a = json(send('Berlin', today, P[0], 1200, 140000, course));
  assert.deepEqual([a.taken, a.set, a.runs, a.mine], [true, false, 1, [1500, 150000, null]]);
  a = json(send('Berlin', today, P[0], 1500, 149000, course));
  assert.deepEqual([a.runs, a.mine, a.rank], [1, [1500, 149000, null], 1]);
  // another browser with another course: somebody set the day's first
  a = json(send('Berlin', today, P[1], 1700, 150000, other));
  assert.deepEqual([a.taken, a.set, a.why, a.runs, a.mine, a.rank], [false, false, 'course', 1, null, null]);
  assert.deepEqual(a.course, course);
  // on the day's course: ahead by its score, and the first is second now
  a = json(send('Berlin', today, P[1], 1700, 190000, course));
  assert.deepEqual([a.taken, a.set, a.runs, a.rank, a.best], [true, false, 2, 1, [[1700, 190000, null], [1500, 149000, null]]]);
  assert.deepEqual(json(`select public.day_run('Berlin', ${q(P[0])});`), { day: today, course, runs: 2, best: [[1700, 190000, null], [1500, 149000, null]], mine: [1500, 149000, null], rank: 2 });
  // level on the score: the shorter time is ahead; level on both: the same place
  a = json(send('Berlin', today, P[2], 1700, 180000, course));
  assert.deepEqual([a.rank, a.best[0]], [1, [1700, 180000, null]]);
  a = json(send('Berlin', today, P[3], 1500, 149000, course));
  assert.deepEqual([a.rank, a.runs], [3, 4]);
  assert.equal(json(`select public.day_run('Berlin', ${q(P[0])});`).rank, 3);
  // someone who has sent nothing, or whose number is no number: how the day stands, and no place
  assert.deepEqual([json(`select public.day_run('Berlin', 'short');`).mine, json(`select public.day_run('Berlin', null);`).rank], [null, null]);
  // a run begun yesterday
  const yesterday = run(DB, `select to_char((now() at time zone 'utc')::date - 1, 'YYYY-MM-DD');`);
  a = json(send('Hamburg', yesterday, P[0], 1500, 150000, packCourse({ start: at(53.5503, 9.992), legs: [{ from: at(53.551, 9.995), to: at(53.553, 10.0) }, { from: at(53.554, 10.002), to: at(53.555, 10.006) }, { from: at(53.553, 10.008), to: at(53.551, 10.01) }] })));
  assert.deepEqual([a.taken, a.set, a.why, a.course, a.runs], [false, false, 'day', null, 0]);
  assert.equal(run(DB, `select count(*) from public.day_runs;`), '1', 'yesterday’s run set nothing');
  console.log('a day: the first run sets it, one run a browser and its best, the order of the board, another course, another day');

  // ---------------------------------------------------------------- what cannot be
  const least = Math.ceil((courseMetres(course) * 1000) / DAY_TOP_SPEED);
  const refused = [
    [send('Berlin', today, P[0], DAY_MAX_SCORE + 1, 150000, course), /no run of three is worth that/],
    [send('Berlin', today, P[0], -1, 150000, course), /no run of three is worth that/],
    [send('Berlin', today, P[0], 1500, least - 1, course), /no car is that fast/],
    [send('Berlin', today, P[0], 1500, 0, course), /no car is that fast/],
    [send('Berlin', today, P[0], 1500, 86400001, course), /no car is that fast/],
    [send('Berlin', today, P[0], 1500, 150000, course.slice(0, 12)), /not a run of three/],
    [send('Berlin', today, P[0], 1500, 150000, course.map((v, i) => (i === 3 ? v + 0.5 : v))), /not a run of three/],
    [send('Berlin', today, P[0], 1500, 150000, course.map(String)), /not a run of three/],
    [send('Berlin', today, P[0], 1500, 150000, { course }), /not a run of three/],
    // Berlin's streets sent for Hamburg; a delivery of 3 km; a place 7 km from the start
    [send('Hamburg', today, P[0], 1500, 150000, course), /not a run of three in this city/],
    [send('Berlin', today, P[0], 1500, 400000, course.map((v, i) => (i === 4 ? 5254450 : v))), /not a run of three in this city/],
    [send('Berlin', today, P[0], 1500, 900000, course.map((v, i) => (i === 12 ? 5258000 : v))), /not a run of three in this city/],
    [send('Atlantis', today, P[0], 1500, 150000, course), /no such city/],
    [send('Berlin', today, 'short', 1500, 150000, course), /bad player/],
    [send('Berlin', today, `${'a'.repeat(39)}-`, 1500, 150000, course), /bad player/],
  ];
  for (const [text, why] of refused) assert.match(anon(text, true), why, text);
  // the fastest that can be is taken
  a = json(send('Berlin', today, 'e'.repeat(40), 1500, least, course));
  assert.equal(a.taken, true);
  assert.equal(run(DB, `select count(*) from public.day_times;`), '5', 'nothing refused left a row');
  console.log(`what cannot be is refused: ${refused.length} of ${refused.length}`);

  // ---------------------------------------------------------------- the sums are the game's
  let seed = 7;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  let ok = 0;
  const rows = [];
  for (let k = 0; k < 300; k++) {
    const c = CITY_LIST[Math.floor(rnd() * CITY_LIST.length)];
    // a start in or beside the city, and six places a short or a long way on
    const far = rnd() < 0.3 ? 0.2 : 0.05;
    let [lat, lon] = [c.at.lat + (rnd() - 0.5) * far * 2, c.at.lon + (rnd() - 0.5) * far * 2];
    const p = [Math.round(lat * 1e5), Math.round(lon * 1e5)];
    for (let i = 0; i < 6; i++) {
      const step = rnd() < 0.2 ? 0.03 : 0.012;
      lat += (rnd() - 0.5) * step;
      lon += (rnd() - 0.5) * step;
      p.push(Math.round(lat * 1e5), Math.round(lon * 1e5));
    }
    rows.push({ c, p });
  }
  const got = run(DB, rows.map(({ c, p }) => `select public.day_metres('{${p.join(',')}}') || ' ' || public.day_course_ok('{${p.join(',')}}', ${c.at.lat}, ${c.at.lon});`).join('\n')).split('\n');
  for (const [i, { c, p }] of rows.entries()) {
    const fits = courseOk(p, cityCentre(c.name));
    assert.equal(got[i], `${courseMetres(p)} ${fits}`, `${c.name} ${JSON.stringify(p)}`);
    if (fits) ok++;
  }
  console.log(`the sums are the game's: 300 courses made by chance, ${ok} of them a city's run, the same length and the same answer here and there`);

  // ---------------------------------------------------------------- a name: cleaned as the game cleans it
  // the list both are held to
  let got2 = run(DB, NAME_CASES.map(([raw]) => shown(`public.day_name(${fromPoints(pointsOf(raw))})`)).join('\n')).split('\n');
  for (const [i, [raw, name]] of NAME_CASES.entries()) {
    assert.equal(cleanDayName(raw), name, JSON.stringify(raw));
    assert.equal(got2[i], hex(name), `${JSON.stringify(raw)} here`);
  }
  assert.equal(run(DB, `select public.day_name(null) is null and public.day_name('') is null;`), 't');
  // names made by chance
  const chance = chanceNames(3000, DAY_NAME_KEEPS, DAY_NAME_SPACES);
  got2 = run(DB, chance.map((c) => shown(`public.day_name(${fromPoints(c)})`)).join('\n')).split('\n');
  let namedByChance = 0;
  for (const [i, c] of chance.entries()) {
    const name = cleanDayName(String.fromCodePoint(...c));
    assert.equal(got2[i], hex(name), JSON.stringify(c));
    if (name) namedByChance++;
  }
  // every character a database's text can hold, between two letters: kept, dropped, or a space
  const LAST = 0x10ffff;
  const classes = run(DB, `select string_agg(case when r = 'a b' then 's' when r = 'ab' then 'd' when r = 'a' || chr(i) || 'b' then 'k' else '?' end, '' order by i)
from (select i, public.day_name('a' || chr(i) || 'b') as r from generate_series(1, ${LAST}) as i where i not between 55296 and 57343) t;`);
  const here = [];
  for (let i = 1; i <= LAST; i++) {
    if (i >= 0xd800 && i <= 0xdfff) continue;
    const r = cleanDayName(`a${String.fromCodePoint(i)}b`);
    here.push(r === 'a b' ? 's' : r === 'ab' ? 'd' : r === `a${String.fromCodePoint(i)}b` ? 'k' : '?');
  }
  assert.equal(classes.length, here.length);
  for (let i = 0; i < here.length; i++) if (classes[i] !== here[i]) assert.fail(`the ${i + 1}th character: ${classes[i]} here, ${here[i]} in the game`);
  const count = (k) => here.filter((c) => c === k).length;
  assert.deepEqual([count('?'), count('s')], [0, DAY_NAME_SPACES.length]);
  console.log(`a name is cleaned as the game cleans it: the ${NAME_CASES.length} of the list, 3,000 made by chance (${namedByChance.toLocaleString('en-US')} of them a name), and each of ${here.length.toLocaleString('en-US')} characters: ${count('k').toLocaleString('en-US')} kept, ${count('s')} a space, the rest dropped, the same here and there`);

  // ---------------------------------------------------------------- a name on the board
  const N = ['g', 'h', 'i', 'j'].map((c) => c.repeat(40));
  const munich = packCourse({ start: at(48.1374, 11.5755), legs: [{ from: at(48.139, 11.578), to: at(48.141, 11.583) }, { from: at(48.142, 11.585) , to: at(48.143, 11.59) }, { from: at(48.141, 11.592), to: at(48.139, 11.595) }] });
  const mine = (player) => json(`select public.day_run('Munich', ${q(player)});`).mine;
  const kept = () => run(DB, `select coalesce(string_agg(coalesce(name, '-'), '|' order by score desc, ms), '') from public.day_times where city = 'Munich';`);
  // sent with a run, cleaned whatever it held, and handed out with the day's best
  a = json(sendNamed('Munich', today, N[0], 1500, 150000, munich, q('  <img src=x onerror=alert(1)>  ')));
  assert.deepEqual([a.taken, a.set, a.best, a.mine], [true, true, [[1500, 150000, 'img srcx onerror']], [1500, 150000, 'img srcx onerror']]);
  a = json(sendNamed('Munich', today, N[1], 1400, 150000, munich, q('Ada  Lovelace')));
  a = json(send('Munich', today, N[2], 1300, 150000, munich));
  assert.deepEqual(a.best, [[1500, 150000, 'img srcx onerror'], [1400, 150000, 'Ada Lovelace'], [1300, 150000, null]]);
  assert.deepEqual(json(`select public.day_run('Munich');`).best, a.best, 'to anyone who asks for the city’s day');
  // none: left out, null, empty, spaces, signs alone, nothing a name is made of
  for (const [i, none] of ['null', `''`, `'   '`, `'._-'`, `'<>&;'`, fromPoints([0x200b, 0x202e, 0x1f600])].entries()) {
    a = json(sendNamed('Munich', today, `${'k'.repeat(39)}${i}`, 1000 + i, 150000, munich, none));
    assert.deepEqual(a.mine, [1000 + i, 150000, null], none);
  }
  assert.equal(run(DB, `select count(*) from public.day_times where city = 'Munich' and (name = '' or name ~ '^ | $|  ' or char_length(name) > 16);`), '0', 'no name kept that is none');
  // of any script, 16 characters whatever each weighs, and no more
  a = json(sendNamed('Munich', today, N[3], 1200, 150000, munich, fromPoints(pointsOf('𠮷'.repeat(20)))));
  assert.deepEqual(a.mine, [1200, 150000, '𠮷'.repeat(16)]);
  a = json(sendNamed('Munich', today, N[3], 1200, 150000, munich, q('Ада Лавлейс')));
  assert.deepEqual(a.mine, [1200, 150000, 'Ада Лавлейс']);
  // a later run brings another name: ahead (its score and time too), and not ahead (its name alone)
  a = json(sendNamed('Munich', today, N[1], 1450, 150000, munich, q('Zoë_99')));
  assert.deepEqual(a.mine, [1450, 150000, 'Zoë_99']);
  a = json(sendNamed('Munich', today, N[1], 900, 400000, munich, q('Grace H.')));
  assert.deepEqual([a.taken, a.mine], [true, [1450, 150000, 'Grace H.']]);
  // or takes it off: a run without one, as the game sends it from an emptied field
  a = json(send('Munich', today, N[1], 900, 400000, munich));
  assert.deepEqual([a.taken, a.mine], [true, [1450, 150000, null]]);
  a = json(sendNamed('Munich', today, N[1], 900, 400000, munich, q('Grace H.')));
  // a run that does not count changes nothing: another course, another day
  a = json(sendNamed('Munich', today, N[1], 1700, 150000, munich.map((v, i) => (i === 13 ? v + 40 : v)), q('Other')));
  assert.deepEqual([a.taken, a.why, a.mine], [false, 'course', [1450, 150000, 'Grace H.']]);
  a = json(sendNamed('Munich', yesterday, N[1], 1700, 150000, munich, q('Other')));
  assert.deepEqual([a.taken, a.why, mine(N[1])], [false, 'day', [1450, 150000, 'Grace H.']]);
  // asking how the day stands changes no name
  assert.deepEqual(mine(N[1]), [1450, 150000, 'Grace H.']);
  // the table takes no name the function would not have made, from whoever reaches it
  for (const bad of [`''`, `repeat('x', 17)`]) assert.match(run(DB, `update public.day_times set name = ${bad} where city = 'Munich';`, true), /violates check constraint/, bad);
  // the header's line, as the owner would run it: the name is gone from every board, the run stays
  const line = file.match(/^--   (update public\.day_times set name = null where name = 'the name';)$/m);
  assert.ok(line, 'the header says how a name is blanked by hand');
  assert.equal(kept(), 'img srcx onerror|Grace H.|-|Ада Лавлейс|-|-|-|-|-|-');
  run(DB, line[1].replace('the name', 'img srcx onerror'));
  assert.equal(kept(), '-|Grace H.|-|Ада Лавлейс|-|-|-|-|-|-');
  assert.deepEqual(json(`select public.day_run('Munich');`).best[0], [1500, 150000, null]);
  // (and that browser's next run can bring it again: nothing here remembers that a name was blanked)
  a = json(sendNamed('Munich', today, N[0], 10, 600000, munich, q('img srcx onerror')));
  assert.deepEqual(a.mine, [1500, 150000, 'img srcx onerror']);
  console.log('a name on the board: cleaned whatever was sent, handed out with the best, replaced or taken off by a later run, blanked by the header’s line');

  // ---------------------------------------------------------------- a full board, and a week of days
  run(DB, `insert into public.day_times (city, day, player_hash, score, ms) select 'Berlin', ${q(today)}, encode(sha256(convert_to('fill' || i, 'utf8')), 'hex'), 100, 600000 from generate_series(1, 1995) as i;`);
  a = json(send('Berlin', today, 'f'.repeat(40), 1500, 150000, course));
  assert.deepEqual([a.taken, a.why, a.runs], [false, 'full', 2000]);
  // one who is on it can still better their run
  a = json(sendNamed('Berlin', today, P[0], 1800, 150000, course, q('Ada')));
  assert.deepEqual([a.taken, a.mine, a.rank], [true, [1800, 150000, 'Ada'], 1]);
  // and change their name, with a run that is not ahead
  a = json(sendNamed('Berlin', today, P[0], 100, 600000, course, q('Zoë')));
  assert.deepEqual([a.taken, a.mine, a.runs], [true, [1800, 150000, 'Zoë'], 2000]);
  run(DB, `insert into public.day_runs (city, day, course, metres) values ('Paris', ${q(today)}::date - 8, ${q(JSON.stringify(course))}, 1), ('London', ${q(today)}::date - 7, ${q(JSON.stringify(course))}, 1);
insert into public.day_times (city, day, player_hash, score, ms) values ('Paris', ${q(today)}::date - 8, repeat('0', 64), 1, 1);`);
  const hamburg = packCourse({ start: at(53.5503, 9.992), legs: [{ from: at(53.551, 9.995), to: at(53.553, 10.0) }, { from: at(53.554, 10.002), to: at(53.555, 10.006) }, { from: at(53.553, 10.008), to: at(53.551, 10.01) }] });
  a = json(send('Hamburg', today, P[0], 1500, 150000, hamburg));
  assert.deepEqual([a.taken, a.set], [true, true]);
  assert.equal(run(DB, `select string_agg(city, ',' order by city) from public.day_runs;`), 'Berlin,Hamburg,London,Munich', 'a run older than a week is gone when a day is set');
  assert.equal(run(DB, `select count(*) from public.day_times where city = 'Paris';`), '0', 'and its times with it');
  console.log('a board is full at 2,000 browsers, and a week of days is kept');
  console.log('day_runs.sql: all checks pass');
} finally {
  await vite.close();
  try {
    run('postgres', `drop database if exists ${DB};`);
    for (const role of made) run('postgres', `drop role ${role};`);
  } catch (e) {
    console.warn(`could not tidy up: drop database ${DB} by hand (${e.message.split('\n')[0]})`);
  }
}
