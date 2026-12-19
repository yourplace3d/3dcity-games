// Run with node tools/company-model.mjs. No telemetry or online storage.
import { createServer } from 'vite';
const server = await createServer({
  server: { middlewareMode: true, hmr: false, ws: false },
  appType: 'custom',
  logLevel: 'error',
});
try {
  const { tripPay, teamLimit } = await server.ssrLoadModule('/src/game/staff.ts');
  const { FEE } = await server.ssrLoadModule('/src/game/garage.ts');
  const { upkeepShare } = await server.ssrLoadModule('/src/game/homes.ts');
  const { managedShare, wages } = await server.ssrLoadModule('/src/game/company.ts');
  const { jobCash } = await server.ssrLoadModule('/src/game/services.ts');
  // Assumptions only. No user identifiers, no live metrics.
  const base = 150,
    manualSeconds = 100,
    returnSeconds = 60,
    rent = 180;
  const rows = [];
  for (const [homes, drivers, cars, team] of [
    [0, 0, 0, 0],
    [1, 0, 1, 0],
    [1, 1, 1, 0],
    [3, 3, 3, 0],
    [5, 3, 4, 1],
    [12, 4, 5, 3],
  ]) {
    for (const minutes of [5, 60]) {
      const gross =
        drivers * (1 + Math.floor((60 * minutes - manualSeconds) / (manualSeconds + returnSeconds))) * tripPay({ pay: base });
      const manual = Math.floor((60 * minutes) / manualSeconds) * jobCash(base);
      const property = Math.round(rent * managedShare(upkeepShare(homes, 1), team)) * homes - wages[team];
      const tier = homes >= 12 ? 3 : homes >= 5 ? 2 : 1;
      const staff = Math.min(teamLimit(tier), gross),
        parking = FEE * (cars - drivers);
      rows.push({ homes, drivers, minutes, tier, manual, property, staff, parking, total: manual + property + staff - parking });
    }
  }
  console.table(rows);
  // One driver, no personal bonuses, no rent. Each staff round includes an empty return.
  const fares = [];
  for (const [pay, out, back] of [
    [90, 60, 35],
    [150, 100, 60],
    [240, 165, 115],
  ]) {
    for (const seconds of [300, 3600]) {
      const self = Math.floor(seconds / out) * jobCash(pay);
      const n = seconds < out ? 0 : 1 + Math.floor((seconds - out) / (out + back));
      const driver = Math.min(teamLimit(), n * tripPay({ pay }));
      fares.push({ pay, out, back, minutes: seconds / 60, self, driver });
      if (driver >= self) throw Error('Check the driving incentive');
    }
  }
  console.table(fares);
  console.log('After three days away, one idle parked car and one working car, at two homes, before the next shift');
  console.table([{ rent: Math.round(rent * upkeepShare(2, 1)) * 2, parking: FEE, driver: 0, backPay: 0 }]);
} finally {
  await server.close();
}
