// js/math-engine-2d.js
// Motor numérico 2D (v2.1): Jacobiana adaptativa, Espectro de Lyapunov (QR/Benettin),
// Pontos Fixos (Newton 2D com autovalores) e Detector de Ciclos Periódicos

const SQRT_EPS = 1.4901161193847656e-8; // sqrt(Number.EPSILON)

export function adaptiveEps(v) {
    return SQRT_EPS * Math.max(1.0, Math.abs(v));
}

export function numericalJacobian2D(stepFunc, x, y, params) {
    const ex = adaptiveEps(x);
    const ey = adaptiveEps(y);

    const f0 = stepFunc(x, y, params);
    const fx = stepFunc(x + ex, y, params);
    const fy = stepFunc(x, y + ey, params);

    if (!isFinite(f0.x) || !isFinite(f0.y) ||
        !isFinite(fx.x) || !isFinite(fx.y) ||
        !isFinite(fy.x) || !isFinite(fy.y)) {
        return null;
    }

    return [
        [(fx.x - f0.x) / ex, (fy.x - f0.x) / ey],
        [(fx.y - f0.y) / ex, (fy.y - f0.y) / ey]
    ];
}

/**
 * Calcula os dois expoentes de Lyapunov (lambda1, lambda2) via ortogonalização QR (Benettin)
 */
export function calculateLyapunov2D(stepFunc, x0, y0, params, transient = 300, steps = 1200) {
    let x = x0;
    let y = y0;

    for (let i = 0; i < transient; i++) {
        const next = stepFunc(x, y, params);
        x = next.x;
        y = next.y;
        if (!isFinite(x) || !isFinite(y) || Math.abs(x) > 1e6 || Math.abs(y) > 1e6) {
            return { l1: NaN, l2: NaN };
        }
    }

    let q1x = 1, q1y = 0;
    let q2x = 0, q2y = 1;
    let sum1 = 0;
    let sum2 = 0;
    let validSteps = 0;

    for (let i = 0; i < steps; i++) {
        const J = numericalJacobian2D(stepFunc, x, y, params);
        if (!J) break;

        const v1x = J[0][0] * q1x + J[0][1] * q1y;
        const v1y = J[1][0] * q1x + J[1][1] * q1y;

        let v2x = J[0][0] * q2x + J[0][1] * q2y;
        let v2y = J[1][0] * q2x + J[1][1] * q2y;

        const r11 = Math.hypot(v1x, v1y);
        if (r11 < 1e-15 || !isFinite(r11)) break;

        q1x = v1x / r11;
        q1y = v1y / r11;

        const r12 = v2x * q1x + v2y * q1y;
        v2x -= r12 * q1x;
        v2y -= r12 * q1y;

        const r22 = Math.hypot(v2x, v2y);
        if (r22 < 1e-15 || !isFinite(r22)) {
            sum1 += Math.log(r11);
            sum2 += -35;
            validSteps++;
        } else {
            q2x = v2x / r22;
            q2y = v2y / r22;
            sum1 += Math.log(r11);
            sum2 += Math.log(r22);
            validSteps++;
        }

        const next = stepFunc(x, y, params);
        x = next.x;
        y = next.y;
        if (!isFinite(x) || !isFinite(y) || Math.abs(x) > 1e6 || Math.abs(y) > 1e6) {
            return { l1: NaN, l2: NaN };
        }
    }

    if (validSteps < 50) return { l1: NaN, l2: NaN };
    return {
        l1: sum1 / validSteps,
        l2: sum2 / validSteps
    };
}

/**
 * Classifica qualitativamente o regime dinâmico a partir do espectro de Lyapunov (l1, l2)
 */
export function classifyLyapunov2D(l1, l2) {
    if (!isFinite(l1) || !isFinite(l2)) return 'divergent';
    if (l1 > 0.015 && l2 > 0.015) return 'hyperchaotic';
    if (l1 > 0.015) return 'chaotic';
    if (Math.abs(l1) <= 0.015) return 'quasiperiodic';
    return 'regular';
}

/**
 * Calcula autovalores de uma matriz 2x2 e classifica detalhadamente a estabilidade discreta
 */
export function classify2DFixedPoint(J) {
    const tr = J[0][0] + J[1][1];
    const det = J[0][0] * J[1][1] - J[0][1] * J[1][0];
    const disc = tr * tr - 4 * det;

    let mod1, mod2, eigenvalues;
    const isComplex = disc < 0;

    if (!isComplex) {
        const sq = Math.sqrt(disc);
        const l1 = (tr + sq) / 2;
        const l2 = (tr - sq) / 2;
        mod1 = Math.abs(l1);
        mod2 = Math.abs(l2);
        eigenvalues = { isComplex: false, l1, l2 };
    } else {
        const re = tr / 2;
        const im = Math.sqrt(-disc) / 2;
        const mod = Math.hypot(re, im);
        mod1 = mod;
        mod2 = mod;
        eigenvalues = { isComplex: true, re, im };
    }

    const maxMod = Math.max(mod1, mod2);
    const minMod = Math.min(mod1, mod2);
    const eps = 1e-2;

    if (Math.abs(maxMod - 1) < eps && Math.abs(minMod - 1) < eps) {
        return { type: 'center', color: '#22d3ee', mod1, mod2, eigenvalues };
    }
    if (maxMod < 1 - eps) {
        return {
            type: isComplex ? 'spiral_sink' : 'sink',
            color: '#10b981',
            mod1,
            mod2,
            eigenvalues
        };
    }
    if (minMod > 1 + eps) {
        return {
            type: isComplex ? 'spiral_source' : 'source',
            color: '#ef4444',
            mod1,
            mod2,
            eigenvalues
        };
    }
    if (minMod < 1 && maxMod > 1) {
        return { type: 'saddle', color: '#f59e0b', mod1, mod2, eigenvalues };
    }
    return { type: 'neutral', color: '#a855f7', mod1, mod2, eigenvalues };
}

/**
 * Busca pontos fixos F(x, y) = (x, y) na janela [xMin, xMax] x [yMin, yMax] via Newton-Raphson 2D
 */
export function findFixedPoints2D(stepFunc, params, xMin, xMax, yMin, yMax) {
    const found = [];
    const gridN = 8;

    for (let i = 0; i <= gridN; i++) {
        for (let j = 0; j <= gridN; j++) {
            let x = xMin + (i / gridN) * (xMax - xMin);
            let y = yMin + (j / gridN) * (yMax - yMin);

            let converged = false;
            for (let iter = 0; iter < 40; iter++) {
                const next = stepFunc(x, y, params);
                if (!isFinite(next.x) || !isFinite(next.y)) break;

                const gx = next.x - x;
                const gy = next.y - y;
                if (Math.hypot(gx, gy) < 1e-10) {
                    converged = true;
                    break;
                }

                const J = numericalJacobian2D(stepFunc, x, y, params);
                if (!J) break;

                const a = J[0][0] - 1;
                const b = J[0][1];
                const c = J[1][0];
                const d = J[1][1] - 1;
                const det = a * d - b * c;
                if (Math.abs(det) < 1e-13) break;

                const dx = (d * gx - b * gy) / det;
                const dy = (-c * gx + a * gy) / det;
                x -= dx;
                y -= dy;

                if (!isFinite(x) || !isFinite(y) || Math.abs(x) > 1e5 || Math.abs(y) > 1e5) break;
            }

            if (!converged) continue;

            const check = stepFunc(x, y, params);
            if (!isFinite(check.x) || !isFinite(check.y)) continue;
            if (Math.hypot(check.x - x, check.y - y) > 1e-6) continue;

            const padX = 0.25 * (xMax - xMin);
            const padY = 0.25 * (yMax - yMin);
            if (x < xMin - padX || x > xMax + padX || y < yMin - padY || y > yMax + padY) continue;

            const isDup = found.some(pt => Math.hypot(pt.x - x, pt.y - y) < 1e-4);
            if (isDup) continue;

            const J = numericalJacobian2D(stepFunc, x, y, params);
            if (!J) continue;
            const info = classify2DFixedPoint(J);

            found.push({
                x,
                y,
                ...info
            });
        }
    }

    return found;
}

/**
 * Detecta ciclos periódicos de período mínimo p (1 <= p <= maxPeriod) a partir de (x0, y0)
 */
export function detectPeriodicCycle2D(stepFunc, x0, y0, params, maxPeriod = 32, transient = 1500) {
    let x = x0;
    let y = y0;

    for (let i = 0; i < transient; i++) {
        const next = stepFunc(x, y, params);
        x = next.x;
        y = next.y;
        if (!isFinite(x) || !isFinite(y) || Math.abs(x) > 1e6 || Math.abs(y) > 1e6) {
            return { isPeriodic: false, period: null, points: [], divergent: true };
        }
    }

    // Guarda uma janela final de maxPeriod + 1 pontos da órbita
    const tail = [{ x, y }];
    for (let i = 0; i < maxPeriod; i++) {
        const next = stepFunc(x, y, params);
        x = next.x;
        y = next.y;
        if (!isFinite(x) || !isFinite(y) || Math.abs(x) > 1e6 || Math.abs(y) > 1e6) {
            return { isPeriodic: false, period: null, points: [], divergent: true };
        }
        tail.push({ x, y });
    }

    const base = tail[0];
    const scale = Math.max(1.0, Math.hypot(base.x, base.y));
    const tol = 1e-5 * scale;

    for (let p = 1; p <= maxPeriod; p++) {
        const cand = tail[p];
        if (Math.hypot(cand.x - base.x, cand.y - base.y) < tol) {
            // Verifica que os pontos intermediários do ciclo são distintos entre si (período mínimo)
            let minimal = true;
            for (let k = 1; k < p; k++) {
                if (Math.hypot(tail[k].x - base.x, tail[k].y - base.y) < tol * 0.5) {
                    minimal = false;
                    break;
                }
            }
            if (minimal) {
                return {
                    isPeriodic: true,
                    period: p,
                    points: tail.slice(0, p),
                    divergent: false
                };
            }
        }
    }

    return { isPeriodic: false, period: null, points: [], divergent: false };
}
