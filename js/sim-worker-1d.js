// js/sim-worker-1d.js
// dplane v3.0 — Web Worker paralelo para Diagrama de Bifurcação e varreduras 1D
import { compile1DFunction } from './math-engine.js';

let cachedFormula = null;
let cachedFn = null;

function getCompiled(formulaStr) {
    if (formulaStr !== cachedFormula || !cachedFn) {
        cachedFormula = formulaStr;
        cachedFn = compile1DFunction(formulaStr);
    }
    return cachedFn;
}

self.onmessage = (e) => {
    const msg = e.data;
    if (!msg || msg.type !== 'RUN_BIF_SLICE') return;

    const {
        jobId,
        sliceIndex,
        formulaStr,
        params,
        paramToSweep,
        x0,
        burnIn,
        drawIterations,
        colStart,
        colEnd,
        innerLeft,
        xMin,
        xMax,
        innerWidth,
        yMin,
        yMax,
        innerTop,
        innerHeight
    } = msg.payload;

    try {
        const f = getCompiled(formulaStr);
        const cols = Math.max(0, colEnd - colStart);
        const maxPoints = cols * drawIterations;
        const points = new Float32Array(maxPoints * 2);
        let count = 0;

        const currentParams = { ...params };
        const invWidth = innerWidth > 0 ? (xMax - xMin) / innerWidth : 0;
        const ySpan = yMax - yMin;
        const invY = ySpan !== 0 ? innerHeight / ySpan : 0;

        for (let i = colStart; i < colEnd; i++) {
            const sx = innerLeft + i;
            currentParams[paramToSweep] = xMin + i * invWidth;

            let x = x0;
            for (let j = 0; j < burnIn; j++) {
                x = f(x, currentParams);
                if (!Number.isFinite(x) || Math.abs(x) > 1e6) break;
            }

            if (!Number.isFinite(x) || Math.abs(x) > 1e6) continue;

            for (let j = 0; j < drawIterations; j++) {
                x = f(x, currentParams);
                if (!Number.isFinite(x) || Math.abs(x) > 1e6) break;

                if (x >= yMin && x <= yMax) {
                    const sy = innerTop + (yMax - x) * invY;
                    const idx = count * 2;
                    points[idx] = sx;
                    points[idx + 1] = sy;
                    count++;
                }
            }
        }

        const trimmed = points.subarray(0, count * 2);
        const outBuffer = trimmed.slice().buffer;

        self.postMessage(
            { type: 'BIF_SLICE_DONE', jobId, sliceIndex, buffer: outBuffer, count },
            [outBuffer]
        );
    } catch (err) {
        self.postMessage({
            type: 'BIF_SLICE_ERROR',
            jobId,
            sliceIndex,
            error: err && err.message ? err.message : String(err)
        });
    }
};
