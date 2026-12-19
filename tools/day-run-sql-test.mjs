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
    const out = execFileSync(cmd, [...pre, '-X', '-q', '-At', '-v', 'ON_ERROR_STOP=1', '-d', db, '-f', '-'], { input: text, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }).trim();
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

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
let made = [];
try {
  const { courseMetres, courseOk, cityCentre, packCourse, DAY_MAX_SCORE, DAY_TOP_SPEED } = await vite.ssrLoadModule('/src/dayRun.ts');
  const { CITY_LIST } = await vite.ssrLoadModule('/src/places.ts');

  run('postgres', `create database ${DB};`);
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
  run(DB, readFileSync(new URL('../docs/supabase/day_runs.sql', import.meta.url), 'utf8'));
  console.log('applied: three tables, seven functions');
  assert.equal(run(DB, `select count(*) from public.day_cities;`), String(CITY_LIST.length));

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
  for (const f of [`public.day_standing('Berlin', current_date, null)`, `public.day_metres('{1,2}')`, `public.day_hop(0, 0, 1, 1)`, `public.day_course('[]')`, `public.day_course_ok('{1,2}', 0, 0)`, `public.code_hash('x')`]) {
    assert.match(anon(`select ${f};`, true), /permission denied/, f);
  }
  console.log('a browser reaches day_run() and day_run_send(), no table and no helper');

  // ---------------------------------------------------------------- a day
  assert.deepEqual(json(`select public.day_run('Berlin');`), { day: today, course: null, runs: 0, best: [], mine: null, rank: null });
  assert.match(anon(`select public.day_run('Atlantis');`, true), /no such city/);
  let a = json(send('Berlin', today, P[0], 1500, 150000, course));
  assert.deepEqual(a, { day: today, course, runs: 1, best: [[1500, 150000]], mine: [1500, 150000], rank: 1, taken: true, set: true });
  // the same browser again: a worse run changes nothing, a better one takes its place; still one run
  a = json(send('Berlin', today, P[0], 1200, 140000, course));
  assert.deepEqual([a.taken, a.set, a.runs, a.mine], [true, false, 1, [1500, 150000]]);
  a = json(send('Berlin', today, P[0], 1500, 149000, course));
  assert.deepEqual([a.runs, a.mine, a.rank], [1, [1500, 149000], 1]);
  // another browser with another course: somebody set the day's first
  a = json(send('Berlin', today, P[1], 1700, 150000, other));
  assert.deepEqual([a.taken, a.set, a.why, a.runs, a.mine, a.rank], [false, false, 'course', 1, null, null]);
  assert.deepEqual(a.course, course);
  // on the day's course: ahead by its score, and the first is second now
  a = json(send('Berlin', today, P[1], 1700, 190000, course));
  assert.deepEqual([a.taken, a.set, a.runs, a.rank, a.best], [true, false, 2, 1, [[1700, 190000], [1500, 149000]]]);
  assert.deepEqual(json(`select public.day_run('Berlin', ${q(P[0])});`), { day: today, course, runs: 2, best: [[1700, 190000], [1500, 149000]], mine: [1500, 149000], rank: 2 });
  // level on the score: the shorter time is ahead; level on both: the same place
  a = json(send('Berlin', today, P[2], 1700, 180000, course));
  assert.deepEqual([a.rank, a.best[0]], [1, [1700, 180000]]);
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

  // ---------------------------------------------------------------- a full board, and a week of days
  run(DB, `insert into public.day_times (city, day, player_hash, score, ms) select 'Berlin', ${q(today)}, encode(sha256(convert_to('fill' || i, 'utf8')), 'hex'), 100, 600000 from generate_series(1, 1995) as i;`);
  a = json(send('Berlin', today, 'f'.repeat(40), 1500, 150000, course));
  assert.deepEqual([a.taken, a.why, a.runs], [false, 'full', 2000]);
  // one who is on it can still better their run
  a = json(send('Berlin', today, P[0], 1800, 150000, course));
  assert.deepEqual([a.taken, a.mine, a.rank], [true, [1800, 150000], 1]);
  run(DB, `insert into public.day_runs (city, day, course, metres) values ('Paris', ${q(today)}::date - 8, ${q(JSON.stringify(course))}, 1), ('London', ${q(today)}::date - 7, ${q(JSON.stringify(course))}, 1);
insert into public.day_times (city, day, player_hash, score, ms) values ('Paris', ${q(today)}::date - 8, repeat('0', 64), 1, 1);`);
  const hamburg = packCourse({ start: at(53.5503, 9.992), legs: [{ from: at(53.551, 9.995), to: at(53.553, 10.0) }, { from: at(53.554, 10.002), to: at(53.555, 10.006) }, { from: at(53.553, 10.008), to: at(53.551, 10.01) }] });
  a = json(send('Hamburg', today, P[0], 1500, 150000, hamburg));
  assert.deepEqual([a.taken, a.set], [true, true]);
  assert.equal(run(DB, `select string_agg(city, ',' order by city) from public.day_runs;`), 'Berlin,Hamburg,London', 'a run older than a week is gone when a day is set');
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
