import { describe, expect, it } from 'vitest';
import { InstancedMesh, Matrix4, Mesh, Vector3 } from 'three';
import { Crowd, FIGURE_SCALE, PART_NAMES, figureGroup, lookOf, officerLook, partsOf, poseFigure, randomLook, stepAlong, type Look } from '../src/game/figures';

/** a random number generator that gives the same numbers each time */
function dice(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const plain: Look = { shirt: '#ffd400', trousers: '#2b3a55', skin: '#e6bd98', hair: '#4a3020' };
const count = (list: string[], name: string) => list.filter((n) => n === name).length;
const shown = (m: InstancedMesh, i: number) => {
  const at = new Matrix4();
  m.getMatrixAt(i, at);
  return new Vector3().setFromMatrixScale(at).x > 0;
};

describe('the crowd', () => {
  it('hands out slots, takes them back and draws only as many as are used', () => {
    const crowd = new Crowd(3);
    const meshes = crowd.group.children as InstancedMesh[];
    const a = crowd.add(randomLook());
    const b = crowd.add(randomLook());
    const c = crowd.add(randomLook());
    expect([a, b, c]).toEqual([0, 1, 2]);
    expect(crowd.add(randomLook())).toBe(-1);
    crowd.remove(c);
    expect(meshes.every((m) => m.count === 2)).toBe(true);
    crowd.remove(a);
    expect(meshes.every((m) => m.count === 2)).toBe(true);
    expect(crowd.add(randomLook())).toBe(0);
    crowd.clear();
    expect(meshes.every((m) => m.count === 0)).toBe(true);
  });

  it('puts a person where they stand, the head well above the ground', () => {
    const crowd = new Crowd(1);
    const i = crowd.add(plain);
    crowd.place(i, 10, 2, -5, 0, { phase: 0, swing: 0 }, false);
    const head = crowd.group.children.find((m) => m.name === 'head') as InstancedMesh;
    const m = new Matrix4();
    head.getMatrixAt(i, m);
    const at = new Vector3().setFromMatrixPosition(m);
    expect(at.x).toBeCloseTo(10, 0);
    expect(at.z).toBeCloseTo(-5);
    expect(at.y).toBeGreaterThan(2 + FIGURE_SCALE);
  });

  it('draws of each person only what they have on', () => {
    const crowd = new Crowd(2);
    const meshes = crowd.group.children as InstancedMesh[];
    const wrapped: Look = { ...plain, cut: 'long', hat: { kind: 'beanie', colour: '#c0392b' }, scarf: '#e8c547', carry: { kind: 'bag', colour: '#f2f2f2' } };
    const a = crowd.add(wrapped);
    const b = crowd.add(plain);
    crowd.place(a, 0, 0, 0, 0, { phase: 0, swing: 0 }, false);
    crowd.place(b, 5, 0, 0, 0, { phase: 0, swing: 0 }, false);
    const on = (i: number) => meshes.filter((m) => shown(m, i)).map((m) => m.name);
    expect(on(a).sort()).toEqual(partsOf(wrapped).sort());
    expect(on(b).sort()).toEqual(partsOf(plain).sort());
    expect(on(b)).not.toContain('beanie');
    // the next one in that slot wears none of it
    crowd.remove(a);
    expect(on(a)).toEqual([]);
    const c = crowd.add(plain);
    crowd.place(c, 0, 0, 0, 0, { phase: 0, swing: 0 }, false);
    expect(c).toBe(a);
    expect(on(c).sort()).toEqual(partsOf(plain).sort());
  });

  it('draws a tall, broad person taller and broader', () => {
    const crowd = new Crowd(2);
    const head = crowd.group.children.find((m) => m.name === 'head') as InstancedMesh;
    const a = crowd.add({ ...plain, tall: 1.07, broad: 1.1 });
    const b = crowd.add({ ...plain, tall: 0.93, broad: 0.9 });
    const size = (i: number) => {
      crowd.place(i, 0, 0, 0, 0, { phase: 0, swing: 0 }, false);
      const m = new Matrix4();
      head.getMatrixAt(i, m);
      return [new Vector3().setFromMatrixPosition(m).y, new Vector3().setFromMatrixScale(m).z];
    };
    expect(size(a)[0]).toBeGreaterThan(size(b)[0] + 0.3);
    expect(size(a)[1]).toBeGreaterThan(size(b)[1] + 0.3);
  });

  it('has every part ready to be drawn in a colour of its own', () => {
    const crowd = new Crowd(1);
    const meshes = crowd.group.children as InstancedMesh[];
    expect(meshes.map((m) => m.name)).toEqual([...PART_NAMES]);
    for (const m of meshes) {
      for (const need of ['position', 'normal', 'color']) expect(m.geometry.getAttribute(need), `${m.name}: ${need}`).toBeDefined();
      expect(m.geometry.getAttribute('color').count).toBe(m.geometry.getAttribute('position').count);
    }
  });
});

describe('what people look like', () => {
  it('is a whole person whatever the look: two legs, two arms, two hands, a body and a head', () => {
    const rnd = dice(7);
    const looks = [plain, officerLook(), ...Array.from({ length: 12 }, (_, i) => lookOf(i * 977)), ...Array.from({ length: 200 }, (_, i) => randomLook(undefined, i % 2 === 0, rnd))];
    for (const l of looks) {
      const parts = partsOf(l);
      expect([count(parts, 'leg'), count(parts, 'arm'), count(parts, 'hand'), count(parts, 'torso'), count(parts, 'head')]).toEqual([2, 2, 2, 1, 1]);
      // one thing on the head at most, besides long hair down the back
      expect(count(parts, 'beanie') + count(parts, 'cap') + count(parts, 'short') + count(parts, 'bun')).toBeLessThanOrEqual(1);
      expect(count(parts, 'rucksack') + count(parts, 'bag')).toBeLessThanOrEqual(1);
      expect(l.tall ?? 1).toBeGreaterThan(0.9);
      expect(l.tall ?? 1).toBeLessThan(1.1);
    }
  });

  it('wraps people up while snow lies, and not otherwise', () => {
    const summer = Array.from({ length: 400 }, ((rnd) => () => randomLook(undefined, false, rnd))(dice(1)));
    const winter = Array.from({ length: 400 }, ((rnd) => () => randomLook(undefined, true, rnd))(dice(1)));
    const woolly = (l: Look) => l.hat?.kind === 'beanie' || l.scarf !== undefined;
    expect(summer.filter(woolly).length).toBe(0);
    expect(winter.filter(woolly).length).toBeGreaterThan(240);
    expect(winter.filter((l) => l.hat?.kind === 'cap').length).toBe(0);
    // and they do not all look alike
    expect(new Set(winter.map((l) => partsOf(l).join())).size).toBeGreaterThan(12);
    expect(new Set(summer.map((l) => partsOf(l).join())).size).toBeGreaterThan(8);
  });

  it('keeps the shirt asked for', () => {
    expect(randomLook('#123456', true).shirt).toBe('#123456');
  });

  it('gives an officer a cap', () => {
    for (let i = 0; i < 20; i++) expect(partsOf(officerLook())).toContain('cap');
  });
});

describe('a figure of its own', () => {
  it('is made of what its look has on, and of nothing else', () => {
    const wrapped: Look = { ...plain, cut: 'bun', scarf: '#e8c547', carry: { kind: 'rucksack', colour: '#3a3f47' } };
    for (const l of [plain, wrapped, officerLook()]) {
      const body = figureGroup(l).getObjectByName('figure')!;
      expect(body.children.map((m) => PART_NAMES[m.userData.part as number]).sort()).toEqual(partsOf(l).sort());
    }
  });

  it('swings its arms and legs with the step, each arm with the other side’s leg', () => {
    const g = figureGroup(plain);
    const body = g.getObjectByName('figure')!;
    const feet = () => (body.children as Mesh[]).filter((m) => PART_NAMES[m.userData.part as number] === 'leg').map((m) => new Vector3(0, -0.8, 0).applyMatrix4(m.matrix).x);
    const hands = () => (body.children as Mesh[]).filter((m) => PART_NAMES[m.userData.part as number] === 'hand').map((m) => new Vector3(0, -0.55, 0).applyMatrix4(m.matrix).x);
    poseFigure(g, { phase: Math.PI / 2, swing: 0.6 });
    const [rightFoot, leftFoot] = feet();
    const [rightHand, leftHand] = hands();
    expect(rightFoot).toBeGreaterThan(0.3);
    expect(leftFoot).toBeLessThan(-0.3);
    expect(rightHand).toBeLessThan(-0.1);
    expect(leftHand).toBeGreaterThan(0.1);
    poseFigure(g, { phase: 0, swing: 0 });
    expect(Math.abs(feet()[0])).toBeLessThan(0.01);
  });
});

describe('the step', () => {
  it('swings the limbs while walking and brings them to rest standing', () => {
    const pose = { phase: 0, swing: 0 };
    for (let i = 0; i < 30; i++) stepAlong(pose, 0.05, 1.5);
    expect(pose.swing).toBeGreaterThan(0.3);
    expect(pose.phase).toBeGreaterThan(0);
    for (let i = 0; i < 60; i++) stepAlong(pose, 0, 0);
    expect(pose.swing).toBeLessThan(0.01);
  });
});
