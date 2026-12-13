/**
 * Where the files beside the game lie (`roofs/`, `landcover/`). The game's own page is beside them; the
 * corner page (`public/corner/`) is one folder down and says so before it loads a map.
 */
let base: string = import.meta.env?.BASE_URL ?? './';

export const assetBase = (): string => base;

export function setAssetBase(b: string): void {
  base = b.endsWith('/') ? b : b + '/';
}
