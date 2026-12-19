import { afterEach, describe, expect, it, vi } from 'vitest';
import { makeProjector } from '../src/geo/projection';
import { constructRoofs, type RoofJob } from '../src/game/roofJob';
import { RoofQueue } from '../src/game/roofQueue';
import { roofSamples, roofShapes } from '../src/game/roofShapes';
import { BOX_LIMIT, roofEquipment, roofRegion } from '../src/game/roofEquipment';
import { distantTrees } from '../src/game/treeImpostor';
import { VisualQuality } from '../src/game/visualQuality';
import { buildBuildings, type BuildingSpec } from '../src/scene/buildingsMesh';

const centre = { lat: 52.434, lon: 13.259 }, proj = makeProjector(centre);
const house = (x = 0): BuildingSpec => ({
  id: String(x), poly: { outer: [[x-7,-5], [x+7,-5], [x+7,5], [x-7,5]], holes: [] },
  estimated: false, height: 10, minHeight: 0, floors: true,
});
const input = { proj, mapped: {
  within: () => [{ ...centre, shape: 'hipped' as const }], square: () => null,
} };
function prepare(): RoofJob {
  const pieces = [house()];
  return { centre, pieces, samples: roofSamples(pieces, input), outlines: [pieces[0].poly],
    elevations: new Float32Array([10]), tops: new Float32Array([10]), min: 4, sights: [] };
}

describe('background roofs', () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });
  it('resolves map lookups and transfers the same vertices as the original builder', () => {
    const job = prepare();
    const result = constructRoofs(structuredClone(job))!;
    roofShapes(job.pieces, input);
    const original = buildBuildings(job.pieces, () => 10, 4, 1, job.tops);
    expect(result.frames[0].shape).toBe('hipped');
    expect(result.buffers!.pos).toEqual(original.geometry.attributes.position.array);
    expect(result.buffers!.index).toEqual(original.geometry.index!.array);
    expect(result.buffers!.nrm).toEqual(original.geometry.attributes.normal.array);
  });
  it('rejects a stale reply, limits in-flight jobs to one and stops on disposal', () => {
    const post = vi.fn(), stop = vi.fn();
    let reply: (data: unknown) => void;
    vi.stubGlobal('Worker', class {
      onmessage!: (e: unknown) => void;
      postMessage = post;
      terminate = stop;
      constructor() { reply = data => this.onmessage({ data }); }
    });
    const q = new RoofQueue<string>(true);
    expect(q.get('left', prepare)).toBeUndefined();
    expect(q.get('right', prepare)).toBeUndefined();
    expect(post).toHaveBeenCalledTimes(1);
    reply!(null);
    expect(q.get('right', prepare)).toBeUndefined();
    expect(post).toHaveBeenCalledTimes(2);
    reply!(constructRoofs(prepare()));
    expect(q.get('right', prepare)?.indices).toEqual([0]);
    expect(q.completed).toBe(1);
    q.dispose();
    expect(stop).toHaveBeenCalledOnce();
  });
  it('falls back when worker construction is blocked or a reply never arrives', () => {
    vi.stubGlobal('Worker', class { constructor() { throw new Error('blocked'); } });
    expect(new RoofQueue(true).get(1, prepare)?.indices).toEqual([0]);
    vi.stubGlobal('Worker', class { postMessage() {} terminate() {} });
    const clock = vi.spyOn(performance, 'now').mockReturnValue(0);
    const q = new RoofQueue(true);
    expect(q.get(1, prepare)).toBeUndefined();
    clock.mockReturnValue(3100);
    expect(q.get(1, prepare)?.indices).toEqual([0]);
    expect(q.completed).toBe(0);
  });
});

describe('regional detail', () => {
  it('keeps roof boxes stable, bounded and away from sights and raised parts', () => {
    const houses = Array.from({length: 36}, (_,i) => house(i*20));
    const elevations = new Float32Array(36).fill(6), tops = new Float32Array(36).fill(10);
    for (const [lat,lon,name] of [[48.85,2.32,'paris'], [52,13,'central'], [35.65,139.65,'tokyo'],
      [-23,-46,'brazil'], [40.7,-74,'nyc'], [38,22,'med']] as const) {
      expect(roofRegion(lat,lon)).toBe(name);
      const p = makeProjector({lat,lon});
      const boxes = roofEquipment(houses,p,[],elevations,tops,1);
      expect(boxes.length).toBeGreaterThan(0);
      expect(boxes.length).toBeLessThanOrEqual(BOX_LIMIT);
      expect(roofEquipment(houses,p,[],elevations,tops,1)).toEqual(boxes);
      const sights = houses.map((_,i) => ({x:i*20,y:0}));
      expect(roofEquipment(houses,p,sights,elevations,tops,1)).toEqual([]);
    }
    expect(roofRegion(0,0)).toBeUndefined();
    expect(roofEquipment(houses.map(s => ({...s,minHeight:2})),proj,[],elevations,tops,1)).toEqual([]);
  });
  it('ignores a hitch, reacts to sustained slow frames and restores detail slowly', () => {
    const q = new VisualQuality();
    const step = (n: number, fps: number) => { for (let i=0; i<n; i++) q.sample(1/fps); };
    step(36, 24);
    q.sample(1);
    step(40, 24);
    expect(q.level).toBe(0);
    step(35, 24);
    expect(q.level).toBe(1);
    step(80, 24);
    expect(q.level).toBe(2);
    step(540, 60);
    expect(q.level).toBe(2);
    step(400, 60);
    expect(q.level).toBe(1);
    step(800, 60);
    expect(q.level).toBe(0);
    expect(distantTrees(false,270,18,false,true)).toBe(true);
    expect(distantTrees(false,270,18,true,true)).toBe(false);
    expect(distantTrees(false,90,8,false,true)).toBe(false);
  });
});
