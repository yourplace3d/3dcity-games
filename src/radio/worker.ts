import { type Track, sections } from './music';
import { render } from './render';
import { wav } from './wav';

self.onmessage = ({ data }: MessageEvent<{ track: Track; section: number | 'export' }>) => {
  const { track, section } = data;
  const samples = section === 'export'
    ? wav(Array.from({ length: sections }, (_, i) => render(track, i)))
    : render(track, section).buffer;
  self.postMessage(samples, { transfer: [samples] });
};
