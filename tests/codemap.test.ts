import { afterAll, beforeAll, expect, it } from 'vitest';
import { query, type Graph, type Options } from '../tools/codemap/query.mjs';
// The game has no Node typings. Keep the fixture and CLI harness here.
// @ts-ignore Node built-in
import { cpSync, mkdtempSync, rmSync, utimesSync } from 'node:fs';
// @ts-ignore Node built-in
import { spawnSync } from 'node:child_process';
// @ts-ignore Node built-in
import { tmpdir } from 'node:os';
// @ts-ignore Node built-in
import { resolve } from 'node:path';
// @ts-ignore Compiler adapter, outside the game's TypeScript project
import { load } from '../tools/codemap/build.mjs';

let graph: Graph;
const root = mkdtempSync(resolve(tmpdir(), 'codemap-'));
beforeAll(() => {
  cpSync('tools/codemap/fixture', root, { recursive: true, filter: (p: string) => !p.endsWith('node_modules') });
  graph = load(root);
}, 120000);
afterAll(() => rmSync(root, { recursive: true, force: true }));

function lines(command: string, target = '', options?: Options) {
  return query(graph, command, target, options).rows.map(r => r.text);
}

const blind = 'browser checks (window.game) and dynamic keys outside the type checker';
const warning = 'not seen: src/counter.ts:12 this[name], ' + blind;
const run = 'npx vitest run tests/trip.test.ts';
const path = 'tests/trip.test.ts → trip → Counter.run';
const writes = [6, 7, 8, 9].map(n => 'src/counter.ts:' + n + '  write  Counter.run');
const read = 'src/counter.ts:11  read  Counter.read';
const callers = ['called by (1)', '  trip  src/trip.ts:4', '    tests/trip.test.ts  tests/trip.test.ts:2'];

it('finds a qualified ending, first doc sentence and substring matches', () => {
  const left = 'src/left.ts:same  function  src/left.ts:2-2  export function same() { return 1; }  Returns one.';
  const right = 'src/right.ts:same  function  src/right.ts:1-1  export function same() { return 2; }';
  expect(lines('find', 'left.ts:same')).toEqual([left]);
  expect(lines('find', 'sam', { like: true })).toEqual([left, right]);
  const result = spawnSync('node', [resolve('tools/codemap.mjs'), 'find', 'same', '--json'],
    { cwd: root, encoding: 'utf8' });
  expect(result.status).toBe(2);
  expect(JSON.parse(result.stdout)).toEqual(query(graph, 'find', 'same'));
}, 120000);

it('outlines the class in source order and filters members', () => {
  const outline = [
    'Counter  class  src/counter.ts:3-13  Counts trips.',
    '  Counter.total  field  src/counter.ts:4-4',
    '  Counter.run  method  src/counter.ts:5-10',
    '  Counter.read  method  src/counter.ts:11-11',
    '  Counter.dynamic  method  src/counter.ts:12-12',
  ];
  expect(lines('outline', 'src/counter.ts')).toEqual(outline);
  expect(lines('outline', 'src/counter.ts', { match: 'dynamic' })).toEqual(outline.slice(-1));
});

it('classifies construction, types, heritage, imports, re-exports and mapped text keys', () => {
  expect(lines('refs', 'Counter')).toEqual(['src/trip.ts:3  type  trip', 'src/trip.ts:7  call  car', 'not seen: ' + blind]);
  expect(lines('refs', 'Runner')).toEqual(['src/base.ts:3  extends  Fast', 'src/counter.ts:3  implements  Counter', 'not seen: ' + blind]);
  expect(lines('refs', 'Base')).toEqual(['src/counter.ts:3  extends  Counter', 'not seen: ' + blind]);
  expect(lines('refs', 'src/index.ts')).toEqual(['src/trip.ts:1  import  src/trip.ts  first as start', 'not seen: ' + blind]);
  expect(lines('refs', 'Texts.greeting')).toEqual(['src/lang/en.ts:3  read  greet', 'not seen: ' + blind]);
});

it('reports assignment, increment, decrement, compound assignment, read and unresolved key', () => {
  expect(lines('refs', 'Counter.total')).toEqual([...writes, read, warning]);
  expect(lines('state', 'Counter.total')).toEqual(['writes (4)', ...writes, 'reads (1)', read, warning]);
});

it('follows calls through a callback, alias and re-export', () => {
  expect(lines('callers', 'Counter.run')).toEqual([...callers.slice(0, 2), warning]);
  expect(lines('callers', 'Counter.run', { depth: 2 })).toEqual([...callers, warning]);
  expect(lines('callees', 'trip')).toEqual(['calls (2)', '  Counter.run  src/trip.ts:4',
    '  src/left.ts:same  src/trip.ts:5', 'not seen: ' + blind]);
});

it('finds tests via calls and imports and combines them with callers', () => {
  expect(lines('tests', 'Counter.run')).toEqual([path, run, warning]);
  expect(lines('tests', 'car')).toEqual(['tests/trip.test.ts → car', run, 'not seen: ' + blind]);
  expect(lines('impact', 'Counter.run')).toEqual([...callers, path, run, warning]);
  const diff = '+++ b/src/counter.ts\n@@ -7 +7 @@\n@@ -9 +9 @@';
  expect(lines('changed', '', { diff })).toEqual(['Counter.run  method  src/counter.ts:5-10  run() {',
    ...callers, path, run, warning]);
});

it('prints a repeated caller once, marked, and follows imports to a file', () => {
  const twice = { ...graph, edges: [...graph.edges,
    { from: 'trip', to: 'Counter.run', kind: 'call' as const, line: 5 }] };
  expect(query(twice, 'callers', 'Counter.run').rows.map(r => r.text)).toEqual([
    'called by (1)', '  trip  src/trip.ts:4 (seen)', warning]);
  expect(lines('tests', 'src/trip.ts')).toEqual(['tests/trip.test.ts → src/trip.ts', run, 'not seen: ' + blind]);
});

it('links a renamed export destructured from an awaited dynamic import', () => {
  expect(lines('tests', 'right.ts:same')).toEqual([
    'tests/trip.test.ts → src/right.ts:same', run, 'not seen: ' + blind]);
  expect(lines('refs', 'right.ts:same')).toEqual([
    'tests/trip.test.ts:6  call  tests/trip.test.ts', 'not seen: ' + blind]);
  expect(lines('refs', 'src/right.ts')).toEqual([
    'tests/trip.test.ts:5  import  tests/trip.test.ts  same as second', 'not seen: ' + blind]);
});

it('counts files, declarations and edges', () => {
  expect(lines('stats')).toEqual(['files 9',
    'nodes 26  file 9, interface 2, method 4, class 2, field 1, function 3, const 3, text 1, type 1',
    'edges 26  extends 2, import 7, implements 1, write 4, read 4, type 3, call 5',
    'build ' + graph.buildMs + ' ms  cache miss']);
});

it('reserves space for truncation and the warning unless --all is passed', () => {
  const many = { ...graph, edges: Array.from({ length: 60 }, (_, line) =>
    ({ from: 'Counter.read', to: 'Counter.total', kind: 'read' as const, line })) };
  const full = query(many, 'refs', 'Counter.total', { all: true }).rows;
  expect(full).toHaveLength(61);
  expect(query(many, 'refs', 'Counter.total').rows.map(r => r.text)).toEqual([
    ...full.slice(0, 38).map(r => r.text), '… 22 more (--all)', warning]);
});

it('reuses the cache until an input is touched', () => {
  expect(load(root)).toEqual({ ...graph, hit: true });
  utimesSync(resolve(root, 'src/base.ts'), 100, 100);
  const next = load(root);
  expect(next).toEqual({ ...graph, buildMs: next.buildMs, hit: false });
}, 120000);

it('warns about calls through a double assertion without inventing direct callers', () => {
  const dir = mkdtempSync(resolve(tmpdir(), 'codemap-cast-'));
  try {
    cpSync(root, dir, { recursive: true, filter: (p: string) => !p.endsWith('node_modules') });
    cpSync(resolve(dir, 'cast.ts'), resolve(dir, 'tests/cast.test.ts'));
    const sample = load(dir);
    expect(query(sample, 'callers', 'Counter.run').rows.map(r => r.text)).toEqual([
      ...callers.slice(0, 2), 'not seen: src/counter.ts:12 this[name], tests/cast.test.ts:4 possible call via cast to View.run, ' + blind]);
    expect(query(sample, 'refs', 'View.run').rows.map(r => r.text)).toEqual([
      'tests/cast.test.ts:4  call  tests/cast.test.ts', 'not seen: ' + blind]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}, 120000);

it('indexes the checkout with no dangling edges', () => {
  const real: Graph = load();
  expect(query(real, 'find', 'Game').rows.map(r => r.node?.file)).toEqual(['src/game/game.ts']);
  const ids = new Set(real.nodes.map(n => n.id));
  expect(real.edges.filter(e => !ids.has(e.from) || !ids.has(e.to))).toEqual([]);
}, 180000);
