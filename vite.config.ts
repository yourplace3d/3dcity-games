import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { CITY_LIST } from './src/places';

/**
 * A preview build (VITE_PREVIEW=pr-12, set by .github/workflows/preview.yml) gets a store of its own
 * in the browser, put in before the game runs. A normal build is not changed by this.
 */
function previewStorage(): Plugin {
  const name = process.env.VITE_PREVIEW;
  return {
    name: 'preview-storage',
    transformIndexHtml() {
      if (!name) {
        // the live game: takes along the progress a browser had on the old address (tools/carry-in.js)
        const carry = readFileSync(new URL('./tools/carry-in.js', import.meta.url), 'utf8');
        return [{ tag: 'script', children: carry, injectTo: 'head-prepend' }];
      }
      const code = readFileSync(new URL('./tools/preview-storage.js', import.meta.url), 'utf8').replace('__PREVIEW__', JSON.stringify(name));
      return [
        { tag: 'script', children: code, injectTo: 'head-prepend' },
        // a preview is a copy of the game for checking a change: search engines leave it out
        { tag: 'meta', attrs: { name: 'robots', content: 'noindex' }, injectTo: 'head-prepend' },
      ];
    },
  };
}


const HOME = 'https://mindmacher.com/3da/';
/** "São Paulo" → "sao-paulo": the folder of a city's page. */
export const citySlug = (name: string): string =>
  name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

/**
 * A page of its own for each well-known city (dist/hamburg/index.html …), so that a search for
 * "drive Hamburg 3D" can find one: its own title, description, address and a few lines of text,
 * and the game starts in that city (`data-city`, read in main.ts). The page is the game's own,
 * with `<base href="../">` so it finds the same files. Also: the list of city links on the start
 * screen, and the sitemap. Not in a build baked for one place.
 */
function cityPages(): Plugin {
  if (process.env.VITE_BAKED_AT) return { name: 'city-pages' };
  const links = CITY_LIST.map((c) => `<a href="${citySlug(c.name)}/">${esc(c.name)}</a>`).join(' · ');
  return {
    name: 'city-pages',
    transformIndexHtml(html) {
      return html.replace('<!--city-links-->', `<b data-t="cityLinks">Drive a city:</b> ${links}`);
    },
    // once the page is written: its final form, with the built file names in it
    writeBundle(options) {
      const dir = options.dir ?? 'dist';
      const html = readFileSync(join(dir, 'index.html'), 'utf8');
      const put = (file: string, text: string) => {
        mkdirSync(join(dir, file, '..'), { recursive: true });
        writeFileSync(join(dir, file), text);
      };
      for (const { name } of CITY_LIST) {
        const slug = citySlug(name);
        const n = esc(name);
        const url = `${HOME}${slug}/`;
        const title = `Drive ${n} in 3D: free driving game in your browser | 3DA`;
        const desc = `Drive the real streets of ${n} in 3D, free in your browser: borrow cars, run deliveries against the clock, challenge friends and lose the police. No download.`;
        const intro =
          `<p id="city-intro"><b>${n} in 3D.</b> Every street and building of ${n} comes from OpenStreetMap, ` +
          `so you drive the real city: find a car, run deliveries across town and see the sights from above.</p>`;
        const out = html
          .replace('<head>', '<head>\n    <base href="../" />')
          .replace('<html lang="en">', `<html lang="en" data-city="${n}">`)
          .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
          .replace(/(<meta name="description" content=")[^"]*/, `$1${desc}`)
          .replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`)
          .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`)
          .replace(/(<meta property="og:title" content=")[^"]*/, `$1Drive ${n} in 3D · 3DA`)
          .replace(/(<meta property="og:description" content=")[^"]*/, `$1Borrow a car in ${n}. A top-down driving game on the real 3D map of the city.`)
          .replace(/(<p class="tag"[^>]*>[^<]*<\/p>)/, `$1\n        ${intro}`);
        put(`${slug}/index.html`, out);
      }
      const urls = [HOME, ...CITY_LIST.map((c) => `${HOME}${citySlug(c.name)}/`)];
      put(
        'sitemap.xml',
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`,
      );
    },
  };
}

export default defineConfig({
  // relative base: the build works from any static host path
  base: './',
  plugins: [previewStorage(), cityPages()],
  build: { target: 'es2022', chunkSizeWarningLimit: 900 },
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
} as Parameters<typeof defineConfig>[0]);
