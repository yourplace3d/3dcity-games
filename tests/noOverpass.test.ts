import { describe, expect, it } from 'vitest';
import html from '../index.html?raw';

const sources = import.meta.glob<string>('../src/**/*.{ts,js}', { query: '?raw', import: 'default', eager: true });

/**
 * The public Overpass servers are run by volunteers and are not meant for an app's players to query
 * from their browsers. The game reads its map from vector tiles; this keeps it that way.
 */
describe('no Overpass from players', () => {
  it('names no Overpass server and sends no Overpass query', () => {
    const ask = /overpass[\w.-]*\.(de|coffee|fr|ru|kumi\.systems|osm\.ch)|\/api\/interpreter|\[out:json\]/i;
    const offenders = Object.entries({ ...sources, 'index.html': html })
      .filter(([, text]) => ask.test(text))
      .map(([path]) => path);
    expect(offenders).toEqual([]);
  });
});
