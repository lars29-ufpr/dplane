// js/fractal-worker.js
import { computeFractalBuffer } from './fractals-engine.js?v=2.3.1';

self.onmessage = function (e) {
    const { jobId, channel, slot, params } = e.data;
    try {
        const buf32 = computeFractalBuffer(params);
        self.postMessage(
            { jobId, channel, slot, pyStart: params.pyStart, pyEnd: params.pyEnd, width: params.width, buffer: buf32.buffer },
            [buf32.buffer]
        );
    } catch (err) {
        self.postMessage({ jobId, channel, slot, error: String(err) });
    }
};
