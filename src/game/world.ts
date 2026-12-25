/**
 * One square of the city, loaded and ready to play in: the 3D model, the road network, the
 * walls and the water. Squares sit on a fixed grid; the next one loads as you near the edge.
 */

import { roofFamily } from './europeRoofs';
import { addSurface, updateSurfaces } from './surfaceDetail';
import { CanvasTexture, CircleGeometry, DoubleSide, Group, InstancedMesh, Mesh, MeshBasicMaterial, SRGBColorSpace } from 'three';
import { upright } from './upright';
import { pointInRing, ringBounds, type Polygon } from '../geo/polygon';
import { makeProjector, type LngLat, type Projector } from '../geo/projection';
import { loadHeightGrid, sampleGrid } from '../geo/terrain';
import { DATA_ZOOM, fetchTiles, parseTiles, tilesForSquare, type LoadedTile } from '../geo/tiles';
import { loadRoofSquares } from '../geo/roofSquares';
import { BuildingDetail } from './buildingDetail';
import { limestone, monumentAt, monumentDetail, monumentProfile, monumentsIn, taperShaft } from './monuments';
import { loadMapRoofs } from '../geo/roofShapesFile';
import { roofsOn } from './roofShapes';
import type { TreeGroup } from './treeImpostor';
import { CityModel } from '../scene/cityModel';
import { PALETTE } from '../scene/overlay';
import { buildRoadMeshes, disposeRoadMeshes, showRelief } from './roadMesh';
import { RoadNet } from './roads';
import { Tunnels } from './tunnels';
import { Solids, Streams, WaterMask } from './solids';
import { basinMesh, takeBasins } from './basins';
import { pitchMesh, takePitches } from './pitches';
import { sharpenGround, softGroundWanted } from './sharpGround';
import { deckMesh, takeDecks } from './docks';
import { bridgeMesh, levelUnderWater, onBridgeDeck, waterBodies, waterMesh, waterTest } from './river';
import type { AreaFeature } from '../geo/osm';
import { sightsIn, type Sight } from '../landmarks';
import { LOW_PLACE, localColours, tiledRoofs } from './localColours';
import { localHeights } from './localHeights';
import { isFloorCount } from '../geo/heights';
import { calmGround } from './ground';
import { readNamedStreets, readStreetNames, type StreetLabel } from './streetNames';
import { findLots, type Lot } from './homes';
import { entranceSpot, subwayEntrances, subwayLetter, type EntranceSpot } from './subwaySign';
import { kerbSpot, stopShapes, type StopSign, type StopSpot } from './stopShapes';
import { addWindows, styleWindows, windowsOn } from './windows';
import { reedMesh, updateReeds, type TreeSite, loadLandCover, placeTrees, SATELLITE_TREES, treeMesh, treesWanted, TRUNK_R } from './trees';
import { carvePassagesInSteps, keepPassages, Roofs } from './passages';
import { readPlaces, type CargoPlace } from './cargo';
import { snowing } from './snow';
import { inventServices, PointGrid, readBanks, readFood, readGarages, readReserved, readServices, serviceIcon, type Bank, type FoodPlace, type GaragePlace, type Service } from './services';

export const AREA_SIZE_M = 1500;
const GRID_STEP_M = 750;
/** This far from the square's centre, the next square loads (m). */
const RECENTRE_M = 450;
const GRID_N = 193;

const M_PER_DEG_LAT = 111320;
const LAT_STEP = GRID_STEP_M / M_PER_DEG_LAT;
const lonStep = (lat: number) => GRID_STEP_M / (M_PER_DEG_LAT * Math.max(0.05, Math.cos((lat * Math.PI) / 180)));
const fix7 = (x: number) => Math.round(x * 1e7) / 1e7;

/** The grid point nearest to a position: the centre of the square to load there. */
export function areaCentre(p: LngLat): LngLat {
  const row = Math.round(p.lat / LAT_STEP);
  const lat = row * LAT_STEP;
  return { lat: fix7(lat), lon: fix7(Math.round(p.lon / lonStep(lat)) * lonStep(lat)) };
}

/** The square at a place and the eight around it. */
export function squaresAround(p: LngLat): LngLat[] {
  const c = areaCentre(p);
  const proj = makeProjector(c);
  const out: LngLat[] = [];
  for (const n of [0, 1, -1]) for (const e of [0, 1, -1]) out.push(areaCentre(proj.toLngLat(e * GRID_STEP_M, n * GRID_STEP_M)));
  return out;
}

export function areaKey(c: LngLat): string {
  return `${c.lat.toFixed(5)},${c.lon.toFixed(5)}`;
}

// a street map to drive on: dark roads with pale pavements, stronger greens and water
Object.assign(PALETTE, {
  ground: '#d8d2c2',
  farmland: '#d6d3b4',
  green: '#a8c98a',
  forest: '#8fb878',
  sand: '#e6d6a8',
  plaza: '#cfc9bb',
  water: '#6aa6cc',
  roadFill: '#565b63',
  roadCasing: '#bdb7a8',
  path: '#c4bba6',
  rail: '#7d766a',
});


/** Towers are squashed so the camera can stay close above the streets. */
/**
 * Whether a subway entrance can be walked into for a ride. Off for now (owner, 16 November 2026):
 * on the iPad the ride did not start. The entrances, their signs and stairwells stay.
 */
export const SUBWAY_RIDES = false;

export function gameHeight(h: number): number {
  return h <= 18 ? h : 18 + (h - 18) * 0.3;
}

/**
 * Buildings a street runs through: gateways, passages, town walls, stations over the road. They are no
 * longer left out of the walls (`passages.ts` cuts a corridor through them instead), but they still
 * aren't homes for sale.
 */
function buildingsOverRoads(buildings: Array<{ poly: Polygon }>, roads: RoadNet): Set<number> {
  const CELL = 32;
  const key = (cx: number, cy: number) => (cx + 4096) * 8192 + (cy + 4096);
  const cells = new Map<number, number[]>();
  buildings.forEach((b, i) => {
    const [x0, y0, x1, y1] = ringBounds(b.poly.outer);
    for (let cy = Math.floor(y0 / CELL); cy <= Math.floor(y1 / CELL); cy++)
      for (let cx = Math.floor(x0 / CELL); cx <= Math.floor(x1 / CELL); cx++) {
        const k = key(cx, cy);
        const list = cells.get(k);
        if (list) list.push(i);
        else cells.set(k, [i]);
      }
  });
  const hits = new Map<number, number>();
  for (let li = 0; li < roads.lines.length; li++) {
    const l = roads.lines[li];
    // a passage the tiles call a tunnel was left out before; kept out here, the homes stay the same
    if (!l.traffic || l.passage || l.tunnel) continue;
    for (let sv = 0.5; sv < l.len; sv += 1.5) {
      const p = roads.point(li, sv);
      for (const i of cells.get(key(Math.floor(p[0] / CELL), Math.floor(p[1] / CELL))) ?? []) {
        const poly = buildings[i].poly;
        if (pointInRing(p, poly.outer) && !poly.holes.some((h) => pointInRing(p, h))) hits.set(i, (hits.get(i) ?? 0) + 1);
      }
    }
  }
  // even a thin one counts: a town wall is two metres thick where the street goes through its gate
  return new Set(hits.keys());
}

export interface Stop {
  kind: 'bus' | 'tram' | 'subway';
  x: number;
  y: number;
  name: string;
}

/** Rough boxes (south, west, north, east) of the places that drive on the left. */
const LEFT_HAND: Array<[number, number, number, number]> = [
  [49.8, -10.8, 60.9, 1.9], // Britain and Ireland
  [24, 122.9, 45.6, 146], // Japan
  [-47.5, 112, -10, 179], // Australia and New Zealand
  [5.5, 60.8, 37, 97.4], // India, Pakistan, Bangladesh, Sri Lanka, Nepal
  [-11, 95, 20.5, 119.3], // Thailand, Malaysia, Singapore, Indonesia
  [22.1, 113.8, 22.6, 114.5], // Hong Kong
  [-35, 11.7, -17, 41], // South Africa, Namibia, Botswana, Zimbabwe, southern Mozambique
  [-17, 22, -8, 41], // Zambia, Malawi, northern Mozambique
  [-11.8, 30.9, 4.7, 41.9], // Tanzania, Kenya, Uganda
];

/** Whether cars keep left at a place. */
function keepsLeft(lat: number, lon: number): boolean {
  return LEFT_HAND.some(([s, w, n, e]) => lat >= s && lat <= n && lon >= w && lon <= e);
}

/** Stops and stations from the map tiles' points of interest. */
function readStops(tiles: LoadedTile[], proj: Projector, half: number): Stop[] {
  const out: Stop[] = [];
  for (const t of tiles) {
    const layer = t.tile.layers.poi;
    if (!layer) continue;
    const n = 2 ** t.z;
    for (let i = 0; i < layer.length; i++) {
      const f = layer.feature(i);
      if (f.type !== 1) continue;
      const sub = String(f.properties.subclass ?? '');
      const kind = sub === 'bus_stop' ? 'bus' : sub === 'tram_stop' ? 'tram' : sub === 'subway_entrance' ? 'subway' : null;
      if (!kind) continue;
      const pt = f.loadGeometry()[0]?.[0];
      // points near a tile's edge are repeated in its neighbours
      if (!pt || pt.x < 0 || pt.y < 0 || pt.x >= layer.extent || pt.y >= layer.extent) continue;
      const lon = ((t.x + pt.x / layer.extent) / n) * 360 - 180;
      const lat = (Math.atan(Math.sinh(Math.PI * (1 - (2 * (t.y + pt.y / layer.extent)) / n))) * 180) / Math.PI;
      const [x, y] = proj.toLocal(lon, lat);
      if (Math.abs(x) > half || Math.abs(y) > half) continue;
      out.push({ kind, x, y, name: String(f.properties.name ?? '') });
    }
  }
  return out;
}

/**
 * Where no well-known sight lies in a square: the public places any town has and its people know,
 * from the map's points of interest. One of each kind at most, and no more than six, the most
 * telling kinds first. Only public places: no shops, no schools, no hospitals, no churches.
 */
function townSights(tiles: LoadedTile[], proj: Projector, half: number): Sight[] {
  // by the map's own sub-kind: it files community centres under "town hall" too, which are not meant.
  // Post offices are left out: the map files parcel shops and other businesses under them. Courts too:
  // the one that turns up is as likely a juvenile or labour court.
  const ORDER = ['townhall', 'station', 'museum', 'theatre', 'library', 'stadium', 'bus_station', 'ferry_terminal', 'cinema', 'marketplace', 'swimming_pool', 'sports_centre'];
  const KINDS: Array<[string, (cls: string, sub: string, name: string) => boolean]> = ORDER.map((k) => [k, (cls: string, sub: string) => sub === k && (k !== 'station' || cls === 'railway')]);
  const best = new Map<string, Sight & { rank: number }>();
  for (const t of tiles) {
    const layer = t.tile.layers.poi;
    if (!layer) continue;
    const n = 2 ** t.z;
    for (let i = 0; i < layer.length; i++) {
      const f = layer.feature(i);
      const name = String(f.properties.name ?? '').trim();
      if (f.type !== 1 || !name || name.length > 40) continue;
      const cls = String(f.properties.class ?? '');
      const sub = String(f.properties.subclass ?? '');
      const kind = KINDS.find(([, is]) => is(cls, sub, name))?.[0];
      if (!kind) continue;
      const pt = f.loadGeometry()[0]?.[0];
      if (!pt || pt.x < 0 || pt.y < 0 || pt.x >= layer.extent || pt.y >= layer.extent) continue;
      const lon = ((t.x + pt.x / layer.extent) / n) * 360 - 180;
      const lat = (Math.atan(Math.sinh(Math.PI * (1 - (2 * (t.y + pt.y / layer.extent)) / n))) * 180) / Math.PI;
      const [x, y] = proj.toLocal(lon, lat);
      if (Math.abs(x) > half || Math.abs(y) > half) continue;
      // the map ranks what it shows first; among equals, the one nearer the middle of the square
      const rank = Number(f.properties.rank ?? 99) + Math.hypot(x, y) / 1e5;
      const was = best.get(kind);
      if (!was || rank < was.rank) best.set(kind, { name, x, y, rank });
    }
  }
  // one building mapped as two things is named once
  const seen = new Set<string>();
  return ORDER.flatMap((k) => best.get(k) ?? [])
    .filter((b) => !seen.has(b.name) && !!seen.add(b.name))
    .slice(0, 6)
    .map(({ name, x, y }) => ({ name, x, y }));
}


/** What stands at every stop: a shelter, a platform, or a stairwell, each with its sign. */
function stopSigns(stops: Stop[], groundY: (x: number, y: number) => number, roads: RoadNet, letter: 'U' | 'M', sign: StopSign, leftHand: boolean): Group {
  const g = new Group();
  const spots: StopSpot[] = [];
  const entrances: EntranceSpot[] = [];
  for (const s of stops) {
    if (s.kind === 'subway') {
      // a stairwell with its sign, on the pavement and lying along the street beside it
      const { x, y, heading } = entranceSpot(s.x, s.y, roads, leftHand);
      entrances.push({ x, y, ground: groundY(x, y) + riseUnder(groundY, x, y, 4), heading });
      continue;
    }
    // a bus stop or a tram stop: beside its street or track, on the side it lies on
    const near = roads.nearest(s.x, s.y, 40, s.kind === 'tram' ? 'tram' : 'drive') ?? roads.nearest(s.x, s.y, 40, 'any');
    let heading = 0;
    let side: 1 | -1 = 1;
    let x = s.x;
    let y = s.y;
    if (near) {
      const [hx, hy] = roads.heading({ line: near.line, s: near.s, dir: 1 });
      const [rx, ry] = roads.point(near.line, near.s);
      heading = Math.atan2(hy, hx);
      if (s.kind === 'bus') {
        // the map's point is often in the road itself: the shelter goes to the kerb, on the pavement
        ({ x, y, side } = kerbSpot(s.x, s.y, [rx, ry], [hx, hy], roads.lines[near.line].w, leftHand));
      } else {
        // left of the heading is (-hy, hx)
        side = (s.x - rx) * -hy + (s.y - ry) * hx >= 0 ? 1 : -1;
      }
    }
    spots.push({ kind: s.kind, x, y, ground: groundY(x, y) + riseUnder(groundY, x, y, 3), heading, side });
  }
  g.add(stopShapes(spots, sign));
  g.add(subwayEntrances(entrances, letter));
  return g;
}

const serviceMats = new Map<string, MeshBasicMaterial>();
// smaller and a little see-through (the owner, 2 December 2026: the badges stay, but less in focus)
const serviceDisc = new CircleGeometry(3.4, 28); // SIGN_R
const markMats = new WeakMap<HTMLCanvasElement, MeshBasicMaterial>();

/** The symbol of a fuel, fire or police station, flat on the ground where the map has it. */
function serviceSign(s: Service, groundY: (x: number, y: number) => number, surface: (x: number, y: number) => number): Mesh {
  const key = s.kind + !!s.invented;
  let mat = serviceMats.get(key);
  if (!mat) {
    const map = upright(new CanvasTexture(serviceIcon(s.kind, !!s.invented)));
    map.colorSpace = SRGBColorSpace;
    serviceMats.set(key, (mat = new MeshBasicMaterial({ map, transparent: true, opacity: 0.75, side: DoubleSide })));
  }
  // its own copy of the disc, so that taking a square away can dispose of every sign alike
  const m = new Mesh(serviceDisc.clone(), mat);
  m.rotation.x = -Math.PI / 2;
  // on a slope the ground under the disc rises past its middle and hides part of it: lift it by that much
  m.position.set(s.x, groundY(s.x, s.y) + riseUnder(surface, s.x, s.y, SIGN_R) + 0.6, -s.y);
  return m;
}

const SIGN_R = 3.4;

/** How far the ground rises above its height at (x, y) within r metres of it: what a flat disc laid there must clear. */
export function riseUnder(surface: (x: number, y: number) => number, x: number, y: number, r: number): number {
  const mid = surface(x, y);
  let rise = 0;
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2;
    for (const f of [0.5, 1]) rise = Math.max(rise, surface(x + r * f * Math.cos(a), y + r * f * Math.sin(a)) - mid);
  }
  return rise;
}

/**
 * Scene height of the ground exactly as it is drawn. The ground is a grid of squares, each drawn
 * as two flat triangles; the engine's own `groundY` blends a square's four corners smoothly
 * instead, which on a slope sits up to a few decimetres off the triangles. Streets laid with it
 * dipped under the ground there, and the ground showed through them in triangular patches.
 */
function surfaceY(model: CityModel, e: number, nm: number): number {
  const g = model.grid;
  const n = g.n;
  const step = g.sizeM / (n - 1);
  const fx = Math.max(0, Math.min(n - 1.000001, (e + g.sizeM / 2) / step));
  const fy = Math.max(0, Math.min(n - 1.000001, (nm + g.sizeM / 2) / step));
  const i = Math.floor(fx);
  const j = Math.floor(fy);
  const tx = fx - i;
  const ty = fy - j;
  const a = g.elev[j * n + i];
  const b = g.elev[j * n + i + 1];
  const c = g.elev[(j + 1) * n + i];
  const d = g.elev[(j + 1) * n + i + 1];
  // the same two triangles as the terrain mesh: split along the b–c diagonal
  const elev = tx + ty <= 1 ? a + (b - a) * tx + (c - a) * ty : d + (c - d) * (1 - tx) + (b - d) * (1 - ty);
  return model.terrain.y(elev);
}

/** Let the page draw a frame and take input before the next piece of work. */
const breathe = () => new Promise<void>((r) => setTimeout(r, 0));

export class World {
  /** the squares there is map for, when the map ships with the page; null: anywhere */
  static allowed: Set<string> | null = null;
  readonly proj: Projector;
  readonly half = AREA_SIZE_M / 2;

  private constructor(
    readonly centre: LngLat,
    readonly model: CityModel,
    readonly roads: RoadNet,
    readonly solids: Solids,
    readonly water: WaterMask,
    private readonly streams: Streams,
    private readonly ribbons: Group,
    /** bus stops, tram stops and subway entrances, from the map */
    readonly stops: Stop[],
    private readonly signs: Group,
    readonly buildingCount: number,
  ) {
    this.proj = makeProjector(centre);
    this.sights = sightsIn(this.proj, AREA_SIZE_M / 2);
    this.tunnels = new Tunnels(roads);
  }

  trees?: TreeGroup;
  private reeds?: InstancedMesh;
  detail?: BuildingDetail;
  private decorations: ReturnType<typeof monumentDetail>[] = [];
  private readonly trials = new Set((new URLSearchParams(typeof location === 'undefined' ? '' : location.search).get('try') ?? '').split(','));
  private readonly original = this.trials.has('classic');

  /** One switch for the camera, the isolated comparison and repeatable browser checks. */
  updateGraphics(x: number, y: number, height: number, cameraY: number, focalPixels: number, tilt: number,
                 quality: number, loading = false, original = this.original, pressure = 0) {
    updateSurfaces(height, original || pressure > 0);
    if (this.reeds) updateReeds(this.reeds, height, original || pressure > 0, x, y, Math.abs(tilt) > 0.001);
    this.trees?.updateDetail(cameraY, focalPixels, Math.abs(tilt) > 0.001, !original && !this.trials.has('noimpostors'), pressure > 0);
    this.detail?.update(x, y, height, pressure >= 2 ? 0.5 : quality, !original && !this.trials.has('noroofs'), !original && !this.trials.has('nobatches'), loading, pressure);
    for (const mesh of this.decorations) mesh.visible = !original && height < (mesh.visible ? 370 : 310);
  }

  /** fuel, fire and police stations, marked with a symbol and not named */
  readonly services: Service[] = [];

  /** banks, real and made up: not drawn here; the homes put their symbol up in the player's home town */
  readonly banks: Bank[] = [];
  /** garages, real and made up: not drawn here; `garageUi.ts` puts their symbol up */
  readonly garages: GaragePlace[] = [];

  /** restaurants and supermarkets, real and made up, where a party's food comes from: not drawn here; a party run puts up its own */
  readonly food: FoodPlace[] = [];

  /** shops and public places of the kinds a package can be for (`cargo.ts`): not drawn, and never named */
  readonly places: CargoPlace[] = [];

  /** the buildings that are walls here: outline in metres from the middle of the square, and height */
  buildings: Array<{ poly: Polygon; height: number; id?: string }> = [];

  /** the roofs you can pass beneath: over passages, and parts of buildings that bridge a street */
  roofs = new Roofs([]);
  /** the buildings that are for sale, with their prices (`homes.ts`) */
  lots: Lot[] = [];

  /** schools, places of worship, hospitals and the like: where they lie, so an add-on can leave them alone */
  reserved: Array<{ x: number; y: number }> = [];

  /** the names of the main streets, for the big map */
  streetNames: StreetLabel[] = [];

  /** symbols an add-on has put on this square, for the maps */
  readonly marks: Array<{ x: number; y: number; icon: HTMLCanvasElement }> = [];

  /**
   * For add-ons: a symbol flat on the roof at a spot (on the ground where there is none), and on the maps
   * unless `onMaps` is false (a home another player owns: only above the building).
   */
  mark(icon: HTMLCanvasElement, x: number, y: number, onMaps = true): { remove: () => void } {
    let mat = markMats.get(icon);
    if (!mat) {
      const map = upright(new CanvasTexture(icon));
      map.colorSpace = SRGBColorSpace;
      markMats.set(icon, (mat = new MeshBasicMaterial({ map, transparent: true, opacity: 0.75, side: DoubleSide })));
    }
    const m = new Mesh(serviceDisc.clone(), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, this.groundY(x, y) + riseUnder((gx, gy) => this.groundY(gx, gy), x, y, SIGN_R) + this.solids.tallestNear(x, y, 5) + 0.8, -y);
    const entry = { x, y, icon };
    this.signs.add(m);
    this.detail?.trackMarker(m, SIGN_R);
    if (onMaps) this.marks.push(entry);
    return {
      remove: () => {
        this.detail?.forgetMarker(m);
        this.signs.remove(m);
        m.geometry.dispose();
        const i = this.marks.indexOf(entry);
        if (i >= 0) this.marks.splice(i, 1);
      },
    };
  }

  /** well-known sights in this square, to be named for the player */
  readonly sights: Sight[];

  /** the tunnels for cars, and who is down in one */
  readonly tunnels: Tunnels;

  static async load(centre: LngLat, texturePx: number, original = false): Promise<World> {
    const trials = (new URLSearchParams(typeof location === 'undefined' ? '' : location.search).get('try') ?? '').split(',');
    const advanced = !original && !trials.includes('classic');
    const surfaces = advanced && !trials.includes('plainsurfaces');
    const streets = surfaces && !trials.includes('plainstreets');
    const regional = advanced && !trials.includes('plainroofs') && !!roofFamily(centre.lat, centre.lon);
    const biomes = advanced && !trials.includes('nobiomes');
    // Optional shape files are never on the path to the first playable frame.
    const mapped = advanced && !trials.includes('nobatches') && roofsOn() ? loadMapRoofs(centre, AREA_SIZE_M).catch(() => null) : null;
    const [grid, tiles, cover, roofs] = await Promise.all([
      loadHeightGrid(centre, AREA_SIZE_M, GRID_N),
      fetchTiles(tilesForSquare(centre, AREA_SIZE_M, DATA_ZOOM)),
      treesWanted() && SATELLITE_TREES ? loadLandCover(centre, AREA_SIZE_M) : Promise.resolve(null),
      // what a satellite picture tells of the houses' roofs, where it was read for the place
      loadRoofSquares(centre, AREA_SIZE_M),
    ]);
    // Building a square takes a few hundred milliseconds of work. Done in one go it froze the game
    // mid-drive each time the next square arrived, so it is done in steps with a frame in between.
    const data = parseTiles(tiles, centre, AREA_SIZE_M);
    // tunnels for cars go to the road network alone: nothing on the ground is drawn or cut for them
    const tunnels = data.features.lines.filter((l) => l.tunnel);
    data.features.lines = data.features.lines.filter((l) => !l.tunnel);
    // the areas as the map has them, for the trees, before basins and pitches are taken out
    const treeAreas = data.features.areas.map((a) => ({ ...a, polys: a.polys.slice() }));
    // subway entrances that would stand on top of each other count as one
    const stops: Stop[] = [];
    for (const st of readStops(tiles, makeProjector(centre), AREA_SIZE_M / 2 - 8)) {
      if (st.kind === 'subway' && stops.some((o) => o.kind === 'subway' && Math.hypot(o.x - st.x, o.y - st.y) < 14)) continue;
      stops.push(st);
    }
    await breathe();
    // a building with no recorded height takes its neighbours', before tall ones are squashed
    // a place of low houses where roofs are tiled: a village's houses have two floors and red roofs
    const tallShare = data.tallShare;
    const lowPlace = (tile: string) => (tallShare.get(tile) ?? 1) < LOW_PLACE;
    const squareProj = makeProjector(centre);
    // a floor count, or a guess (the tiles' 5 m, or what `localHeights` makes of it), has its roof on top
    const floors = data.buildings.map((b) => !b.heightKnown || isFloorCount(b.height));
    const heightCounts = localHeights(data.buildings, data.heights, squareProj, (tile, e, n) => {
      const ll = squareProj.toLngLat(e, n);
      return lowPlace(tile) && tiledRoofs(ll.lat, ll.lon);
    });
    const buildings = data.buildings.map((b, i) => ({ poly: b.poly, height: gameHeight(b.height), minHeight: gameHeight(b.minHeight), estimated: false, heightKnown: true, id: b.id, realHeight: b.height, tile: b.tile, whole: b.whole, floors: floors[i] }));
    // roofs out of the ground and the sea to sea level, before anything is built on it
    calmGround(grid, buildings, data.features.sea);
    // small water becomes basins with a rim, taken out of what is painted on the ground
    const basins = takeBasins(data.features.areas, AREA_SIZE_M / 2);
    // piers and wharves: decks on the water, walked and driven on
    const decks = takeDecks(data.features.areas);
    // rivers, canals, harbours and lakes: one clean outline, cut out of the ground with a bank along it
    const bodies = waterBodies(data.features.areas, data.features.lines, data.features.sea ?? [], AREA_SIZE_M / 2);
    // and the ground under rivers and lakes level with their banks, so bridges run level
    levelUnderWater(grid, bodies, data.features.sea ?? []);
    await breathe();
    // ways through buildings: the map's "tunnels" that stay at ground level under a building are
    // kept, and every street or path through a building has a corridor cut out of it at ground level;
    // a bridge high over the ground there cuts away what it crosses (on the ground as it is laid)
    const kept = new Set(keepPassages(data.features.lines, buildings));
    // a street the tiles call a tunnel at ground level that runs under no building is a tunnel after all
    // (most tunnels have no layer on the map): one for cars, as the others
    for (const l of data.features.lines) if (l.passage && !kept.has(l) && l.kind !== 'path') tunnels.push({ ...l, passage: false, tunnel: true });
    data.features.lines = data.features.lines.filter((l) => kept.has(l));
    const { shapes } = await carvePassagesInSteps(buildings, data.features.lines, breathe, (x, y) => sampleGrid(grid, x, y), AREA_SIZE_M / 2);
    await breathe();
    const model = new CityModel(grid, texturePx, '#ffcc00');
    model.overlay.cut = bodies.map((b) => b.poly);
    // the ground is see-through where the water is cut out of its picture
    model.terrain.surface.material.alphaTest = 0.5;
    model.setExaggeration(1);
    model.showPin(false);
    model.terrain.walls.visible = false;
    // the ground takes shadows but throws none: seen from above its own shadow adds nothing, and
    // on some graphics chips it drew dark streaks that stayed put on the screen
    model.terrain.surface.castShadow = false;
    model.terrain.base.visible = false;
    // parks, gardens and water with sharp edges, not stretched soft
    if (!softGroundWanted()) sharpenGround(model.terrain.surface.material, texturePx);
    await breathe();
    if (surfaces) addSurface(model.terrain.surface.material, 'ground');
    // windows and doors on the walls (`?try=nowindows` leaves them out in that browser)
    const famous = sightsIn(squareProj, AREA_SIZE_M / 2 + 50);
    const monuments = advanced && !trials.includes('nomonuments') ? monumentsIn(famous) : [];
    const withWindows = windowsOn();
    if (withWindows) {
      model.onBuildings = (mesh) => {
        styleWindows(mesh.geometry, famous, centre.lat, centre.lon);
        addWindows(mesh.material);
      };
    }
    const sites = monuments.length ? shapes.map(s => monumentAt(s.whole ?? s.poly, monuments)) : [];
    model.setBuildingSpecs(sites.length ? shapes.map((s, i) => monumentProfile(s, sites[i])) : shapes);
    const layer = model.buildingLayer;
    if (layer && surfaces) addSurface(layer.mesh.material, 'roof', false, regional ? centre : undefined);
    const protectedParts = new Set<Polygon>();
    const ground = new Map<typeof monuments[number], number[]>();
    if (layer && monuments.length) {
      const { specs, build } = layer;
      const pattern = build.geometry.getAttribute('aWinA');
      specs.forEach((s, i) => {
        const site = sites[i];
        if (!site) return;
        protectedParts.add(s.poly);
        taperShaft(build, i, site);
        if ((site.kind === 'arch' || site.kind === 'gate') && s.minHeight < 1) {
          const heights = ground.get(site) ?? [];
          heights.push(build.buildingGround[i] - grid.min);
          ground.set(site, heights);
        }
        if (pattern) for (let k = build.starts[i]; k < build.starts[i+1]; k++) pattern.setX(k, 0);
      });
    }
    await breathe();
    // sports grounds too: turf with sharp edges and white lines
    const pitches = takePitches(data.features.areas, AREA_SIZE_M / 2);
    // at Christmas in the north, snow on the fields, parks, lawns and woods (`snow.ts`)
    model.overlay.snow = snowing(centre.lat);
    model.setFeatures(data.features);
    const colours = localColours(data.colours, squareProj, lowPlace, roofs);
    // by the number of the building as drawn: a piece of one cut by a passage keeps that building's
    // number, and its outline as a whole; a guess is made for the whole building, from its own tile.
    // A low house where roofs are tiled gets a red one, and a house where the satellite saw the roofs
    // around it a roof as those (`LocalColours.house`).
    model.setBuildingTint((e, n, b) => {
      if (protectedParts.has(b.poly)) return limestone;
      if (b.whole) {
        const [x0, y0, x1, y1] = ringBounds(b.whole.outer);
        [e, n] = [(x0 + x1) / 2, (y0 + y1) / 2];
      }
      return colours.house(e, n, b) ?? colours.at(e, n, b.id, b.tile);
    });
    (model as unknown as { roofCounts: unknown }).roofCounts = colours.counts;
    (model as unknown as { heightCounts: unknown }).heightCounts = heightCounts;
    await breathe();
    const roads = new RoadNet([...data.features.lines, ...tunnels], AREA_SIZE_M / 2, keepsLeft(centre.lat, centre.lon));
    await breathe();
    const over = buildingsOverRoads(buildings, roads);
    // a basin stops a car as water does; a deck carries it
    const wet: AreaFeature[] = [...data.features.areas, { kind: 'water', polys: basins.map((b) => b.poly) }];
    const water = new WaterMask(wet, data.features.lines, data.features.sea ?? [], AREA_SIZE_M, decks.map((d) => d.poly));
    const river = waterTest(bodies);
    const ribbons = await buildRoadMeshes(roads, (x, y) => surfaceY(model, x, y), breathe, (x, y) => water.at(x, y), river, surfaces, streets, streets);
    model.group.add(ribbons);
    await breathe();
    // the homes for sale are the buildings as the map has them, as before passages were cut: an
    // owned home keeps its building. A building a street ran through was never one.
    const walls = buildings.filter((_, i) => !over.has(i));
    const solids = new Solids(shapes);
    // last, when nothing works the ground's surface over again
    showRelief(model.terrain.surface.geometry);
    const signs = stopSigns(stops, (x, y) => surfaceY(model, x, y), roads, subwayLetter(centre.lat, centre.lon), 'picture', keepsLeft(centre.lat, centre.lon));
    model.group.add(signs);
    const basinShape = basinMesh(basins, (x, y) => surfaceY(model, x, y));
    if (basinShape) signs.add(basinShape);
    const pitchShape = pitchMesh(pitches, (x, y) => surfaceY(model, x, y));
    if (pitchShape) signs.add(pitchShape);
    const deckShape = deckMesh(decks, (x, y) => surfaceY(model, x, y));
    if (deckShape) signs.add(deckShape);
    // the water below its banks, the quay walls, and bridges with sides, parapets and piers
    const onDeck = onBridgeDeck(roads);
    const pierTest = waterTest(decks.map((d) => ({ poly: d.poly, quay: true })));
    const waterShape = waterMesh(bodies, model.grid, (x, y) => surfaceY(model, x, y), AREA_SIZE_M / 2,
      (x, y) => onDeck(x, y) || pierTest(x, y), advanced && !trials.includes('plainwater'), biomes, surfaces);
    if (waterShape) signs.add(waterShape);
    const bridgeShape = bridgeMesh(roads, (x, y) => surfaceY(model, x, y), river);
    if (bridgeShape) signs.add(bridgeShape);
    let treeGroup: TreeGroup | undefined;
    let reeds: InstancedMesh | null = null;
    if (treesWanted()) {
      await breathe();
      const streams = new Streams(data.features.lines);
      const site: TreeSite = {
        proj: makeProjector(centre),
        half: AREA_SIZE_M / 2,
        areas: treeAreas,
        cover,
        ground: (x, y) => surfaceY(model, x, y),
        onRoad: (x, y) => roads.onRoad(x, y),
        blocked: (x, y) => solids.inside(x, y) || water.at(x, y) || streams.at(x, y) || onDeck(x, y) || pierTest(x, y),
      };
      const trees = placeTrees(site, biomes && !trials.includes('plainleaves'));
      if (biomes) {
        reeds = reedMesh(site);
        if (reeds) signs.add(reeds);
      }
      const treeShape = treeMesh(trees, (x, y) => surfaceY(model, x, y),
        advanced && !trials.includes('plainleaves') ? centre.lat : undefined, surfaces && !trials.includes('plainleaves'));
      // the trunks are solid: cars bump off them, people walk round
      solids.addPosts(trees.map((t) => ({ x: t.x, y: t.y, r: TRUNK_R })));
      if (treeShape) { signs.add(treeShape); treeGroup = treeShape; }
      (model as unknown as { treeCount: number }).treeCount = trees.length;
    }
    const world = new World(centre, model, roads, solids, water, new Streams(data.features.lines), ribbons, stops, signs, buildings.length);
    world.trees = treeGroup;
    if (reeds) world.reeds = reeds;
    for (const [site, heights] of ground) {
      if (heights.length < 4 || Math.max(Math.abs(site.x), Math.abs(site.y)) > world.half - 40) continue;
      heights.sort((a,b) => a-b);
      const mesh = monumentDetail(site, heights[Math.floor(heights.length/2)]);
      model.group.add(mesh);
      world.decorations.push(mesh);
    }
    if (layer && advanced && !trials.includes('nobatches')) {
      const input: import('./roofShapes').RoofShapesInput = {
        proj: squareProj, satellite: roofs, sights: famous, outlines: data.outlines,
      };
      if (mapped) void mapped.then(shapes => { input.mapped = shapes; });
      world.detail = new BuildingDetail(model, layer, mapped ? {
        input, monuments, worker: !trials.includes('noworker'), equipment: !trials.includes('noequipment'), europe: regional,
        oldTown: regional, courts: regional,
        windows: withWindows ? g => styleWindows(g, famous, centre.lat, centre.lon) : undefined,
        tint: (e,n,s) => {
          // as the batched tint above: a piece cut by a passage takes the whole building's centre for both
          if (s.whole) {
            const [l,b,r,t] = ringBounds(s.whole.outer);
            [e, n] = [(l+r)/2, (b+t)/2];
          }
          return colours.house(e, n, s, true) ?? colours.at(e,n,s.id,s.tile);
        },
      } : null);
      await breathe();
    }
    world.buildings = shapes.filter((b) => b.minHeight <= 2.6);
    world.roofs = new Roofs(shapes.filter((b) => b.minHeight > 2.6 && b.minHeight < 12));
    // a route keeps out from under them where it can: a lane under a roof is not seen from above (`RoadNet.cover`)
    roads.cover((x, y) => world.roofs.over(x, y), (x0, y0, x1, y1) => world.roofs.within(x0, y0, x1, y1));
    world.streetNames = readStreetNames(tiles, world.proj, AREA_SIZE_M / 2);
    world.reserved = readReserved(tiles, world.proj, AREA_SIZE_M / 2);
    // every real one the loaded map holds, to judge by; those in the square and the made-up ones are kept
    const real = readServices(tiles, world.proj, 1e9);
    const reach = AREA_SIZE_M / 2 - 8;
    // Stations stand apart: of several of one kind within 250 m only the first is kept (three fuel
    // stations in a row are real in places, and too much of one thing in a game), and no symbol
    // lies within 70 m of another. The real ones come first, so a made-up one gives way.
    for (const sv of [...real.filter((r) => Math.abs(r.x) < reach && Math.abs(r.y) < reach), ...inventServices(real, world.proj, reach, roads)]) {
      if (!world.services.some((o) => Math.hypot(o.x - sv.x, o.y - sv.y) < (o.kind === sv.kind ? 250 : 70))) world.services.push(sv);
    }
    // banks alike, one within 250 m, and none on top of a station's symbol
    const realBanks = readBanks(tiles, world.proj, 1e9);
    for (const b of [...realBanks.filter((r) => Math.abs(r.x) < reach && Math.abs(r.y) < reach), ...inventServices(realBanks, world.proj, reach, roads, ['bank'])]) {
      if (!world.banks.some((o) => Math.hypot(o.x - b.x, o.y - b.y) < 250) && !world.services.some((o) => Math.hypot(o.x - b.x, o.y - b.y) < 70)) world.banks.push(b);
    }
    // garages: car dealers and repair garages stand in rows in places, so one within 400 m, and none on top of
    // a station's or a bank's symbol
    const realGarages = readGarages(tiles, world.proj, 1e9);
    for (const g of [...realGarages.filter((r) => Math.abs(r.x) < reach && Math.abs(r.y) < reach), ...inventServices(realGarages, world.proj, reach, roads, ['garage'])]) {
      if (!world.garages.some((o) => Math.hypot(o.x - g.x, o.y - g.y) < 400) && ![...world.services, ...world.banks].some((o) => Math.hypot(o.x - g.x, o.y - g.y) < 70)) world.garages.push(g);
    }
    // restaurants and supermarkets for the parties: of several within 60 m only the first is kept, and one is
    // made up where the map has none near (a made-up one is a restaurant)
    world.places.push(...readPlaces(tiles, world.proj, reach));
    const realFood = readFood(tiles, world.proj, 1e9);
    const madeUp = inventServices(realFood.map((f) => ({ ...f, kind: 'food' as const })), world.proj, reach, roads, ['food']).map((f): FoodPlace => ({ ...f, food: 'restaurant' }));
    const foodKept = new PointGrid<FoodPlace>(60);
    for (const f of [...realFood.filter((r) => Math.abs(r.x) < reach && Math.abs(r.y) < reach), ...madeUp]) {
      if (foodKept.near(f.x, f.y, 60)) continue;
      world.food.push(f);
      foodKept.add(f);
    }
    // the map puts such a place on its building: the symbol lies on the roof, where it can be seen
    for (const sv of world.services) {
      const sign = serviceSign(sv, (x, y) => surfaceY(model, x, y) + solids.tallestNear(x, y, 5) + 0.2, (x, y) => surfaceY(model, x, y));
      signs.add(sign);
      world.detail?.trackMarker(sign, SIGN_R);
    }
    if (!world.sights.length) world.sights.push(...townSights(tiles, world.proj, AREA_SIZE_M / 2 - 8));
    await breathe();
    const sightPts = world.sights.map((s): [number, number] => [s.x, s.y]);
    world.lots = findLots(
      walls.filter((b) => b.minHeight < 1).map((b) => ({ poly: b.poly, height: b.realHeight, id: b.id })),
      {
        areas: data.features.areas,
        lines: data.features.lines,
        keepClear: [...sightPts, ...world.services.map((s): [number, number] => [s.x, s.y]), ...world.banks.map((b): [number, number] => [b.x, b.y]), ...world.garages.map((b): [number, number] => [b.x, b.y]), ...world.reserved.map((r): [number, number] => [r.x, r.y])],
        sights: sightPts,
        streets: readNamedStreets(tiles, world.proj, AREA_SIZE_M / 2),
        half: AREA_SIZE_M / 2,
      },
    );
    return world;
  }

  /** Whether cars keep left here (Britain, Japan, Australia, India, southern Africa and so on). */
  get leftHand(): boolean {
    return keepsLeft(this.centre.lat, this.centre.lon);
  }

  /**
   * Whether the map has little to show here: few buildings or few streets. The game runs, but
   * it is an empty place to play in.
   */
  get thin(): boolean {
    // streets with hardly a building along them are a place that is only half on the map. Both are
    // counted in the square itself: a city centre has some 30 to 65 km of streets in it, a village 5 or more
    return this.buildingCount < 150 || this.roads.streetKm < 5 || this.buildingCount / this.roads.streetKm < 4;
  }

  /** Scene height of the ground at a point. */
  groundY(x: number, y: number): number {
    return surfaceY(this.model, x, y);
  }

  /** Whether a point is in water with no road or bridge under it. */
  inWater(x: number, y: number): boolean {
    return this.water.at(x, y) && !this.roads.onRoad(x, y);
  }

  /** Whether a point is in a stream or ditch, with no road or bridge over it. A car gets through, slowly. */
  inStream(x: number, y: number): boolean {
    return this.streams.at(x, y) && !this.roads.onRoad(x, y);
  }

  /** Whether a circle is clear of buildings and water. */
  free(x: number, y: number, r: number): boolean {
    if (Math.abs(x) > this.half - 6 || Math.abs(y) > this.half - 6) return false;
    if (this.solids.inside(x, y) || this.inWater(x, y)) return false;
    const c = { x, y };
    return !this.solids.push(c, r);
  }

  /** Whether a position is far enough from the centre that the next square should load. */
  needsRecentre(x: number, y: number): LngLat | null {
    if (Math.hypot(x, y) <= RECENTRE_M) return null;
    const next = areaCentre(this.proj.toLngLat(x, y));
    if (World.allowed && !World.allowed.has(areaKey(next))) return null;
    return areaKey(next) === areaKey(this.centre) ? null : next;
  }

  dispose(): void {
    this.detail?.dispose();
    for (const m of this.decorations) { m.geometry.dispose(); m.material.dispose(); }
    disposeRoadMeshes(this.ribbons);
    this.signs.traverse((o) => (o as Mesh).geometry?.dispose());
    // the trees' per-tree buffers are freed with their meshes, not their shared shapes
    this.signs.traverse((o) => (o as InstancedMesh).isInstancedMesh && (o as InstancedMesh).dispose());
    this.model.dispose();
  }
}
