import { makeProjector, type LngLat } from '../geo/projection';
import type { Polygon } from '../geo/polygon';
import { buildBuildingBuffers, type BuildingSpec } from '../scene/buildingsMesh';
import { roofEquipment } from './roofEquipment';
import { roofShapes, type RoofShapesInput } from './roofShapes';

export interface RoofJob {
  centre: LngLat;
  equipment?: boolean;
  europe?: boolean;
  oldTown?: boolean;
  courts?: boolean;
  pieces: BuildingSpec[];
  samples: RoofShapesInput['samples'];
  outlines?: Polygon[];
  sights: RoofShapesInput['sights'];
  elevations: Float32Array;
  tops: Float32Array;
  min: number;
}

/** One job contains every cut piece of each included house. Structured cloning
 * preserves shared outlines inside the request. Return local indices rather than
 * cloned polygons so paint, homes and picking keep their original identities. */
export function constructRoofs(job: RoofJob) {
  const { centre, pieces, samples, outlines, sights, elevations, tops, min } = job;
  const proj = makeProjector(centre);
  roofShapes(pieces, { courts: job.courts, oldTown: job.oldTown, proj, samples, outlines, sights });
  const boxes = job.equipment ? roofEquipment(pieces, proj, sights, elevations, tops, min, job.europe) : [];
  const indices: number[] = [];
  pieces.forEach((s, i) => { if (s.roof) indices.push(i); });
  if (!indices.length && !boxes.length) return null;
  let k = 0;
  const selected = indices.map(i => pieces[i]);
  const buffers = indices.length ? buildBuildingBuffers(selected, () => elevations[indices[k++]], min, 1,
    Float32Array.from(indices, i => tops[i])) : null;
  return { indices, boxes, frames: selected.map(s => s.roof!), buffers };
}

export type RoofResult = ReturnType<typeof constructRoofs>;
