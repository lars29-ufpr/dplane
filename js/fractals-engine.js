// js/fractals-engine.js
// Motor de Dinâmica Complexa & Bacias de Atração Fractais (dplane v2.2)
// Em homenagem à Profa. Dra. Elizabeth Wegner Karas (DMAT — UFPR)

export const FRACTAL_MODELS = [
    {
        id: 'newton_z3',
        category: 'basin',
        nameKey: 'frac.model.newton3.name',
        descKey: 'frac.model.newton3.desc',
        formulaText: 'zₙ₊₁ = zₙ − (zₙ³ − 1) / (3zₙ²)',
        bounds: { xMin: -2.0, xMax: 2.0, yMin: -1.5, yMax: 1.5 },
        hasParamC: false,
        defaultC: { cx: 0.0, cy: 0.0 },
        defaultZ0: { x: 0.35, y: 0.85 }
    },
    {
        id: 'newton_z4',
        category: 'basin',
        nameKey: 'frac.model.newton4.name',
        descKey: 'frac.model.newton4.desc',
        formulaText: 'zₙ₊₁ = zₙ − (zₙ⁴ − 1) / (4zₙ³)',
        bounds: { xMin: -2.0, xMax: 2.0, yMin: -1.5, yMax: 1.5 },
        hasParamC: false,
        defaultC: { cx: 0.0, cy: 0.0 },
        defaultZ0: { x: 0.65, y: 0.55 }
    },
    {
        id: 'newton_z5',
        category: 'basin',
        nameKey: 'frac.model.newton5.name',
        descKey: 'frac.model.newton5.desc',
        formulaText: 'zₙ₊₁ = zₙ − (zₙ⁵ − 1) / (5zₙ⁴)',
        bounds: { xMin: -2.0, xMax: 2.0, yMin: -1.5, yMax: 1.5 },
        hasParamC: false,
        defaultC: { cx: 0.0, cy: 0.0 },
        defaultZ0: { x: 0.45, y: 0.75 }
    },
    {
        id: 'newton_cayley',
        category: 'basin',
        nameKey: 'frac.model.cayley.name',
        descKey: 'frac.model.cayley.desc',
        formulaText: 'zₙ₊₁ = zₙ − [zₙ³ + (c−1)zₙ − c] / [3zₙ² + c − 1]',
        bounds: { xMin: -2.2, xMax: 2.2, yMin: -1.65, yMax: 1.65 },
        hasParamC: true,
        defaultC: { cx: 0.31, cy: 1.64 },
        defaultZ0: { x: -0.2, y: 0.4 }
    },
    {
        id: 'halley_z3',
        category: 'basin',
        nameKey: 'frac.model.halley3.name',
        descKey: 'frac.model.halley3.desc',
        formulaText: 'zₙ₊₁ = zₙ − 2P(zₙ)P′(zₙ) / [2P′(zₙ)² − P(zₙ)P″(zₙ)]',
        bounds: { xMin: -2.0, xMax: 2.0, yMin: -1.5, yMax: 1.5 },
        hasParamC: false,
        defaultC: { cx: 0.0, cy: 0.0 },
        defaultZ0: { x: 0.35, y: 0.85 }
    },
    {
        id: 'mandelbrot',
        category: 'escape',
        nameKey: 'frac.model.mandelbrot.name',
        descKey: 'frac.model.mandelbrot.desc',
        formulaText: 'zₙ₊₁ = zₙ² + c,   z₀ = 0',
        bounds: { xMin: -2.25, xMax: 0.95, yMin: -1.25, yMax: 1.25 },
        hasParamC: false,
        defaultC: { cx: -0.745, cy: 0.186 },
        defaultZ0: { x: 0.0, y: 0.0 }
    },
    {
        id: 'julia',
        category: 'escape',
        nameKey: 'frac.model.julia.name',
        descKey: 'frac.model.julia.desc',
        formulaText: 'zₙ₊₁ = zₙ² + c   (c ∈ ℂ fixo)',
        bounds: { xMin: -1.8, xMax: 1.8, yMin: -1.35, yMax: 1.35 },
        hasParamC: true,
        defaultC: { cx: -0.745, cy: 0.186 },
        defaultZ0: { x: 0.15, y: 0.25 }
    },
    {
        id: 'burning_ship',
        category: 'escape',
        nameKey: 'frac.model.burningship.name',
        descKey: 'frac.model.burningship.desc',
        formulaText: 'xₙ₊₁ = xₙ² − yₙ² + cₓ,   yₙ₊₁ = 2|xₙyₙ| + cᵧ',
        bounds: { xMin: -2.2, xMax: 1.3, yMin: -1.85, yMax: 0.75 },
        hasParamC: false,
        defaultC: { cx: -1.755, cy: -0.028 },
        defaultZ0: { x: 0.0, y: 0.0 }
    },
    {
        id: 'tricorn',
        category: 'escape',
        nameKey: 'frac.model.tricorn.name',
        descKey: 'frac.model.tricorn.desc',
        formulaText: 'zₙ₊₁ = z̄ₙ² + c,   z₀ = 0',
        bounds: { xMin: -2.2, xMax: 1.6, yMin: -1.5, yMax: 1.5 },
        hasParamC: false,
        defaultC: { cx: -0.4, cy: 0.6 },
        defaultZ0: { x: 0.0, y: 0.0 }
    },
    {
        id: 'exponential',
        category: 'escape',
        nameKey: 'frac.model.exp.name',
        descKey: 'frac.model.exp.desc',
        formulaText: 'zₙ₊₁ = c · exp(zₙ)   (Cabelos de Cantor)',
        bounds: { xMin: -2.5, xMax: 3.5, yMin: -2.5, yMax: 2.5 },
        hasParamC: true,
        defaultC: { cx: 0.36, cy: 0.0 },
        defaultZ0: { x: 0.0, y: 0.5 }
    }
];

const BASIN_BASE_RGB = [
    [16, 185, 129],  // Esmeralda
    [56, 189, 248],  // Ciano
    [245, 158, 11],  // Âmbar
    [168, 85, 247],  // Violeta
    [244, 63, 94]    // Coral
];

function cDiv(ar, ai, br, bi) {
    const denom = br * br + bi * bi;
    if (denom < 1e-24) return { x: NaN, y: NaN };
    return {
        x: (ar * br + ai * bi) / denom,
        y: (ai * br - ar * bi) / denom
    };
}

export function stepComplexMap(modelId, zx, zy, cx, cy) {
    if (modelId === 'newton_z3') {
        // z - (z^3 - 1)/(3z^2) = (2z^3 + 1)/(3z^2)
        const z2x = zx * zx - zy * zy;
        const z2y = 2 * zx * zy;
        const z3x = z2x * zx - z2y * zy;
        const z3y = z2x * zy + z2y * zx;
        const q = cDiv(2 * z3x + 1, 2 * z3y, 3 * z2x, 3 * z2y);
        return q;
    }
    if (modelId === 'newton_z4') {
        // (3z^4 + 1)/(4z^3)
        const z2x = zx * zx - zy * zy;
        const z2y = 2 * zx * zy;
        const z3x = z2x * zx - z2y * zy;
        const z3y = z2x * zy + z2y * zx;
        const z4x = z2x * z2x - z2y * z2y;
        const z4y = 2 * z2x * z2y;
        return cDiv(3 * z4x + 1, 3 * z4y, 4 * z3x, 4 * z3y);
    }
    if (modelId === 'newton_z5') {
        // (4z^5 + 1)/(5z^4)
        const z2x = zx * zx - zy * zy;
        const z2y = 2 * zx * zy;
        const z4x = z2x * z2x - z2y * z2y;
        const z4y = 2 * z2x * z2y;
        const z5x = z4x * zx - z4y * zy;
        const z5y = z4x * zy + z4y * zx;
        return cDiv(4 * z5x + 1, 4 * z5y, 5 * z4x, 5 * z4y);
    }
    if (modelId === 'newton_cayley') {
        // P(z) = z^3 + (c - 1)z - c, P'(z) = 3z^2 + c - 1
        const z2x = zx * zx - zy * zy;
        const z2y = 2 * zx * zy;
        const z3x = z2x * zx - z2y * zy;
        const z3y = z2x * zy + z2y * zx;
        const cm1x = cx - 1;
        const cm1y = cy;
        const px = z3x + (cm1x * zx - cm1y * zy) - cx;
        const py = z3y + (cm1x * zy + cm1y * zx) - cy;
        const dpx = 3 * z2x + cm1x;
        const dpy = 3 * z2y + cm1y;
        const step = cDiv(px, py, dpx, dpy);
        return { x: zx - step.x, y: zy - step.y };
    }
    if (modelId === 'halley_z3') {
        // P(z) = z^3 - 1 => z_{n+1} = z * (z^3 + 2) / (2z^3 + 1)
        const z2x = zx * zx - zy * zy;
        const z2y = 2 * zx * zy;
        const z3x = z2x * zx - z2y * zy;
        const z3y = z2x * zy + z2y * zx;
        const q = cDiv(z3x + 2, z3y, 2 * z3x + 1, 2 * z3y);
        return {
            x: zx * q.x - zy * q.y,
            y: zx * q.y + zy * q.x
        };
    }
    if (modelId === 'mandelbrot' || modelId === 'julia') {
        return {
            x: zx * zx - zy * zy + cx,
            y: 2 * zx * zy + cy
        };
    }
    if (modelId === 'burning_ship') {
        return {
            x: zx * zx - zy * zy + cx,
            y: 2 * Math.abs(zx * zy) + cy
        };
    }
    if (modelId === 'tricorn') {
        return {
            x: zx * zx - zy * zy + cx,
            y: -2 * zx * zy + cy
        };
    }
    if (modelId === 'exponential') {
        const ex = Math.exp(Math.min(50, zx));
        const er = ex * Math.cos(zy);
        const ei = ex * Math.sin(zy);
        return {
            x: cx * er - cy * ei,
            y: cx * ei + cy * er
        };
    }
    return { x: NaN, y: NaN };
}

export function traceComplexOrbit(modelId, z0x, z0y, cx, cy, maxSteps = 60) {
    const pts = [{ x: z0x, y: z0y }];
    let zx = z0x;
    let zy = z0y;
    const isPlaneParam = (modelId === 'mandelbrot' || modelId === 'burning_ship' || modelId === 'tricorn');
    const effCx = isPlaneParam ? z0x : cx;
    const effCy = isPlaneParam ? z0y : cy;
    if (isPlaneParam) {
        zx = 0;
        zy = 0;
        pts[0] = { x: 0, y: 0 };
    }

    for (let i = 0; i < maxSteps; i++) {
        const next = stepComplexMap(modelId, zx, zy, effCx, effCy);
        if (!isFinite(next.x) || !isFinite(next.y) || Math.hypot(next.x, next.y) > 1e4) break;
        pts.push(next);
        if (Math.hypot(next.x - zx, next.y - zy) < 1e-7) break;
        zx = next.x;
        zy = next.y;
    }
    return pts;
}

function escapePalette(smoothIter, maxIter, paletteId) {
    const t = smoothIter / maxIter;
    if (paletteId === 'ocean') {
        const r = Math.round(9 * (1 - t) * t * t * t * 255);
        const g = Math.round(15 * (1 - t) * (1 - t) * t * t * 255);
        const b = Math.round(8.5 * (1 - t) * (1 - t) * (1 - t) * t * 255 + 40 * Math.sqrt(t));
        return [Math.min(255, r), Math.min(255, g), Math.min(255, b)];
    }
    if (paletteId === 'fire') {
        const u = Math.pow(t, 0.55);
        return [
            Math.min(255, Math.round(255 * Math.min(1, u * 1.9))),
            Math.min(255, Math.round(255 * Math.max(0, Math.min(1, (u - 0.32) * 1.8)))),
            Math.min(255, Math.round(255 * Math.max(0, (u - 0.72) * 3.5)))
        ];
    }
    // Paleta espectral suave (Ultra-Fractal / Gold-Cyan-Indigo)
    const angle = 2 * Math.PI * (3.2 * Math.pow(t, 0.65) + 0.12);
    return [
        Math.round(127.5 + 127.5 * Math.cos(angle)),
        Math.round(127.5 + 127.5 * Math.cos(angle - 2.094)),
        Math.round(127.5 + 127.5 * Math.cos(angle - 4.188))
    ];
}

export function renderFractalToImageData(ctx, width, height, modelId, bounds, paramC, maxIter = 120, paletteId = 'spectral') {
    const imgData = ctx.createImageData(width, height);
    const data = imgData.data;
    const { xMin, xMax, yMin, yMax } = bounds;
    const dx = (xMax - xMin) / Math.max(1, width);
    const dy = (yMax - yMin) / Math.max(1, height);

    const isBasin = modelId.startsWith('newton_') || modelId.startsWith('halley_');
    const knownRoots = [];

    const classifyRoot = (rx, ry) => {
        for (let k = 0; k < knownRoots.length; k++) {
            if (Math.hypot(knownRoots[k].x - rx, knownRoots[k].y - ry) < 1e-3) {
                return k;
            }
        }
        knownRoots.push({ x: rx, y: ry });
        return knownRoots.length - 1;
    };

    for (let py = 0; py < height; py++) {
        const wy = yMax - (py + 0.5) * dy;
        for (let px = 0; px < width; px++) {
            const wx = xMin + (px + 0.5) * dx;
            const offset = (py * width + px) * 4;

            if (isBasin) {
                let zx = wx;
                let zy = wy;
                let convergedIter = -1;

                for (let iter = 0; iter < maxIter; iter++) {
                    const next = stepComplexMap(modelId, zx, zy, paramC.cx, paramC.cy);
                    if (!isFinite(next.x) || !isFinite(next.y)) break;
                    if (Math.hypot(next.x - zx, next.y - zy) < 1e-6) {
                        zx = next.x;
                        zy = next.y;
                        convergedIter = iter;
                        break;
                    }
                    zx = next.x;
                    zy = next.y;
                }

                if (convergedIter < 0) {
                    // Região não-convergente / ciclo superatrator
                    data[offset] = 15;
                    data[offset + 1] = 23;
                    data[offset + 2] = 42;
                    data[offset + 3] = 255;
                } else {
                    const rootIdx = classifyRoot(zx, zy);
                    const base = BASIN_BASE_RGB[rootIdx % BASIN_BASE_RGB.length];
                    const shade = Math.max(0.22, 1.0 - (convergedIter / (maxIter * 0.65)) * 0.72);
                    data[offset] = Math.round(base[0] * shade);
                    data[offset + 1] = Math.round(base[1] * shade);
                    data[offset + 2] = Math.round(base[2] * shade);
                    data[offset + 3] = 255;
                }
            } else {
                let zx, zy, cx, cy;
                if (modelId === 'mandelbrot' || modelId === 'burning_ship' || modelId === 'tricorn') {
                    zx = 0;
                    zy = 0;
                    cx = wx;
                    cy = wy;
                } else {
                    zx = wx;
                    zy = wy;
                    cx = paramC.cx;
                    cy = paramC.cy;
                }

                const bailoutSq = modelId === 'exponential' ? 2500 : 16;
                let iter = 0;
                let escaped = false;

                while (iter < maxIter) {
                    const next = stepComplexMap(modelId, zx, zy, cx, cy);
                    zx = next.x;
                    zy = next.y;
                    iter++;
                    if (!isFinite(zx) || !isFinite(zy) || (zx * zx + zy * zy) > bailoutSq) {
                        escaped = true;
                        break;
                    }
                }

                if (!escaped) {
                    data[offset] = 10;
                    data[offset + 1] = 15;
                    data[offset + 2] = 28;
                    data[offset + 3] = 255;
                } else {
                    const mod = Math.hypot(zx, zy);
                    const smooth = mod > 1 ? Math.max(0, iter + 1 - Math.log(Math.log(mod)) / Math.LN2) : iter;
                    const [r, g, b] = escapePalette(smooth, maxIter, paletteId);
                    data[offset] = r;
                    data[offset + 1] = g;
                    data[offset + 2] = b;
                    data[offset + 3] = 255;
                }
            }
        }
    }

    ctx.putImageData(imgData, 0, 0);
    return { roots: knownRoots };
}
