import { constructRoofs, type RoofJob } from './roofJob';

self.onmessage = ({ data }: MessageEvent<RoofJob>) => {
  const result = constructRoofs(data);
  const transfer: Transferable[] = [];
  if (result?.buffers) for (const value of Object.values(result.buffers)) {
    if (ArrayBuffer.isView(value)) transfer.push(value.buffer as ArrayBuffer);
  }
  self.postMessage(result, { transfer });
};
