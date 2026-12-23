/**
 * The workshop trial's switch: `?try=works` in the address, on a pull request's preview and on the dev server
 * only. The live game never has it: there the workshop, its links and its words are not reached.
 * Read once as the page opens, before the address is tidied.
 */
import { isPreview } from './preview';

export const worksOn = (asked: string | null, preview: boolean): boolean => preview && (asked ?? '').split(',').includes('works');

export const WORKS: boolean = ((): boolean => {
  try {
    return worksOn(new URLSearchParams(location.search).get('try'), isPreview() || !!import.meta.env.DEV);
  } catch {
    return false;
  }
})();
