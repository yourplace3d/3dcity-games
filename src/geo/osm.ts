/**
 * The shapes of map features in the local metre frame, as the game uses them. They are filled from
 * OpenFreeMap's vector tiles (`tiles.ts`), never from Overpass: the game sends no Overpass queries,
 * so the volunteer-run Overpass servers carry no load from players (`tests/noOverpass.test.ts`).
 *
 * Data © OpenStreetMap contributors, ODbL.
 */

import type { Polygon, Pt } from './polygon';
import type { LngLat } from './projection';

// ---------------------------------------------------------------- features

export interface BuildingFeature {
  id: string;
  poly: Polygon;
  tags: Record<string, string>;
  isPart: boolean;
}

export type AreaKind = 'water' | 'green' | 'forest' | 'farmland' | 'sand' | 'plaza';

export interface AreaFeature {
  kind: AreaKind;
  polys: Polygon[];
  /** from the map tiles: the map's own word for it (water: pond, lake, river, swimming_pool, ocean; land: pitch, stadium, playground, cemetery; land cover: park, garden, grass, meadow) */
  cls?: string;
}

export type LineKind =
  | 'motorway'
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'minor'
  | 'service'
  | 'path'
  | 'rail'
  | 'river'
  | 'canal'
  | 'stream';

export interface LineFeature {
  kind: LineKind;
  pts: Pt[];
  widthM: number;
  bridge: boolean;
  /** a stairway: a footpath no car is meant to take */
  steps?: boolean;
  /**
   * The map calls it a tunnel but it stays at ground level: most often a way through a building
   * (tunnel=building_passage), kept only where it does run under buildings (`passages.ts`).
   */
  passage?: boolean;
  /**
   * A tunnel for cars, below the ground: under a hill, a river or a square. Kept apart from the other
   * lines as soon as the tiles are read (`World.load`), so that nothing drawn on the ground sees it; only
   * the road network has it, to drive through (`tunnels.ts`).
   */
  tunnel?: boolean;
  /** a one-way street: traffic goes only with the points (1) or only against them (-1) */
  oneway?: 1 | -1;
  /** a track the map says is run along one way (`railway:preferred_direction`): with the points (1) or against them (-1) */
  railDir?: 1 | -1;
  /** a funicular's track: one car on it, up and down the hill (`RoadLine.funicular`) */
  funicular?: boolean;
}

export interface FeatureSet {
  areas: AreaFeature[];
  lines: LineFeature[];
  /** natural=coastline ways (land on the left, sea on the right) */
  coastlines: Pt[][];
  /** sea areas as polygons, when the source has them (vector tiles) */
  sea?: Polygon[];
}

// ---------------------------------------------------------------- nearby settlements

export type SettlementKind = 'city' | 'town' | 'village' | 'hamlet' | 'suburb';

export interface Settlement {
  name: string;
  kind: SettlementKind;
  center: LngLat;
  /** from the model centre */
  distanceM: number;
  /** compass bearing from the model centre, degrees clockwise from north */
  bearingDeg: number;
}
