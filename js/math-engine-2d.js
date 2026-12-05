// js/math-engine-2d.js
// Motor numérico 2D: Jacobiana, Espectro de Lyapunov (QR/Benettin) e Pontos Fixos (Newton 2D)

export function numericalJacobian2D(stepFunc, x, y, params, eps = 1e-6) {
    const f0 = stepFunc(x, y, params);
    const fx = stepFunc(x + eps, y, params);
    const fy = stepFunc(x, y + eps, params);

    if (!isFinite(f0.x) || !isFinite(f0.y) ||
        !isFinite(fx.x) || !isFinite(fx.y) ||
        !isFinite(fy.x) || !isFinite(fy.y)) {
        return null;
    }

    return [
        [(fx.x - f0.x) / eps, (fy.x - f0.x) / eps],
        [(fx.y - f0.y) / eps, (fy.y - f0.y) / eps]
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

    // Base ortonormal inicial Q = [q1, q2]
    let q1x = 1, q1y = 0;
    let q2x = 0, q2y = 1;
    let sum1 = 0;
    let sum2 = 0;
    let validSteps = 0;

    for (let i = 0; i < steps; i++) {
        const J = numericalJacobian2D(stepFunc, x, y, params);
        if (!J) break;

        // Multiplica v1 = J * q1, v2 = J * q2
        const v1x = J[0][0] * q1x + J[0][1] * q1y;
        const v1y = J[1][0] * q1x + J[1][1] * q1y;

        let v2x = J[0][0] * q2x + J[0][1] * q2y;
        let v2y = J[1][0] * q2x + J[1][1] * q2y;

        // Gram-Schmidt / QR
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
 * Calcula os módulos dos autovalores de uma matriz 2x2 e classifica estabilidade discreta
 */
export function classify2DFixedPoint(J) {
    const tr = J[0][0] + J[1][1];
    const det = J[0][0] * J[1][1] - J[0][1] * J[1][0];
    const disc = tr * tr - 4 * det;

    let mod1, mod2;
    if (disc >= 0) {
        const sq = Math.sqrt(disc);
        mod1 = Math.abs((tr + sq) / 2);
        mod2 = Math.abs((tr - sq) / 2);
    } else {
        // Autovalores complexos conjugados têm mesmo módulo sqrt(det)
        const mod = Math.sqrt(Math.max(0, det));
        mod1 = mod;
        mod2 = mod;
    }

    const maxMod = Math.max(mod1, mod2);
    const minMod = Math.min(mod1, mod2);
    const eps = 1e-2;

    if (Math.abs(maxMod - 1) < eps && Math.abs(minMod - 1) < eps) {
        return { type: 'center', color: '#22d3ee', mod1, mod2 };
    }
    if (maxMod < 1 - eps) {
        return { type: 'sink', color: '#10b981', mod1, mod2 };
    }
    if (minMod > 1 + eps) {
        return { type: 'source', color: '#ef4444', mod1, mod2 };
    }
    if (minMod < 1 && maxMod > 1) {
        return { type: 'saddle', color: '#f59e0b', mod1, mod2 };
    }
    return { type: 'neutral', color: '#a855f7', mod1, mod2 };
}

/**
 * Busca pontos fixos F(x, y) = (x, y) na janela [xMin, xMax] x [yMin, yMax] via Newton-Raphson 2D
 */
export function findFixedPoints2D(stepFunc, params, xMin, xMax, yMin, yMax) {
    const found = [];
    const gridN = 7;

    for (let i = 0; i <= gridN; i++) {
        for (let j = 0; j <= gridN; j++) {
            let x = xMin + (i / gridN) * (xMax - xMin);
            let y = yMin + (j / gridN) * (yMax - yMin);

            let converged = false;
            for (let iter = 0; iter < 35; iter++) {
                const next = stepFunc(x, y, params);
                if (!isFinite(next.x) || !isFinite(next.y)) break;

                const gx = next.x - x;
                const gy = next.y - y;
                if (Math.hypot(gx, gy) < 1e-9) {
                    converged = true;
                    break;
                }

                const J = numericalJacobian2D(stepFunc, x, y, params);
                if (!J) break;

                // Jacobiana de G(x,y) = F(x,y) - (x,y) é J - I
                const a = J[0][0] - 1;
                const b = J[0][1];
                const c = J[1][0];
                const d = J[1][1] - 1;
                const det = a * d - b * c;
                if (Math.abs(det) < 1e-12) break;

                const dx = (d * gx - b * gy) / det;
                const dy = (-c * gx + a * gy) / det;
                x -= dx;
                y -= dy;

                if (!isFinite(x) || !isFinite(y) || Math.abs(x) > 1e5 || Math.abs(y) > 1e5) break;
            }

            if (!converged) continue;

            // Verifica resíduo real (descarta saltos de módulo/descontinuidade)
            const check = stepFunc(x, y, params);
            if (!isFinite(check.x) || !isFinite(check.y)) continue;
            if (Math.hypot(check.x - x, check.y - y) > 1e-6) continue;

            // Filtra dentro de uma margem razoável da janela
            const padX = 0.25 * (xMax - xMin);
            const padY = 0.25 * (yMax - yMin);
            if (x < xMin - padX || x > xMax + padX || y < yMin - padY || y > yMax + padY) continue;

            // Deduplica pontos já encontrados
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
