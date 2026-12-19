import { describe, expect, it } from 'vitest';
import { Box3, BufferAttribute, BufferGeometry, DirectionalLight, MeshBasicMaterial, OrthographicCamera, Vector3 } from 'three';
import { BuildingBatch, joinRoofs } from '../src/game/buildingBatch';
import { surfaceGrain } from '../src/game/surfaceGrain';

describe('compact preview geometry', () => {
  it('keeps offscreen shadow casters, shares the overlap and skips replaced houses', () => {
    const src = new BufferGeometry();
    src.setIndex([0,2,1, 3,4,5, 6,8,7, 9,10,11]);
    src.setAttribute('position',new BufferAttribute(new Float32Array(36),3));
    const camera = new OrthographicCamera(-5,5,5,-5,1,40);
    camera.position.set(3,0,20);
    const sun = new DirectionalLight();
    sun.position.set(-3,0,20);
    sun.target.position.set(-3,0,0);
    const cells = [5,-5,0,12].map((x,i) => ({
      ids: [i], mask: -1, dirty: true, box: new Box3(new Vector3(x-1,-1,-1),new Vector3(x+1,1,1)),
    }));
    const ranges = new Uint32Array([0,3,6,9,12]);
    const hidden = new Uint8Array(4);
    const batch = new BuildingBatch(src,new MeshBasicMaterial());
    const prepare = () => batch.prepare(camera,sun,cells,ranges,hidden);
    prepare();
    const g = batch.mesh.geometry;
    const pass = (shadow: boolean) => {
      const callback = shadow ? batch.mesh.onBeforeShadow : batch.mesh.onBeforeRender;
      Reflect.apply(callback,batch.mesh,[]);
      return Array.from(g.index!.array.slice(g.drawRange.start, g.drawRange.start + g.drawRange.count));
    };
    expect(cells.map(c=>c.mask)).toEqual([2,1,3,0]);
    expect(g.attributes.position).toBe(src.attributes.position);
    expect(pass(true)).toEqual([3,4,5, 6,8,7]);
    expect(pass(false)).toEqual([6,8,7, 0,2,1]);
    const version = g.index!.version;
    prepare();
    expect(g.index!.version).toBe(version);
    hidden[2] = 1;
    cells[2].dirty = true;
    prepare();
    expect(pass(true)).toEqual([3,4,5]);
    expect(pass(false)).toEqual([0,2,1]);
    camera.position.x = 100;
    prepare();
    expect(pass(true)).toEqual([3,4,5]);
    expect(pass(false)).toEqual([]);
    hidden[1] = 1;
    cells[1].dirty = true;
    prepare();
    expect(batch.mesh.visible).toBe(false);
    batch.dispose();
    expect(src.attributes.position.count).toBe(12);
  });

  it('combines local indices without duplicating editable vertex buffers', () => {
    const parts = [1,2].map(n => {
      const g = new BufferGeometry();
      g.setIndex([0,2,1]);
      g.setAttribute('position',new BufferAttribute(new Float32Array(9).fill(n),3));
      g.setAttribute('aWinA',new BufferAttribute(new Int16Array(12).fill(-41),4));
      return g;
    });
    const joined = joinRoofs(parts);
    expect(Array.from(joined.index!.array)).toEqual([0,2,1,3,5,4]);
    expect(joined.attributes.aWinA.array).toBeInstanceOf(Int16Array);
    expect(joined.attributes.aWinA.getX(4)).toBe(-41);
    parts[1].attributes.position.setX(1,9);
    expect(joined.attributes.position.getX(4)).toBe(9);
    expect(Array.from(parts[1].index!.array)).toEqual([0,2,1]);
    const next = joinRoofs(parts.slice().reverse());
    expect(next.attributes.position.getX(1)).toBe(9);
  });

  it('shares one mipmapped monochrome tile between squares', () => {
    const grain = surfaceGrain();
    expect(surfaceGrain()).toBe(grain);
    expect(grain.image.data?.byteLength).toBe(128*128);
    expect(grain.generateMipmaps).toBe(true);
    const mean = Array.from(grain.image.data as Uint8Array).reduce((a,b)=>a+b)/16384;
    expect(Math.abs(mean-127.5)).toBeLessThan(12);
  });
});
