import { afterEach, describe, expect, it, vi } from 'vitest';
import { crewTrial, seedAfterRun, seedCompany, teamEnabled, teamTrial } from '../src/companyTrial';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('crew release', () => {
  it('enables work with actual hires without ever seeding a live game from a preview link', () => {
    vi.stubEnv('VITE_PREVIEW', '');
    vi.stubGlobal('location', { search: '?first5&try=company,afterrun,crew,team,radio' });
    vi.stubGlobal('window', { localStorage: { teamTrial: true, crewTrial: true, temporaryTrial: true } });
    expect(teamEnabled()).toBe(true);
    expect(teamTrial()).toBe(false);
    expect(crewTrial()).toBe(false);
    expect(seedCompany({ lat: 49.45, lon: 11.07 }, 'Nuremberg')).toBe(false);
    expect(seedAfterRun()).toBe(false);
  });

  it('keeps the original crew-only test separate from the team sample', () => {
    vi.stubEnv('VITE_PREVIEW', 'pr-local');
    vi.stubGlobal('window', { localStorage: { teamTrial: false, crewTrial: true } });
    expect(teamEnabled()).toBe(false);
    vi.stubGlobal('window', { localStorage: { teamTrial: true, crewTrial: true } });
    expect(teamEnabled()).toBe(true);
  });
});
