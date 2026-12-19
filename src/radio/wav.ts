import { rate } from './music';

/** PCM, mono, signed 16-bit. Only an explicit export assembles the entire song. */
export function wav(parts: Float32Array[]): ArrayBuffer {
  const size = parts.reduce((bytes, part) => bytes + part.length * 2, 0);
  const buffer = new ArrayBuffer(44 + size);
  const view = new DataView(buffer);
  const write = (at: number, tag: string) => {
    for (let i = 0; i < tag.length; i++) view.setUint8(at + i, tag.charCodeAt(i));
  };
  write(0, 'RIFF');
  view.setUint32(4, size + 36, true);
  write(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  write(36, 'data');
  view.setUint32(40, size, true);
  let offset = 44;
  for (const part of parts) {
    for (const v of part) {
      view.setInt16(offset, Math.round(32767 * v), true);
      offset += 2;
    }
  }
  return buffer;
}
