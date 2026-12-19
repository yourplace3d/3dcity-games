import { describe, expect, it } from 'vitest';
import { BufferAttribute, BufferGeometry, Group, InstancedMesh, Mesh } from 'three';
import { areaCentre } from '../src/game/world';
import { makeProjector } from '../src/geo/projection';
import { pair, graphicsFlags, comparisons } from '../src/benchmark/comparison';
import { driveMs, drivePath, frameStats, geometryBytes, routes } from '../src/benchmark/metrics';

describe('same drive comparison', () => {
  it('keeps the previous comparison and separates batching from appearance', () => {
    expect(pair('?lab=42')).toBe(0);
    expect(pair('?lab=1&try=nosnow')).toBe(1);
    expect(pair('?lab=2')).toBe(2);
    expect(pair('?lab=3')).toBe(3);
    expect(comparisons.map(c=>c.modes.map(m=>graphicsFlags(m)))).toEqual([
      ['classic,nosnow','nosnow'], ['nosnow','batchtrial,nosnow'], ['batchtrial,nosnow','citytrial,nosnow'],
      ['citytrial,nosnow','rooftrial,nosnow'],
    ]);
  });

  for (const route of routes) it('keeps the replay in the prepared square in '+route.place, () => {
    const path = drivePath(route.points);
    const p = makeProjector(route.centre);
    for (let ms = 0; ms <= driveMs; ms += 200) {
      const {x,y,th} = path(ms);
      expect(Number.isFinite(th)).toBe(true);
      expect(areaCentre(p.toLngLat(x,y))).toEqual(route.centre);
    }
    expect(path(driveMs+500)).toEqual(path(driveMs));
    expect(path(0)).not.toEqual(path(driveMs));
  });

  it('moves by elapsed time regardless of frame count', () => {
    const path = drivePath([[0,0],[180,0],[180,180]]);
    expect(path(12000)).toMatchObject({x:180,y:0});
    expect(path(16000)).toEqual({x:180,y:60,th:Math.PI/2});
    for (let t=0;t<16000;t+=17) path(t);
    expect(path(16000)).toEqual({x:180,y:60,th:Math.PI/2});
    expect(() => drivePath([[0,0],[1,1]])).toThrow();
  });

  it('counts completed intervals over wall time, including slow frames', () => {
    const stats = frameStats([...Array(18).fill(10), 50, 770]);
    expect(stats).toEqual({frames:20,ms:1000,fps:20,p95:50,worst:770,stalls:1});
    expect(() => frameStats([])).toThrow();
    expect(() => frameStats([0,5])).toThrow();
  });

  it('counts one backing store across views, meshes, hidden LODs and instances', () => {
    const root = new Group();
    const data = new Float32Array(18);
    const g = new BufferGeometry();
    g.setAttribute('position',new BufferAttribute(data.subarray(0,9),3));
    g.setAttribute('normal',new BufferAttribute(data.subarray(9),3));
    g.setIndex([0,1,2]);
    const instanced = new InstancedMesh(g,undefined,2);
    instanced.visible = false;
    root.add(new Mesh(g),new Mesh(g),instanced);
    expect(geometryBytes(root)).toBe(data.byteLength+6+2*16*4);
    root.remove(instanced);
    expect(geometryBytes(root)).toBe(data.byteLength+6);
  });
});
