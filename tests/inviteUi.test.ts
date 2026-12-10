import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// what the card counts, kept here instead of sent
const counted: Array<[string, string]> = [];
vi.mock('../src/linkCount', () => ({ countPlay: (kind: string, detail = '') => void counted.push([kind, detail]) }));
// an address is looked up without asking any service: Nuremberg is where it is
vi.mock('../src/places', () => ({ findPlace: async () => ({ at: { lat: 49.4521, lon: 11.0767 }, name: 'Nuremberg' }) }));

/** A stand-in for one of the card's elements. */
class El {
  value = '';
  textContent = '';
  hidden = true;
  href = '';
  dataset: Record<string, string> = {};
  on: Record<string, (e: { preventDefault: () => void }) => void> = {};
  classList = { toggle: () => undefined };
  addEventListener(ev: string, f: (e: { preventDefault: () => void }) => void): void {
    this.on[ev] = f;
  }
  focus(): void {}
  select(): void {}
  blur(): void {}
}
const els = new Map<string, El>();
const el = (id: string): El => {
  let e = els.get(id);
  if (!e) els.set(id, (e = new El()));
  return e;
};

beforeEach(() => {
  counted.length = 0;
  vi.stubGlobal('document', { getElementById: el, activeElement: null });
  vi.stubGlobal('location', { protocol: 'https:', origin: 'https://example.test', pathname: '/3da/', search: '', hash: '' });
});
afterEach(async () => {
  // the card puts the cursor into its first field a moment after it opens (50 ms): that is let pass while the
  // page is still here, else it ran after the test with no `document` left (seen as "Unhandled Errors" in a check
  // on GitHub, 10 December 2026, where the tests ran slowly enough for it to be caught)
  await new Promise((r) => setTimeout(r, 70));
  vi.unstubAllGlobals();
});

/** The card's "Make the link", and the lookup (if any) done. */
async function make(): Promise<void> {
  el('maker-form').on.submit({ preventDefault: () => undefined });
  await new Promise((r) => setTimeout(r, 0));
}

describe('the Christmas wish card counts the links made (`xmas-made`)', () => {
  it('without an address: the friend starts where the sender is, and the link is counted', async () => {
    const { openMaker } = await import('../src/inviteUi');
    openMaker('xmas', () => undefined, { here: { lat: 49.4521, lon: 11.0767 }, from: 'Adam' });
    el('maker-name').value = 'Anna';
    await make();
    expect(el('maker-link').value).toContain('?xmas=Anna&from=Adam#49.45210,11.07670');
    expect(counted).toEqual([['invite', 'xmas-made']]);
  });

  it('with an address: the friend starts near it, and the link is counted', async () => {
    const { openMaker } = await import('../src/inviteUi');
    openMaker('xmas', () => undefined, { here: { lat: 52.52, lon: 13.405 }, from: 'Adam' });
    el('maker-name').value = 'Anna';
    el('maker-address').value = 'Nuremberg';
    await make();
    expect(el('maker-link').value).toContain('home=1');
    expect(counted).toEqual([['invite', 'xmas-made']]);
  });

  it('with nowhere to start them yet (no address, no place played): no link, nothing counted', async () => {
    const { openMaker } = await import('../src/inviteUi');
    openMaker('xmas', () => undefined, { here: () => undefined });
    el('maker-name').value = 'Anna';
    el('maker-link').value = '';
    await make();
    expect(el('maker-link').value).toBe('');
    expect(counted).toEqual([]);
  });

  it('a birthday wish is counted as before, once its address is found', async () => {
    const { openMaker } = await import('../src/inviteUi');
    openMaker('bday', () => undefined);
    el('maker-name').value = 'Anna';
    el('maker-address').value = '';
    await make();
    expect(counted).toEqual([]);
    el('maker-address').value = 'Nuremberg';
    await make();
    expect(el('maker-link').value).toContain('?bday=Anna');
    expect(counted).toEqual([['invite', 'bday-made']]);
  });
});
