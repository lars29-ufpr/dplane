// js/bifurcation.js
// dplane v3.0 — Diagrama de Bifurcação multi-core via Module Web Workers
import { getPlotTheme } from './theme.js';

export class BifurcationPlot {
    constructor(canvas, viewport) {
        this.canvas = canvas;
        this.viewport = viewport;
        this.ctx = viewport.ctx;
        this.cachedImage = null;
        this.lastParamValue = null;
        this.renderGeneration = 0;

        this.workers = [];
        this.workerAvailable = false;
        this._initWorkerPool();
    }

    _initWorkerPool() {
        if (typeof Worker === 'undefined') return;
        try {
            const hw = (typeof navigator !== 'undefined' && navigator.hardwareConcurrency)
                ? navigator.hardwareConcurrency
                : 4;
            const poolSize = Math.max(1, Math.min(8, hw));
            const workerUrl = new URL('./sim-worker-1d.js?v=3.0', import.meta.url);
            for (let i = 0; i < poolSize; i++) {
                this.workers.push(new Worker(workerUrl, { type: 'module' }));
            }
            this.workerAvailable = this.workers.length > 0;
        } catch (err) {
            console.warn('[BifurcationPlot] Fallback síncrono ativado:', err);
            this.workers = [];
            this.workerAvailable = false;
        }
    }

    render(f, params, paramToSweep, x0, burnIn = 2000, drawIterations = 250, formulaStr = null) {
        const generation = ++this.renderGeneration;
        this.lastParamValue = params[paramToSweep];

        if (!this.workerAvailable || !formulaStr) {
            this._renderSync(f, params, paramToSweep, x0, burnIn, drawIterations);
            return;
        }

        const vp = this.viewport;
        const innerLeft = vp.padding.left;
        const innerRight = vp.width - vp.padding.right;
        const innerTop = vp.padding.top;
        const innerBottom = vp.height - vp.padding.bottom;
        const innerWidth = Math.max(1, Math.floor(innerRight - innerLeft));
        const innerHeight = Math.max(1, innerBottom - innerTop);
        const totalCols = innerWidth + 1;

        const numSlices = Math.min(this.workers.length, totalCols);
        const sliceSize = Math.ceil(totalCols / numSlices);

        // Prepara quadro base limpo com eixos imediatamente (sem congelar a UI)
        this.viewport.clear();
        this.drawAxesAndTicks(paramToSweep);
        this.cachedImage = this.ctx.getImageData(0, 0, vp.canvas.width, vp.canvas.height);
        this.drawParamIndicator(this.lastParamValue);

        let completedSlices = 0;
        const sliceBuffers = new Array(numSlices);

        const paintAllSlices = () => {
            if (generation !== this.renderGeneration) return;

            this.viewport.clear();
            this.drawAxesAndTicks(paramToSweep);

            const ctx = this.ctx;
            const theme = getPlotTheme();
            ctx.save();
            ctx.beginPath();
            ctx.rect(innerLeft, innerTop, innerRight - innerLeft, innerBottom - innerTop);
            ctx.clip();
            ctx.fillStyle = theme.bifDot;

            for (let s = 0; s < numSlices; s++) {
                const pts = sliceBuffers[s];
                if (!pts) continue;
                for (let k = 0; k < pts.length; k += 2) {
                    ctx.fillRect(pts[k], pts[k + 1], 1.15, 1.15);
                }
            }

            ctx.restore();
            this.cachedImage = ctx.getImageData(0, 0, vp.canvas.width, vp.canvas.height);
            this.drawParamIndicator(this.lastParamValue);
        };

        for (let s = 0; s < numSlices; s++) {
            const colStart = s * sliceSize;
            const colEnd = Math.min(totalCols, colStart + sliceSize);
            if (colStart >= colEnd) {
                completedSlices++;
                continue;
            }

            const worker = this.workers[s];
            const onMsg = (e) => {
                const msg = e.data;
                if (!msg || msg.jobId !== generation || msg.sliceIndex !== s) return;
                worker.removeEventListener('message', onMsg);

                if (generation !== this.renderGeneration) return;

                if (msg.type === 'BIF_SLICE_DONE' && msg.buffer) {
                    sliceBuffers[s] = new Float32Array(msg.buffer);
                }
                completedSlices++;
                if (completedSlices >= numSlices) {
                    paintAllSlices();
                }
            };

            worker.addEventListener('message', onMsg);
            worker.postMessage({
                type: 'RUN_BIF_SLICE',
                payload: {
                    jobId: generation,
                    sliceIndex: s,
                    formulaStr,
                    params: { ...params },
                    paramToSweep,
                    x0,
                    burnIn,
                    drawIterations,
                    colStart,
                    colEnd,
                    innerLeft,
                    xMin: vp.xMin,
                    xMax: vp.xMax,
                    innerWidth,
                    yMin: vp.yMin,
                    yMax: vp.yMax,
                    innerTop,
                    innerHeight
                }
            });
        }
    }

    _renderSync(f, params, paramToSweep, x0, burnIn = 2000, drawIterations = 250) {
        this.viewport.clear();

        const ctx = this.ctx;
        const vp = this.viewport;
        const theme = getPlotTheme();
        const innerLeft = vp.padding.left;
        const innerRight = vp.width - vp.padding.right;
        const innerTop = vp.padding.top;
        const innerBottom = vp.height - vp.padding.bottom;
        const innerWidth = Math.max(1, Math.floor(innerRight - innerLeft));

        this.drawAxesAndTicks(paramToSweep);

        ctx.save();
        ctx.beginPath();
        ctx.rect(innerLeft, innerTop, innerRight - innerLeft, innerBottom - innerTop);
        ctx.clip();

        ctx.fillStyle = theme.bifDot;

        for (let i = 0; i <= innerWidth; i++) {
            const sx = innerLeft + i;
            const paramValue = vp.toWorldX(sx);
            const currentParams = { ...params };
            currentParams[paramToSweep] = paramValue;

            let x = x0;
            for (let j = 0; j < burnIn; j++) {
                x = f(x, currentParams);
                if (!isFinite(x) || Math.abs(x) > 1e6) break;
            }

            if (!isFinite(x) || Math.abs(x) > 1e6) continue;

            for (let j = 0; j < drawIterations; j++) {
                x = f(x, currentParams);
                if (!isFinite(x) || Math.abs(x) > 1e6) break;

                if (x >= vp.yMin && x <= vp.yMax) {
                    const sy = vp.toScreenY(x);
                    ctx.fillRect(sx, sy, 1.15, 1.15);
                }
            }
        }

        ctx.restore();

        this.cachedImage = ctx.getImageData(0, 0, vp.canvas.width, vp.canvas.height);
        this.lastParamValue = params[paramToSweep];
        this.drawParamIndicator(this.lastParamValue);
    }

    drawAxesAndTicks(paramLabel = 'p') {
        const ctx = this.ctx;
        const vp = this.viewport;
        const theme = getPlotTheme();
        const left = vp.padding.left;
        const right = vp.width - vp.padding.right;
        const top = vp.padding.top;
        const bottom = vp.height - vp.padding.bottom;

        ctx.save();
        ctx.strokeStyle = theme.axis;
        ctx.fillStyle = theme.axisText;
        ctx.lineWidth = 1;
        ctx.font = '11px monospace';

        ctx.strokeRect(left, top, right - left, bottom - top);

        const ticks = 5;
        const rangeX = vp.xMax - vp.xMin;
        const rangeY = vp.yMax - vp.yMin;
        const decX = rangeX < 0.05 ? 4 : (rangeX < 0.5 ? 3 : 2);
        const decY = rangeY < 0.05 ? 4 : (rangeY < 0.5 ? 3 : 2);

        ctx.textAlign = 'center';
        for (let k = 0; k <= ticks; k++) {
            const frac = k / ticks;
            const px = left + frac * (right - left);
            const valX = vp.xMin + frac * rangeX;

            ctx.beginPath();
            ctx.moveTo(px, bottom);
            ctx.lineTo(px, bottom + 4);
            ctx.stroke();

            ctx.fillText(valX.toFixed(decX), px, bottom + 16);
        }

        ctx.fillStyle = theme.axisLabel;
        ctx.fillText(paramLabel, (left + right) / 2, bottom + 32);

        ctx.fillStyle = theme.axisText;
        ctx.textAlign = 'right';
        for (let k = 0; k <= ticks; k++) {
            const frac = k / ticks;
            const py = bottom - frac * (bottom - top);
            const valY = vp.yMin + frac * rangeY;

            ctx.beginPath();
            ctx.moveTo(left - 4, py);
            ctx.lineTo(left, py);
            ctx.stroke();

            ctx.fillText(valY.toFixed(decY), left - 7, py + 4);
        }

        ctx.restore();
    }

    restoreBaseImage() {
        if (!this.cachedImage) return false;
        this.ctx.putImageData(this.cachedImage, 0, 0);
        return true;
    }

    drawParamIndicator(paramValue) {
        if (paramValue !== undefined && paramValue !== null) {
            this.lastParamValue = paramValue;
        }
        if (!this.restoreBaseImage()) return;

        const ctx = this.ctx;
        const vp = this.viewport;
        const theme = getPlotTheme();
        const sx = vp.toScreenX(this.lastParamValue);
        const left = vp.padding.left;
        const right = vp.width - vp.padding.right;

        if (sx >= left && sx <= right) {
            ctx.save();
            ctx.beginPath();
            ctx.strokeStyle = theme.secondaryCurve;
            ctx.lineWidth = 1.5;
            ctx.setLineDash([5, 5]);
            ctx.moveTo(sx, vp.padding.top);
            ctx.lineTo(sx, vp.height - vp.padding.bottom);
            ctx.stroke();
            ctx.restore();
        }
    }

    drawSelectionBox(x1, y1, x2, y2) {
        this.drawParamIndicator(this.lastParamValue);
        const ctx = this.ctx;
        const left = Math.min(x1, x2);
        const top = Math.min(y1, y2);
        const w = Math.abs(x2 - x1);
        const h = Math.abs(y2 - y1);

        ctx.save();
        ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 3]);
        ctx.fillRect(left, top, w, h);
        ctx.strokeRect(left, top, w, h);
        ctx.restore();
    }
}
