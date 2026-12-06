import { describe, expect, it } from 'vitest';
import { InstancedMesh, Matrix4, Vector3 } from 'three';
import { Crowd, FIGURE_SCALE, randomLook, stepAlong } from '../src/game/figures';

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
    const i = crowd.add(randomLook());
    crowd.place(i, 10, 2, -5, 0, { phase: 0, swing: 0 }, false);
    const head = crowd.group.children[5] as InstancedMesh;
    const m = new Matrix4();
    head.getMatrixAt(i, m);
    const at = new Vector3().setFromMatrixPosition(m);
    expect(at.x).toBeCloseTo(10);
    expect(at.z).toBeCloseTo(-5);
    expect(at.y).toBeGreaterThan(2 + FIGURE_SCALE);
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
