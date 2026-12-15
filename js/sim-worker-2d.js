// js/sim-worker-2d.js
// dplane v3.0 — Module Web Worker para órbitas 2D e nuvens densas de atratores
import { MODELS_2D } from './models-2d.js';
import { compileCustom2D } from './custom-parser.js';

let cachedCustomKey = null;
let cachedCustomStep = null;

function resolveStepFunc(modelSpec) {
    if (!modelSpec) return null;
    if (modelSpec.isCustom) {
        const key = `${modelSpec.rawExprX || ''}||${modelSpec.rawExprY || ''}`;
        if (key !== cachedCustomKey || !cachedCustomStep) {
            cachedCustomKey = key;
            cachedCustomStep = compileCustom2D(modelSpec.rawExprX, modelSpec.rawExprY).step;
        }
        return cachedCustomStep;
    }
    const found = MODELS_2D.find(m => m.id === modelSpec.id);
    return found ? found.step : null;
}

self.onmessage = (e) => {
    const msg = e.data;
    if (!msg || msg.type !== 'RUN_ORBITS_2D') return;

    const { jobId, modelSpec, params, orbits, iterations } = msg.payload;

    try {
        const stepFunc = resolveStepFunc(modelSpec);
        if (!stepFunc) {
            throw new Error(`Modelo 2D desconhecido: ${modelSpec && modelSpec.id}`);
        }

        const orbitList = Array.isArray(orbits) ? orbits : [];
        const perOrbitBudget = Math.max(200, Math.floor(iterations / Math.max(1, orbitList.length)));
        const buffers = [];
        const transfers = [];

        for (let idx = 0; idx < orbitList.length; idx++) {
            const orb = orbitList[idx];
            let x = orb.x0;
            let y = orb.y0;

            const coords = new Float32Array((perOrbitBudget + 1) * 2);
            coords[0] = x;
            coords[1] = y;
            let count = 1;

            for (let i = 0; i < perOrbitBudget; i++) {
                const next = stepFunc(x, y, params);
                x = next.x;
                y = next.y;
                if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > 1e6 || Math.abs(y) > 1e6) {
                    break;
                }
                const pos = count * 2;
                coords[pos] = x;
                coords[pos + 1] = y;
                count++;
            }

            const outBuf = coords.subarray(0, count * 2).slice().buffer;
            buffers.push(outBuf);
            transfers.push(outBuf);
        }

        self.postMessage(
            { type: 'ORBITS_2D_DONE', jobId, buffers },
            transfers
        );
    } catch (err) {
        self.postMessage({
            type: 'ORBITS_2D_ERROR',
            jobId,
            error: err && err.message ? err.message : String(err)
        });
    }
};
