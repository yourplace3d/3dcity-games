import { describe, expect, it } from 'vitest';
import { BufferAttribute, BufferGeometry, Group, InstancedMesh, Mesh } from 'three';
import { areaCentre } from '../src/game/world';
import { makeProjector } from '../src/geo/projection';
import { driveMs, drivePath, frameStats, geometryBytes, routes } from '../src/benchmark/metrics';

describe('same drive comparison', () => {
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

import { fixture, fleetCamera } from '../src/benchmark/fleet';
import { trialFlags } from '../src/benchmark/metrics';

it('keeps both vehicle passes on the current city renderer and keeps moving past the bus', () => {
  for (const trial of ['coach','fleet'] as const) {
    expect(trialFlags(trial,'Original')).toBe('standard,nosnow');
    expect(trialFlags(trial,'Optimized')).toBe(trial+',nosnow');
    for (const route of routes) {
      const path = drivePath(route.points);
      for (let t = 4000; t < 12000; t += 100) {
        const a = path(t), b = path(t + 100);
        expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(1.3);
      }
    }
  }
  expect(fleetCamera(8).h).toBeLessThan(14);
  expect(fleetCamera(24)).toEqual(fleetCamera(0));
  expect(fleetCamera(8).h).toBeLessThan(fleetCamera(9).h);
});

it('repeats the local traffic fixture and preserves each taxi and boarding side', () => {
  for (const route of routes) {
    const items = () => fixture(route).map(({metres,car}) => [metres,car.kind,car.look,car.colour]);
    const a = items();
    expect(items()).toEqual(a);
    expect(a.filter(row => row[1] === 'bus').map(row => row[0])).toEqual([120,260]);
    expect(a[6].slice(2)).toEqual(route.parkingSide < 0 ? ['taxi','#efe3b8'] : ['taxi2','#2f4f3a']);
  }
});
