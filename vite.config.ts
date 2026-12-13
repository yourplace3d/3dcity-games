import { readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';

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

export default defineConfig({
  // relative base: the build works from any static host path
  base: './',
  plugins: [previewStorage()],
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      // the game, and 3DA for the corner page (`src/corner/engine.ts`): a file of its own with a name that
      // stays, `corner/3da.js`, beside `public/corner/index.html`, which loads it only when 3DA is asked for
      input: { index: 'index.html', corner3da: 'src/corner/engine.ts' },
      output: { entryFileNames: (chunk) => (chunk.name === 'corner3da' ? 'corner/3da.js' : 'assets/[name]-[hash].js') },
    },
  },
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
} as Parameters<typeof defineConfig>[0]);
