import { afterEach, describe, expect, it, vi } from 'vitest';
import { findPlace, isDoor, isDoorRank, pickPlace, type PhotonFeature } from '../src/places';

// answers of the place search (Photon, in English) as they came on 28 November, best first
const f = (name: string, tag: string, lon: number, lat: number): PhotonFeature => {
  const [osm_key, osm_value] = tag.split('=');
  return { geometry: { coordinates: [lon, lat] }, properties: { name, osm_key, osm_value } };
};
const at = (p: PhotonFeature | null) => p?.geometry.coordinates;

describe('which answer of the place search is played', () => {
  it('takes a city or town that comes first', () => {
    expect(at(pickPlace([f('Perth', 'place=city', 115.8606, -31.9559), f('Perth', 'place=city', -3.4303, 56.3959)]))).toEqual([115.8606, -31.9559]);
  });

  it('takes the town itself, not the middle of the boundary drawn round it', () => {
    const hallstatt = [f('Hallstatt', 'boundary=administrative', 13.5989, 47.5348), f('Hallstatt Drive', 'highway=residential', -97.6233, 30.3865), f('Hallstatt', 'place=village', 13.6487, 47.5622)];
    expect(at(pickPlace(hallstatt))).toEqual([13.6487, 47.5622]);
    const doha = [f('Doha', 'place=state', 51.5082, 25.3109), f('Doha', 'place=city', 51.5264, 25.2856), f('Doha', 'boundary=administrative', 47.7933, 29.3239)];
    expect(at(pickPlace(doha))).toEqual([51.5264, 25.2856]);
  });

  it('lets a village or block of the same name give way to the city', () => {
    const neapel = [f('Neapel', 'place=city_block', 18.05, 59.33), f('Naples', 'place=city', 14.2488, 40.8359), f('Naples', 'railway=station', 14.27, 40.85)];
    expect(at(pickPlace(neapel))).toEqual([14.2488, 40.8359]);
  });

  it('leaves a sight, a square or a street as it is', () => {
    expect(at(pickPlace([f('Eiffel Tower', 'man_made=tower', 2.2945, 48.8583), f('Eiffel', 'place=city', 1, 1)]))).toEqual([2.2945, 48.8583]);
    expect(at(pickPlace([f('Alexanderplatz', 'place=square', 13.4136, 52.522), f('Alexandria', 'place=city', 29.9, 31.2)]))).toEqual([13.4136, 52.522]);
    expect(pickPlace([])).toBeNull();
  });
});

describe('a street or a house, not a town: a place of the player’s own (trial ?try=owndoor)', () => {
  const p = (tag: string, more: Partial<PhotonFeature['properties']> = {}): PhotonFeature['properties'] => {
    const [osm_key, osm_value] = tag.split('=');
    return { osm_key, osm_value, ...more };
  };

  it('a street, a house number, a building, and whatever has a street it stands on', () => {
    expect(isDoor(p('highway=residential', { name: 'Kastanienallee' }))).toBe(true);
    expect(isDoor(p('place=house', { housenumber: '12', street: 'Kastanienallee' }))).toBe(true);
    expect(isDoor(p('building=apartments', { name: 'Haus Schwarzenberg' }))).toBe(true);
    expect(isDoor(p('shop=bakery', { name: 'Zeit für Brot', street: 'Alte Schönhauser Straße' }))).toBe(true);
    // newer answers say what they are
    expect(isDoor({ type: 'street' })).toBe(true);
    expect(isDoor({ type: 'house' })).toBe(true);
  });

  it('not a town, a part of one, a boundary, a square, a lake or a sight with no address', () => {
    for (const tag of ['place=city', 'place=town', 'place=village', 'place=suburb', 'place=neighbourhood', 'boundary=administrative', 'place=square', 'natural=water', 'man_made=tower', 'railway=station']) {
      expect(isDoor(p(tag, { name: 'x', city: 'Berlin', country: 'Germany' })), tag).toBe(false);
    }
    expect(isDoor({ type: 'city' })).toBe(false);
    expect(isDoor({})).toBe(false);
  });

  it('of the other search: a street’s rank and above', () => {
    expect(isDoorRank({ place_rank: 26 })).toBe(true);
    expect(isDoorRank({ place_rank: '30' })).toBe(true);
    expect(isDoorRank({ place_rank: 16 })).toBe(false);
    expect(isDoorRank({ place_rank: 25, category: 'place' })).toBe(false);
    expect(isDoorRank({ category: 'highway' })).toBe(true);
    expect(isDoorRank({})).toBe(false);
  });

  describe('as the search hands it on', () => {
    const answer = (json: unknown) => ({ ok: true, json: async () => json }) as Response;
    const photon = (features: PhotonFeature[]) => vi.fn(async (url: string) => (String(url).includes('photon') ? answer({ features }) : answer([])));
    afterEach(() => vi.unstubAllGlobals());

    it('a street found is a door, with where it is', async () => {
      const street: PhotonFeature = { geometry: { coordinates: [13.4094, 52.5361] }, properties: { name: 'Kastanienallee', osm_key: 'highway', osm_value: 'residential', city: 'Berlin', country: 'Germany' } };
      vi.stubGlobal('fetch', photon([street]));
      expect(await findPlace('Kastanienallee Berlin')).toEqual({ at: { lon: 13.4094, lat: 52.5361 }, name: 'Kastanienallee', where: 'Kastanienallee, Berlin, Germany', door: true });
    });

    it('a town found is not, and a city known by heart is never asked about', async () => {
      const town: PhotonFeature = { geometry: { coordinates: [9.0576, 48.5216] }, properties: { name: 'Tübingen', osm_key: 'place', osm_value: 'town', country: 'Germany' } };
      const asked = photon([town]);
      vi.stubGlobal('fetch', asked);
      const found = await findPlace('Tübingen');
      expect(found).toMatchObject({ name: 'Tübingen' });
      expect(found).not.toHaveProperty('door');
      expect(asked).toHaveBeenCalledTimes(1);
      expect(await findPlace('Berlin')).not.toHaveProperty('door');
      expect(asked).toHaveBeenCalledTimes(1);
    });

    it('where the first search is silent, the other one’s rank says it', async () => {
      const other = (rank: number) =>
        vi.fn(async (url: string) => {
          if (String(url).includes('photon')) throw new Error('busy');
          return answer([{ lat: '52.5361', lon: '13.4094', name: 'Kastanienallee', display_name: 'Kastanienallee, Berlin', place_rank: rank, category: rank >= 26 ? 'highway' : 'place' }]);
        });
      vi.stubGlobal('fetch', other(26));
      expect(await findPlace('Kastanienallee Berlin')).toMatchObject({ at: { lat: 52.5361, lon: 13.4094 }, door: true });
      vi.stubGlobal('fetch', other(16));
      expect(await findPlace('Kastanienallee Berlin')).not.toHaveProperty('door');
    });
  });
});
