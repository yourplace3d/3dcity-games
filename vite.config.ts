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
    generateBundle() {
      if (!name) return;
      // Only public map captures. Keep the private chase out of the preview.
      for (const fileName of ['watch.html', 'park.mp4', 'park.jpg', 'architecture.mp4', 'architecture.jpg']) {
        const source = readFileSync(new URL('./preview-films/' + fileName, import.meta.url));
        this.emitFile({ type: 'asset', fileName, source });
      }
    },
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
    // The listening room, graphics comparison and drive test ship only in test builds.
    ...(process.env.VITE_PREVIEW ? { rolldownOptions: { input: ['index.html', 'radio.html', 'trees.html', 'benchmark.html', 'geometry-lab.html', 'showcase.html', 'berlin.html', 'park.html'] } } : {}),
  },
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
} as Parameters<typeof defineConfig>[0]);
