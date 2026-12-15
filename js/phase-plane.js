// js/phase-plane.js
// dplane v3.0 — Plano de Fases 2D assíncrono via Module Web Worker
import { getPlotTheme, currentPlotThemeId } from './theme.js';

const MULTI_ORBIT_PALETTES = [
    ['rgba(203, 213, 225, 0.5)', 'rgba(59, 130, 246, 0.6)', 'rgba(34, 211, 238, 0.5)', 'rgba(125, 211, 252, 0.26)'],
    ['rgba(254, 202, 202, 0.5)', 'rgba(239, 68, 68, 0.6)', 'rgba(249, 115, 22, 0.5)', 'rgba(251, 146, 60, 0.28)'],
    ['rgba(167, 243, 208, 0.5)', 'rgba(16, 185, 129, 0.6)', 'rgba(52, 211, 153, 0.5)', 'rgba(110, 231, 183, 0.28)'],
    ['rgba(233, 213, 255, 0.5)', 'rgba(168, 85, 247, 0.6)', 'rgba(217, 70, 239, 0.5)', 'rgba(232, 121, 249, 0.28)'],
    ['rgba(254, 240, 138, 0.5)', 'rgba(234, 179, 8, 0.6)', 'rgba(245, 158, 11, 0.5)', 'rgba(252, 211, 77, 0.28)']
];

export class PhasePlanePlot {
    constructor(canvas, viewport) {
        this.canvas = canvas;
        this.viewport = viewport;
        this.ctx = viewport.ctx;
        this.animationId = null;
        this.fixedPoints = [];
        this.cyclePoints = [];
        this.temporalGradient = true;
        this.renderGeneration = 0;

        this.worker = null;
        this.workerAvailable = false;
        this._initWorker();
    }

    _initWorker() {
        if (typeof Worker === 'undefined') return;
        try {
            const workerUrl = new URL('./sim-worker-2d.js?v=3.0', import.meta.url);
            this.worker = new Worker(workerUrl, { type: 'module' });
            this.workerAvailable = true;
        } catch (err) {
            console.warn('[PhasePlanePlot] Fallback síncrono ativado:', err);
            this.worker = null;
            this.workerAvailable = false;
        }
    }

    setFixedPoints(points) {
        this.fixedPoints = points || [];
    }

    setCyclePoints(points) {
        this.cyclePoints = points || [];
    }

    setTemporalGradient(enabled) {
        this.temporalGradient = Boolean(enabled);
    }

    getTemporalColors() {
        const isLight = currentPlotThemeId === 'white' || currentPlotThemeId === 'neutral';
        if (isLight) {
            return [
                'rgba(100, 116, 139, 0.55)',
                'rgba(37, 99, 235, 0.62)',
                'rgba(8, 145, 178, 0.62)',
                'rgba(30, 27, 75, 0.88)'
            ];
        }
        return [
            'rgba(148, 163, 184, 0.55)',
            'rgba(59, 130, 246, 0.65)',
            'rgba(34, 211, 238, 0.68)',
            'rgba(248, 250, 252, 0.90)'
        ];
    }

    drawBaseAxesAndSeeds(orbitList) {
        this.viewport.clear();
        this.viewport.drawAxes('x', 'y');

        const ctx = this.ctx;
        const vp = this.viewport;
        const theme = getPlotTheme();

        const originY = vp.toScreenY(0);
        const xAxisY = Math.max(vp.padding.top, Math.min(vp.height - vp.padding.bottom, originY));

        const originX = vp.toScreenX(0);
        const yAxisX = Math.max(vp.padding.left, Math.min(vp.width - vp.padding.right, originX));

        ctx.fillStyle = theme.axisText;
        ctx.font = '12px sans-serif';

        ctx.textAlign = 'left';
        ctx.textBaseline = (xAxisY > vp.height / 2) ? 'bottom' : 'top';
        const yOffset = (xAxisY > vp.height / 2) ? -8 : 8;

        ctx.fillText(vp.xMin.toFixed(2), 10, xAxisY + yOffset);
        ctx.textAlign = 'right';
        ctx.fillText(vp.xMax.toFixed(2), vp.width - 10, xAxisY + yOffset);

        ctx.textAlign = (yAxisX > vp.width / 2) ? 'right' : 'left';
        ctx.textBaseline = 'top';
        const xOffset = (yAxisX > vp.width / 2) ? -8 : 8;

        ctx.fillText(vp.yMax.toFixed(2), yAxisX + xOffset, 10);
        ctx.textBaseline = 'bottom';
        ctx.fillText(vp.yMin.toFixed(2), yAxisX + xOffset, vp.height - 10);

        orbitList.forEach((orb, idx) => {
            const sx0 = vp.toScreenX(orb.x0);
            const sy0 = vp.toScreenY(orb.y0);
            if (sx0 >= 0 && sx0 <= vp.width && sy0 >= 0 && sy0 <= vp.height) {
                ctx.save();
                ctx.beginPath();
                ctx.arc(sx0, sy0, 3.5, 0, 2 * Math.PI);
                ctx.strokeStyle = idx === 0 ? theme.primaryCurve : MULTI_ORBIT_PALETTES[idx % MULTI_ORBIT_PALETTES.length][1];
                ctx.lineWidth = 1.5;
                ctx.stroke();
                ctx.restore();
            }
        });
    }

    drawOverlays() {
        const ctx = this.ctx;
        const vp = this.viewport;
        const theme = getPlotTheme();

        if (this.cyclePoints && this.cyclePoints.length > 0 && this.cyclePoints.length <= 16) {
            ctx.save();
            this.cyclePoints.forEach((pt, idx) => {
                const sx = vp.toScreenX(pt.x);
                const sy = vp.toScreenY(pt.y);
                if (sx < 0 || sx > vp.width || sy < 0 || sy > vp.height) return;

                ctx.beginPath();
                ctx.moveTo(sx, sy - 6.5);
                ctx.lineTo(sx + 6.5, sy);
                ctx.lineTo(sx, sy + 6.5);
                ctx.lineTo(sx - 6.5, sy);
                ctx.closePath();
                ctx.fillStyle = '#facc15';
                ctx.fill();
                ctx.lineWidth = 1.6;
                ctx.strokeStyle = theme.pointStroke;
                ctx.stroke();

                if (this.cyclePoints.length <= 8) {
                    ctx.font = 'bold 10px monospace';
                    ctx.fillStyle = theme.axisText;
                    ctx.textAlign = 'left';
                    ctx.textBaseline = 'bottom';
                    ctx.fillText(`P${idx + 1}`, sx + 7, sy - 4);
                }
            });
            ctx.restore();
        }

        if (this.fixedPoints && this.fixedPoints.length > 0) {
            ctx.save();
            this.fixedPoints.forEach((pt) => {
                const sx = vp.toScreenX(pt.x);
                const sy = vp.toScreenY(pt.y);
                if (sx < 0 || sx > vp.width || sy < 0 || sy > vp.height) return;

                ctx.beginPath();
                ctx.arc(sx, sy, 5.5, 0, 2 * Math.PI);
                ctx.fillStyle = pt.color || '#10b981';
                ctx.fill();
                ctx.lineWidth = 2;
                ctx.strokeStyle = theme.pointStroke;
                ctx.stroke();
            });
            ctx.restore();
        }
    }

    render(stepFunc, params, orbits, iterations = 50000, modelSpec = null) {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        const generation = ++this.renderGeneration;
        const orbitList = Array.isArray(orbits) ? orbits : [{ x0: orbits.x0, y0: orbits.y0 }];

        if (!this.workerAvailable || !this.worker || !modelSpec) {
            this._renderSync(stepFunc, params, orbitList, iterations);
            return;
        }

        this.drawBaseAxesAndSeeds(orbitList);
        this.drawOverlays();

        const onMsg = (e) => {
            const msg = e.data;
            if (!msg || msg.jobId !== generation) return;
            this.worker.removeEventListener('message', onMsg);

            if (generation !== this.renderGeneration) return;
            if (msg.type === 'ORBITS_2D_ERROR' || !msg.buffers) {
                this._renderSync(stepFunc, params, orbitList, iterations);
                return;
            }

            const orbitArrays = msg.buffers.map(buf => new Float32Array(buf));
            this._paintComputedOrbits(orbitArrays, generation);
        };

        this.worker.addEventListener('message', onMsg);
        this.worker.postMessage({
            type: 'RUN_ORBITS_2D',
            payload: {
                jobId: generation,
                modelSpec,
                params: { ...params },
                orbits: orbitList.map(o => ({ x0: o.x0, y0: o.y0 })),
                iterations
            }
        });
    }

    _paintComputedOrbits(orbitArrays, generation) {
        if (generation !== this.renderGeneration) return;

        const ctx = this.ctx;
        const vp = this.viewport;
        const theme = getPlotTheme();

        // 1. Traço transiente inicial (primeiros 80 passos)
        orbitArrays.forEach((coords, idx) => {
            const totalPts = Math.floor(coords.length / 2);
            if (totalPts < 2) return;

            ctx.beginPath();
            ctx.strokeStyle = this.temporalGradient ? this.getTemporalColors()[0] : theme.transientStroke;
            ctx.lineWidth = 1;
            ctx.moveTo(vp.toScreenX(coords[0]), vp.toScreenY(coords[1]));

            const transientLimit = Math.min(81, totalPts);
            for (let i = 1; i < transientLimit; i++) {
                const wx = coords[i * 2];
                const wy = coords[i * 2 + 1];
                if (Math.abs(wx) > 1e4 || Math.abs(wy) > 1e4) break;
                ctx.lineTo(vp.toScreenX(wx), vp.toScreenY(wy));
            }
            ctx.stroke();
        });

        // 2. Pinta todos os pontos computados em lotes de 60 FPS sem bloquear a UI
        const states = orbitArrays.map((coords, idx) => {
            const totalPts = Math.floor(coords.length / 2);
            const palette = (idx === 0)
                ? (this.temporalGradient ? this.getTemporalColors() : theme.phaseBands)
                : MULTI_ORBIT_PALETTES[idx % MULTI_ORBIT_PALETTES.length];
            return {
                coords,
                totalPts,
                cursor: Math.min(81, totalPts),
                palette,
                useTemporal: (idx === 0 && this.temporalGradient)
            };
        });

        const drawBatch = () => {
            if (generation !== this.renderGeneration) return;

            const batchSize = Math.max(1200, Math.floor(6000 / Math.max(1, states.length)));
            const buckets = new Map();
            let anyActive = false;

            for (const st of states) {
                if (st.cursor >= st.totalPts) continue;
                anyActive = true;

                const end = Math.min(st.totalPts, st.cursor + batchSize);
                const denom = Math.max(1, st.totalPts - 1);

                for (let i = st.cursor; i < end; i++) {
                    const sx = vp.toScreenX(st.coords[i * 2]);
                    const sy = vp.toScreenY(st.coords[i * 2 + 1]);

                    if (sx >= 0 && sx <= vp.width && sy >= 0 && sy <= vp.height) {
                        let style;
                        if (st.useTemporal) {
                            const frac = i / denom;
                            style = frac <= 0.04 ? st.palette[0]
                                : (frac <= 0.35 ? st.palette[1]
                                : (frac <= 0.85 ? st.palette[2] : st.palette[3]));
                        } else {
                            style = i <= 100 ? st.palette[0]
                                : (i <= 1000 ? st.palette[1]
                                : (i <= 5000 ? st.palette[2] : st.palette[3]));
                        }
                        if (!buckets.has(style)) buckets.set(style, []);
                        buckets.get(style).push(sx, sy);
                    }
                }
                st.cursor = end;
            }

            for (const [style, pts] of buckets.entries()) {
                ctx.fillStyle = style;
                for (let j = 0; j < pts.length; j += 2) {
                    ctx.fillRect(pts[j], pts[j + 1], 1.15, 1.15);
                }
            }

            if (anyActive) {
                this.animationId = requestAnimationFrame(drawBatch);
            } else {
                this.animationId = null;
                this.drawOverlays();
            }
        };

        drawBatch();
    }

    _renderSync(stepFunc, params, orbitList, iterations = 50000) {
        this.drawBaseAxesAndSeeds(orbitList);
        const ctx = this.ctx;
        const vp = this.viewport;
        const theme = getPlotTheme();
        const perOrbitBudget = Math.max(200, Math.floor(iterations / Math.max(1, orbitList.length)));

        const states = orbitList.map((orb, idx) => {
            let x = orb.x0;
            let y = orb.y0;
            let iter = 0;

            ctx.beginPath();
            ctx.strokeStyle = this.temporalGradient ? this.getTemporalColors()[0] : theme.transientStroke;
            ctx.lineWidth = 1;
            ctx.moveTo(vp.toScreenX(x), vp.toScreenY(y));

            const transientSteps = Math.min(80, iterations);
            for (let i = 0; i < transientSteps; i++) {
                const next = stepFunc(x, y, params);
                x = next.x;
                y = next.y;
                if (!isFinite(x) || !isFinite(y) || Math.abs(x) > 1e4 || Math.abs(y) > 1e4) break;
                ctx.lineTo(vp.toScreenX(x), vp.toScreenY(y));
                iter++;
            }
            ctx.stroke();

            const palette = (idx === 0)
                ? (this.temporalGradient ? this.getTemporalColors() : theme.phaseBands)
                : MULTI_ORBIT_PALETTES[idx % MULTI_ORBIT_PALETTES.length];
            return { x, y, iter, palette, useTemporal: (idx === 0 && this.temporalGradient), done: false };
        });

        this.drawOverlays();

        const drawBatch = () => {
            const batchSize = Math.max(300, Math.floor(1400 / Math.max(1, states.length)));
            const buckets = new Map();
            let anyActive = false;

            for (const st of states) {
                if (st.done || st.iter >= perOrbitBudget) {
                    st.done = true;
                    continue;
                }
                anyActive = true;

                for (let i = 0; i < batchSize && st.iter < perOrbitBudget; i++) {
                    const next = stepFunc(st.x, st.y, params);
                    st.x = next.x;
                    st.y = next.y;
                    st.iter++;

                    if (!isFinite(st.x) || !isFinite(st.y) || Math.abs(st.x) > 1e6 || Math.abs(st.y) > 1e6) {
                        st.done = true;
                        break;
                    }

                    const sx = vp.toScreenX(st.x);
                    const sy = vp.toScreenY(st.y);

                    if (sx >= 0 && sx <= vp.width && sy >= 0 && sy <= vp.height) {
                        let style;
                        if (st.useTemporal) {
                            const frac = st.iter / perOrbitBudget;
                            style = frac <= 0.04 ? st.palette[0]
                                : (frac <= 0.35 ? st.palette[1]
                                : (frac <= 0.85 ? st.palette[2] : st.palette[3]));
                        } else {
                            style = st.iter <= 100 ? st.palette[0]
                                : (st.iter <= 1000 ? st.palette[1]
                                : (st.iter <= 5000 ? st.palette[2] : st.palette[3]));
                        }
                        if (!buckets.has(style)) buckets.set(style, []);
                        buckets.get(style).push(sx, sy);
                    }
                }
            }

            for (const [style, coords] of buckets.entries()) {
                ctx.fillStyle = style;
                for (let j = 0; j < coords.length; j += 2) {
                    ctx.fillRect(coords[j], coords[j + 1], 1.15, 1.15);
                }
            }

            if (anyActive) {
                this.animationId = requestAnimationFrame(drawBatch);
            } else {
                this.drawOverlays();
            }
        };

        drawBatch();
    }
}
