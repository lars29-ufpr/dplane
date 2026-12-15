// js/fractals-engine.js
// Motor Otimizado de Dinâmica Complexa & Bacias de Atração Fractais (dplane v2.3)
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
        id: 'newton_nonconv',
        category: 'basin',
        nameKey: 'frac.model.newtonNonConv.name',
        descKey: 'frac.model.newtonNonConv.desc',
        formulaText: 'zₙ₊₁ = (2zₙ³ − 2) / (3zₙ² − 2)   [p(z) = z³ − 2z + 2]',
        bounds: { xMin: -2.2, xMax: 2.2, yMin: -1.65, yMax: 1.65 },
        hasParamC: false,
        defaultC: { cx: 0.0, cy: 0.0 },
        defaultZ0: { x: 0.02, y: 0.02 }
    },
    {
        id: 'nova',
        category: 'rational',
        nameKey: 'frac.model.nova.name',
        descKey: 'frac.model.nova.desc',
        formulaText: 'zₙ₊₁ = zₙ − (zₙ³ − 1)/(3zₙ²) + c,   z₀ = 1',
        bounds: { xMin: -1.8, xMax: 1.8, yMin: -1.35, yMax: 1.35 },
        hasParamC: false,
        coupledJuliaId: 'nova_julia',
        defaultC: { cx: 0.35, cy: 0.25 },
        defaultZ0: { x: 1.0, y: 0.0 }
    },
    {
        id: 'nova_julia',
        category: 'rational',
        nameKey: 'frac.model.novaJulia.name',
        descKey: 'frac.model.novaJulia.desc',
        formulaText: 'zₙ₊₁ = zₙ − (zₙ³ − 1)/(3zₙ²) + c   (c ∈ ℂ fixo)',
        bounds: { xMin: -1.8, xMax: 1.8, yMin: -1.35, yMax: 1.35 },
        hasParamC: true,
        defaultC: { cx: 0.35, cy: 0.25 },
        defaultZ0: { x: 0.4, y: 0.6 }
    },
    {
        id: 'magnet1',
        category: 'rational',
        nameKey: 'frac.model.magnet1.name',
        descKey: 'frac.model.magnet1.desc',
        formulaText: 'zₙ₊₁ = [(zₙ² + c − 1) / (2zₙ + c − 2)]²,   z₀ = 0',
        bounds: { xMin: -1.5, xMax: 3.2, yMin: -1.85, yMax: 1.85 },
        hasParamC: false,
        coupledJuliaId: 'magnet1_julia',
        defaultC: { cx: 1.65, cy: 0.45 },
        defaultZ0: { x: 0.0, y: 0.0 }
    },
    {
        id: 'magnet1_julia',
        category: 'rational',
        nameKey: 'frac.model.magnet1Julia.name',
        descKey: 'frac.model.magnet1Julia.desc',
        formulaText: 'zₙ₊₁ = [(zₙ² + c − 1) / (2zₙ + c − 2)]²   (c ∈ ℂ fixo)',
        bounds: { xMin: -2.2, xMax: 2.2, yMin: -1.7, yMax: 1.7 },
        hasParamC: true,
        defaultC: { cx: 1.65, cy: 0.45 },
        defaultZ0: { x: 0.2, y: 0.3 }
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
     id: 'multibrot3',
     category: 'escape',
     nameKey: 'frac.model.multibrot3.name',
     descKey: 'frac.model.multibrot3.desc',
     formulaText: 'zₙ₊₁ = zₙ³ + c,   z₀ = 0',
     bounds: { xMin: -1.65, xMax: 1.65, yMin: -1.35, yMax: 1.35 },
     hasParamC: false,
     defaultC: { cx: 0.42, cy: 0.52 },
     defaultZ0: { x: 0.0, y: 0.0 }
 },
 {
     id: 'julia3',
     category: 'escape',
     nameKey: 'frac.model.julia3.name',
     descKey: 'frac.model.julia3.desc',
     formulaText: 'zₙ₊₁ = zₙ³ + c   (c ∈ ℂ fixo)',
     bounds: { xMin: -1.55, xMax: 1.55, yMin: -1.25, yMax: 1.25 },
     hasParamC: true,
     defaultC: { cx: 0.42, cy: 0.52 },
     defaultZ0: { x: 0.12, y: 0.18 }
 },
    {
        id: 'phoenix',
        category: 'escape',
        nameKey: 'frac.model.phoenix.name',
        descKey: 'frac.model.phoenix.desc',
        formulaText: 'zₙ₊₁ = zₙ² + cₓ + cᵧ·zₙ₋₁,   z₀ = z₋₁ = 0',
        bounds: { xMin: -2.1, xMax: 1.3, yMin: -1.35, yMax: 1.35 },
        hasParamC: false,
        coupledJuliaId: 'phoenix_julia',
        defaultC: { cx: 0.5667, cy: -0.500 },
        defaultZ0: { x: 0.0, y: 0.0 }
    },
    {
        id: 'phoenix_julia',
        category: 'escape',
        nameKey: 'frac.model.phoenixJulia.name',
        descKey: 'frac.model.phoenixJulia.desc',
        formulaText: 'zₙ₊₁ = zₙ² + cₓ + cᵧ·zₙ₋₁   (z₋₁ = 0, c ∈ ℂ fixo)',
        bounds: { xMin: -1.65, xMax: 1.65, yMin: -1.35, yMax: 1.35 },
        hasParamC: true,
        defaultC: { cx: 0.5667, cy: -0.500 },
        defaultZ0: { x: 0.25, y: 0.15 }
    },
 {
     id: 'celtic',
     category: 'escape',
     nameKey: 'frac.model.celtic.name',
     descKey: 'frac.model.celtic.desc',
     formulaText: 'xₙ₊₁ = |xₙ² − yₙ²| + cₓ,   yₙ₊₁ = 2xₙyₙ + cᵧ',
     bounds: { xMin: -2.1, xMax: 1.35, yMin: -1.35, yMax: 1.35 },
     hasParamC: false,
     defaultC: { cx: -0.82, cy: 0.22 },
     defaultZ0: { x: 0.0, y: 0.0 }
 },
    {
        id: 'lyapunov_ab',
        category: 'lyapunov',
        seq: 'AB',
        nameKey: 'frac.model.lyapAB.name',
        descKey: 'frac.model.lyapAB.desc',
        formulaText: 'xₙ₊₁ = rₙ·xₙ(1 − xₙ),   rₙ ∈ {r_A, r_B} [AB],   λ = lim (1/N)∑ ln|rₙ(1 − 2xₙ)|',
        bounds: { xMin: 2.0, xMax: 4.0, yMin: 2.0, yMax: 4.0 },
        hasParamC: false,
        isLyapunov: true,
        defaultC: { cx: 3.45, cy: 3.85 },
        defaultZ0: { x: 3.45, y: 3.85 }
    },
    {
        id: 'lyapunov_aabb',
        category: 'lyapunov',
        seq: 'AABB',
        nameKey: 'frac.model.lyapAABB.name',
        descKey: 'frac.model.lyapAABB.desc',
        formulaText: 'xₙ₊₁ = rₙ·xₙ(1 − xₙ),   rₙ ∈ {r_A, r_B} [AABB],   λ = lim (1/N)∑ ln|rₙ(1 − 2xₙ)|',
        bounds: { xMin: 2.0, xMax: 4.0, yMin: 2.0, yMax: 4.0 },
        hasParamC: false,
        isLyapunov: true,
        defaultC: { cx: 3.55, cy: 3.82 },
        defaultZ0: { x: 3.55, y: 3.82 }
    },
    {
        id: 'lyapunov_abbb',
        category: 'lyapunov',
        seq: 'ABBB',
        nameKey: 'frac.model.lyapABBB.name',
        descKey: 'frac.model.lyapABBB.desc',
        formulaText: 'xₙ₊₁ = rₙ·xₙ(1 − xₙ),   rₙ ∈ {r_A, r_B} [ABBB],   λ = lim (1/N)∑ ln|rₙ(1 − 2xₙ)|',
        bounds: { xMin: 2.0, xMax: 4.0, yMin: 2.0, yMax: 4.0 },
        hasParamC: false,
        isLyapunov: true,
        defaultC: { cx: 3.30, cy: 3.90 },
        defaultZ0: { x: 3.30, y: 3.90 }
    },
    {
        id: 'lyapunov_zircon',
        category: 'lyapunov',
        seq: 'BBBBBBAAAAAA',
        nameKey: 'frac.model.lyapZircon.name',
        descKey: 'frac.model.lyapZircon.desc',
        formulaText: 'xₙ₊₁ = rₙ·xₙ(1 − xₙ),   [BBBBBBAAAAAA — Zircon Zity]',
        bounds: { xMin: 2.5, xMax: 3.4, yMin: 3.4, yMax: 4.0 },
        hasParamC: false,
        isLyapunov: true,
        defaultC: { cx: 2.95, cy: 3.72 },
        defaultZ0: { x: 2.95, y: 3.72 }
    },
];

const BASIN_PALETTES = {
    spectral: [
        [16, 185, 129],  // Esmeralda
        [56, 189, 248],  // Ciano
        [245, 158, 11],  // Âmbar
        [168, 85, 247],  // Violeta
        [244, 63, 94]    // Coral
    ],
    ocean: [
        [14, 165, 233],  // Azul Celeste
        [45, 212, 191],  // Turquesa
        [99, 102, 241],  // Índigo
        [56, 189, 248],  // Ciano Claro
        [129, 140, 248]  // Lavanda Oceânica
    ],
    fire: [
        [249, 115, 22],  // Laranja Solar
        [239, 68, 68],   // Vermelho Rubi
        [250, 204, 21],  // Ouro Intenso
        [217, 70, 239],  // Magenta Quente
        [251, 146, 60]   // Âmbar Vivo
    ]
};

function buildRootsOfUnity(n) {
    const arr = new Float64Array(n * 2);
    for (let k = 0; k < n; k++) {
        const ang = (2 * Math.PI * k) / n;
        arr[k * 2] = Math.cos(ang);
        arr[k * 2 + 1] = Math.sin(ang);
    }
    return arr;
}

const ROOTS_3 = buildRootsOfUnity(3);
const ROOTS_4 = buildRootsOfUnity(4);
const ROOTS_5 = buildRootsOfUnity(5);
// Raízes de p(z) = z³ - 2z + 2 = 0: r1 ≈ -1.76929235, r2,3 ≈ 0.88464618 ± 0.58974281i
const ROOTS_NONCONV = new Float64Array([
    -1.7692923542386314, 0.0,
     0.8846461771193157, 0.5897428050222055,
     0.8846461771193157, -0.5897428050222055
]);

function packRGBA(r, g, b) {
    return (255 << 24) | (b << 16) | (g << 8) | r;
}

// Lookup table de paleta (512 entradas) para evitar Math.cos/Math.pow por pixel
const LUT_SIZE = 512;
const PALETTE_LUTS = {
    spectral: new Uint32Array(LUT_SIZE),
    ocean: new Uint32Array(LUT_SIZE),
    fire: new Uint32Array(LUT_SIZE)
};

(function initPaletteLUTs() {
    for (let i = 0; i < LUT_SIZE; i++) {
        const t = i / (LUT_SIZE - 1);

        // Spectral
        const angle = 2 * Math.PI * (3.2 * Math.pow(t, 0.65) + 0.12);
        PALETTE_LUTS.spectral[i] = packRGBA(
            Math.round(127.5 + 127.5 * Math.cos(angle)),
            Math.round(127.5 + 127.5 * Math.cos(angle - 2.094395)),
            Math.round(127.5 + 127.5 * Math.cos(angle - 4.18879))
        );

        // Ocean
        const or = Math.min(255, Math.round(9 * (1 - t) * t * t * t * 255));
        const og = Math.min(255, Math.round(15 * (1 - t) * (1 - t) * t * t * 255));
        const ob = Math.min(255, Math.round(8.5 * (1 - t) * (1 - t) * (1 - t) * t * 255 + 40 * Math.sqrt(t)));
        PALETTE_LUTS.ocean[i] = packRGBA(or, og, ob);

        // Fire
        const u = Math.pow(t, 0.55);
        PALETTE_LUTS.fire[i] = packRGBA(
            Math.min(255, Math.round(255 * Math.min(1, u * 1.9))),
            Math.min(255, Math.round(255 * Math.max(0, Math.min(1, (u - 0.32) * 1.8)))),
            Math.min(255, Math.round(255 * Math.max(0, (u - 0.72) * 3.5)))
        );
    }
})();

// Usado apenas para traçar a órbita discreta de 60 passos ao clicar
export function traceComplexOrbit(modelId, z0x, z0y, cx, cy, maxSteps = 60) {
    if (modelId && modelId.startsWith('lyapunov_')) {
        return [{ x: z0x, y: z0y }];
    }
    const pts = [{ x: z0x, y: z0y }];
    const isPlaneParam = (
        modelId === 'mandelbrot' || modelId === 'burning_ship' || modelId === 'tricorn' ||
        modelId === 'multibrot3' || modelId === 'celtic' || modelId === 'nova' ||
        modelId === 'magnet1' || modelId === 'phoenix'
    );
    const effCx = isPlaneParam ? z0x : cx;
    const effCy = isPlaneParam ? z0y : cy;
    let zx = z0x;
    let zy = z0y;
    let zPrevX = 0.0;
    let zPrevY = 0.0;

    for (let i = 0; i < maxSteps; i++) {
        let nx = NaN, ny = NaN;
        if (modelId === 'newton_z3') {
            const z2x = zx * zx - zy * zy, z2y = 2 * zx * zy;
            const z3x = z2x * zx - z2y * zy, z3y = z2x * zy + z2y * zx;
            const ar = 2 * z3x + 1, ai = 2 * z3y, br = 3 * z2x, bi = 3 * z2y;
            const d = br * br + bi * bi;
            if (d > 1e-24) { nx = (ar * br + ai * bi) / d; ny = (ai * br - ar * bi) / d; }
        } else if (modelId === 'newton_z4') {
            const z2x = zx * zx - zy * zy, z2y = 2 * zx * zy;
            const z3x = z2x * zx - z2y * zy, z3y = z2x * zy + z2y * zx;
            const z4x = z2x * z2x - z2y * z2y, z4y = 2 * z2x * z2y;
            const ar = 3 * z4x + 1, ai = 3 * z4y, br = 4 * z3x, bi = 4 * z3y;
            const d = br * br + bi * bi;
            if (d > 1e-24) { nx = (ar * br + ai * bi) / d; ny = (ai * br - ar * bi) / d; }
        } else if (modelId === 'newton_z5') {
            const z2x = zx * zx - zy * zy, z2y = 2 * zx * zy;
            const z4x = z2x * z2x - z2y * z2y, z4y = 2 * z2x * z2y;
            const z5x = z4x * zx - z4y * zy, z5y = z4x * zy + z4y * zx;
            const ar = 4 * z5x + 1, ai = 4 * z5y, br = 5 * z4x, bi = 5 * z4y;
            const d = br * br + bi * bi;
            if (d > 1e-24) { nx = (ar * br + ai * bi) / d; ny = (ai * br - ar * bi) / d; }
        } else if (modelId === 'newton_cayley') {
            const z2x = zx * zx - zy * zy, z2y = 2 * zx * zy;
            const z3x = z2x * zx - z2y * zy, z3y = z2x * zy + z2y * zx;
            const cm1x = effCx - 1, cm1y = effCy;
            const px = z3x + (cm1x * zx - cm1y * zy) - effCx;
            const py = z3y + (cm1x * zy + cm1y * zx) - effCy;
            const dpx = 3 * z2x + cm1x, dpy = 3 * z2y + cm1y;
            const d = dpx * dpx + dpy * dpy;
            if (d > 1e-24) { nx = zx - (px * dpx + py * dpy) / d; ny = zy - (py * dpx - px * dpy) / d; }
        } else if (modelId === 'halley_z3') {
            const z2x = zx * zx - zy * zy, z2y = 2 * zx * zy;
            const z3x = z2x * zx - z2y * zy, z3y = z2x * zy + z2y * zx;
            const ar = z3x + 2, ai = z3y, br = 2 * z3x + 1, bi = 2 * z3y;
            const d = br * br + bi * bi;
            if (d > 1e-24) {
                const qx = (ar * br + ai * bi) / d, qy = (ai * br - ar * bi) / d;
                nx = zx * qx - zy * qy; ny = zx * qy + zy * qx;
            }
        } else if (modelId === 'mandelbrot' || modelId === 'julia') {
            nx = zx * zx - zy * zy + effCx;
            ny = 2 * zx * zy + effCy;
        } else if (modelId === 'burning_ship') {
            nx = zx * zx - zy * zy + effCx;
            ny = 2 * Math.abs(zx * zy) + effCy;
        } else if (modelId === 'tricorn') {
            nx = zx * zx - zy * zy + effCx;
            ny = -2 * zx * zy + effCy;
        } else if (modelId === 'multibrot3' || modelId === 'julia3') {
         const z2x = zx * zx - zy * zy, z2y = 2 * zx * zy;
         nx = (z2x * zx - z2y * zy) + effCx;
         ny = (z2x * zy + z2y * zx) + effCy;
     } else if (modelId === 'celtic') {
         nx = Math.abs(zx * zx - zy * zy) + effCx;
         ny = 2 * zx * zy + effCy;
     } else if (modelId === 'newton_nonconv') {
         const z2x = zx * zx - zy * zy, z2y = 2 * zx * zy;
         const z3x = z2x * zx - z2y * zy, z3y = z2x * zy + z2y * zx;
         const ar = 2 * z3x - 2, ai = 2 * z3y;
         const br = 3 * z2x - 2, bi = 3 * z2y;
         const d = br * br + bi * bi;
         if (d > 1e-24) { nx = (ar * br + ai * bi) / d; ny = (ai * br - ar * bi) / d; }
     } else if (modelId === 'nova' || modelId === 'nova_julia') {
         const z2x = zx * zx - zy * zy, z2y = 2 * zx * zy;
         const z3x = z2x * zx - z2y * zy, z3y = z2x * zy + z2y * zx;
         const ar = 2 * z3x + 1, ai = 2 * z3y;
         const br = 3 * z2x, bi = 3 * z2y;
         const d = br * br + bi * bi;
         if (d > 1e-24) {
             nx = (ar * br + ai * bi) / d + effCx;
             ny = (ai * br - ar * bi) / d + effCy;
         }
     } else if (modelId === 'magnet1' || modelId === 'magnet1_julia') {
         const numX = (zx * zx - zy * zy) + effCx - 1.0;
         const numY = 2.0 * zx * zy + effCy;
         const denX = 2.0 * zx + effCx - 2.0;
         const denY = 2.0 * zy + effCy;
         const d = denX * denX + denY * denY;
         if (d > 1e-24) {
             const qx = (numX * denX + numY * denY) / d;
             const qy = (numY * denX - numX * denY) / d;
             nx = qx * qx - qy * qy;
             ny = 2.0 * qx * qy;
         }
     } else if (modelId === 'phoenix' || modelId === 'phoenix_julia') {
         nx = (zx * zx - zy * zy) + effCx + effCy * zPrevX;
         ny = 2.0 * zx * zy + effCy * zPrevY;
     }

        if (!isFinite(nx) || !isFinite(ny) || (nx * nx + ny * ny) > 1e8) break;
        pts.push({ x: nx, y: ny });
        const dx = nx - zx, dy = ny - zy;
        if (dx * dx + dy * dy < 1e-14 && (modelId !== 'phoenix' && modelId !== 'phoenix_julia')) break;
        zPrevX = zx;
        zPrevY = zy;
        zx = nx;
        zy = ny;
    }
    return pts;
}

export function computeFractalBuffer(params) {
    const {
        width,
        height,
        pyStart = 0,
        pyEnd = height,
        modelId = 'mandelbrot',
        bounds,
        paramC = { cx: -0.745, cy: 0.186 },
        maxIter = 120,
        paletteId = 'spectral'
    } = params;
    const sliceRows = Math.max(0, pyEnd - pyStart);
    const buf32 = new Uint32Array(width * sliceRows);
    const { xMin, xMax, yMin, yMax } = bounds;
    const dx = (xMax - xMin) / Math.max(1, width);
    const dy = (yMax - yMin) / Math.max(1, height);
    const lut = PALETTE_LUTS[paletteId] || PALETTE_LUTS.spectral;
    const invMaxIter = 1.0 / Math.max(1, maxIter);
    const invLog2 = 1.0 / Math.LN2;
    const darkInterior = packRGBA(12, 18, 34);

    const pcx = paramC.cx;
    const pcy = paramC.cy;

    if (modelId === 'newton_z3' || modelId === 'halley_z3' || modelId === 'newton_z4' || modelId === 'newton_z5' || modelId === 'newton_cayley' || modelId === 'newton_nonconv') {
        const fixedRoots = modelId === 'newton_z3' || modelId === 'halley_z3' ? ROOTS_3
            : (modelId === 'newton_z4' ? ROOTS_4
            : (modelId === 'newton_z5' ? ROOTS_5
            : (modelId === 'newton_nonconv' ? ROOTS_NONCONV : null)));
        const numFixed = fixedRoots ? (fixedRoots.length >> 1) : 0;
        const dynRootsX = [];
        const dynRootsY = [];
        const cm1x = pcx - 1;
        const cm1y = pcy;
        const invScaleIter = 0.72 / Math.max(1, maxIter * 0.65);

        let idx = 0;
        for (let py = pyStart; py < pyEnd; py++) {
            const wy = yMax - (py + 0.5) * dy;
            for (let px = 0; px < width; px++, idx++) {
                let zx = xMin + (px + 0.5) * dx;
                let zy = wy;
                let convergedIter = -1;

                for (let iter = 0; iter < maxIter; iter++) {
                    let nx, ny;
                    if (modelId === 'newton_z3') {
                        const z2x = zx * zx - zy * zy, z2y = 2 * zx * zy;
                        const z3x = z2x * zx - z2y * zy, z3y = z2x * zy + z2y * zx;
                        const ar = 2 * z3x + 1, ai = 2 * z3y, br = 3 * z2x, bi = 3 * z2y;
                        const d = br * br + bi * bi;
                        if (d < 1e-24) break;
                        nx = (ar * br + ai * bi) / d;
                        ny = (ai * br - ar * bi) / d;
                    } else if (modelId === 'halley_z3') {
                        const z2x = zx * zx - zy * zy, z2y = 2 * zx * zy;
                        const z3x = z2x * zx - z2y * zy, z3y = z2x * zy + z2y * zx;
                        const ar = z3x + 2, ai = z3y, br = 2 * z3x + 1, bi = 2 * z3y;
                        const d = br * br + bi * bi;
                        if (d < 1e-24) break;
                        const qx = (ar * br + ai * bi) / d, qy = (ai * br - ar * bi) / d;
                        nx = zx * qx - zy * qy;
                        ny = zx * qy + zy * qx;
                    } else if (modelId === 'newton_z4') {
                        const z2x = zx * zx - zy * zy, z2y = 2 * zx * zy;
                        const z3x = z2x * zx - z2y * zy, z3y = z2x * zy + z2y * zx;
                        const z4x = z2x * z2x - z2y * z2y, z4y = 2 * z2x * z2y;
                        const ar = 3 * z4x + 1, ai = 3 * z4y, br = 4 * z3x, bi = 4 * z3y;
                        const d = br * br + bi * bi;
                        if (d < 1e-24) break;
                        nx = (ar * br + ai * bi) / d;
                        ny = (ai * br - ar * bi) / d;
                    } else if (modelId === 'newton_z5') {
                        const z2x = zx * zx - zy * zy, z2y = 2 * zx * zy;
                        const z4x = z2x * z2x - z2y * z2y, z4y = 2 * z2x * z2y;
                        const z5x = z4x * zx - z4y * zy, z5y = z4x * zy + z4y * zx;
                        const ar = 4 * z5x + 1, ai = 4 * z5y, br = 5 * z4x, bi = 5 * z4y;
                        const d = br * br + bi * bi;
                        if (d < 1e-24) break;
                        nx = (ar * br + ai * bi) / d;
                        ny = (ai * br - ar * bi) / d;
                    } else if (modelId === 'newton_nonconv') {
                        const z2x = zx * zx - zy * zy, z2y = 2 * zx * zy;
                        const z3x = z2x * zx - z2y * zy, z3y = z2x * zy + z2y * zx;
                        const ar = 2 * z3x - 2, ai = 2 * z3y;
                        const br = 3 * z2x - 2, bi = 3 * z2y;
                        const d = br * br + bi * bi;
                        if (d < 1e-24) break;
                        nx = (ar * br + ai * bi) / d;
                        ny = (ai * br - ar * bi) / d;
                    } else {
                        const z2x = zx * zx - zy * zy, z2y = 2 * zx * zy;
                        const z3x = z2x * zx - z2y * zy, z3y = z2x * zy + z2y * zx;
                        const fpx = z3x + (cm1x * zx - cm1y * zy) - pcx;
                        const fpy = z3y + (cm1x * zy + cm1y * zx) - pcy;
                        const dpx = 3 * z2x + cm1x, dpy = 3 * z2y + cm1y;
                        const d = dpx * dpx + dpy * dpy;
                        if (d < 1e-24) break;
                        nx = zx - (fpx * dpx + fpy * dpy) / d;
                        ny = zy - (fpy * dpx - fpx * dpy) / d;
                    }

                    const ddx = nx - zx;
                    const ddy = ny - zy;
                    zx = nx;
                    zy = ny;
                    if (ddx * ddx + ddy * ddy < 1e-11) {
                        convergedIter = iter;
                        break;
                    }
                }

                if (convergedIter < 0 || !isFinite(zx) || !isFinite(zy)) {
                    buf32[idx] = darkInterior;
                } else {
                    let rootIdx = 0;
                    if (fixedRoots) {
                        let bestD2 = 1e9;
                        for (let k = 0; k < numFixed; k++) {
                            const rx = zx - fixedRoots[k * 2];
                            const ry = zy - fixedRoots[k * 2 + 1];
                            const d2 = rx * rx + ry * ry;
                            if (d2 < bestD2) {
                                bestD2 = d2;
                                rootIdx = k;
                            }
                        }
                    } else {
                        let found = -1;
                        for (let k = 0; k < dynRootsX.length; k++) {
                            const rx = zx - dynRootsX[k];
                            const ry = zy - dynRootsY[k];
                            if (rx * rx + ry * ry < 1e-5) {
                                found = k;
                                break;
                            }
                        }
                        if (found < 0) {
                            dynRootsX.push(zx);
                            dynRootsY.push(zy);
                            rootIdx = dynRootsX.length - 1;
                        } else {
                            rootIdx = found;
                        }
                    }
                    const basinSet = BASIN_PALETTES[paletteId] || BASIN_PALETTES.spectral;
                    const base = basinSet[rootIdx % basinSet.length];
                    const shade = Math.max(0.20, Math.pow(0.86, convergedIter));
                    buf32[idx] = packRGBA(
                        (base[0] * shade) | 0,
                        (base[1] * shade) | 0,
                        (base[2] * shade) | 0
                    );
                }
            }
        }
        return buf32;
        return;
    }

    if (modelId && modelId.startsWith('lyapunov_')) {
        const modelObj = FRACTAL_MODELS.find(m => m.id === modelId);
        const seqStr = (modelObj && modelObj.seq) ? modelObj.seq : 'AB';
        const seqLen = seqStr.length;
        const seqIsB = new Uint8Array(seqLen);
        for (let k = 0; k < seqLen; k++) seqIsB[k] = (seqStr.charCodeAt(k) === 66) ? 1 : 0;

        const warmSteps = Math.max(32, (maxIter * 0.30) | 0);
        const evalSteps = Math.max(64, maxIter);
        const invEval = 1.0 / evalSteps;

        // Paletas dedicadas para expoente de Lyapunov (lambda < 0 ordenado vs lambda > 0 caótico)
        const orderColor = paletteId === 'ocean' ? [56, 189, 248] : (paletteId === 'fire' ? [250, 204, 21] : [245, 158, 11]);
        const superOrderColor = paletteId === 'ocean' ? [224, 242, 254] : (paletteId === 'fire' ? [255, 251, 235] : [254, 243, 199]);
        const chaosColor = paletteId === 'ocean' ? [30, 58, 138] : (paletteId === 'fire' ? [153, 27, 27] : [49, 46, 129]);

        let idx = 0;
        for (let py = pyStart; py < pyEnd; py++) {
            const rB = yMax - (py + 0.5) * dy;
            for (let px = 0; px < width; px++, idx++) {
                const rA = xMin + (px + 0.5) * dx;
                let x = 0.5;
                let stepIdx = 0;

                // Transiente inicial
                for (let w = 0; w < warmSteps; w++) {
                    const r = seqIsB[stepIdx] ? rB : rA;
                    stepIdx++;
                    if (stepIdx === seqLen) stepIdx = 0;
                    x = r * x * (1.0 - x);
                }

                // Acúmulo do expoente de Lyapunov
                let sumLog = 0.0;
                let diverged = false;
                for (let n = 0; n < evalSteps; n++) {
                    const r = seqIsB[stepIdx] ? rB : rA;
                    stepIdx++;
                    if (stepIdx === seqLen) stepIdx = 0;
                    const deriv = Math.abs(r * (1.0 - 2.0 * x));
                    sumLog += Math.log(deriv > 1e-16 ? deriv : 1e-16);
                    x = r * x * (1.0 - x);
                    if (!isFinite(x) || x < -1e4 || x > 1e4) {
                        diverged = true;
                        break;
                    }
                }

                if (diverged) {
                    buf32[idx] = packRGBA(8, 12, 24);
                } else {
                    const lambda = sumLog * invEval;
                    if (lambda < 0.0) {
                        // Regime estável/periódico: quanto mais negativo, mais brilhante (superatratores)
                        const u = Math.min(1.0, Math.pow(Math.min(2.5, -lambda) / 2.5, 0.55));
                        const rCol = (20 + (orderColor[0] - 20) * Math.min(1.0, u * 1.35) + (superOrderColor[0] - orderColor[0]) * Math.max(0.0, (u - 0.65) * 2.8)) | 0;
                        const gCol = (26 + (orderColor[1] - 26) * Math.min(1.0, u * 1.35) + (superOrderColor[1] - orderColor[1]) * Math.max(0.0, (u - 0.65) * 2.8)) | 0;
                        const bCol = (42 + (orderColor[2] - 42) * Math.min(1.0, u * 1.35) + (superOrderColor[2] - orderColor[2]) * Math.max(0.0, (u - 0.65) * 2.8)) | 0;
                        buf32[idx] = packRGBA(Math.min(255, rCol), Math.min(255, gCol), Math.min(255, bCol));
                    } else {
                        // Regime caótico (lambda > 0)
                        const v = Math.min(1.0, Math.pow(Math.min(1.2, lambda) / 1.2, 0.65));
                        const rCol = (10 + chaosColor[0] * v) | 0;
                        const gCol = (15 + chaosColor[1] * v) | 0;
                        const bCol = (30 + chaosColor[2] * v) | 0;
                        buf32[idx] = packRGBA(Math.min(255, rCol), Math.min(255, gCol), Math.min(255, bCol));
                    }
                }
            }
        }
        return buf32;
        return;
    }

    if (modelId === 'nova' || modelId === 'nova_julia') {
        const isParam = (modelId === 'nova');
        const basinSet = BASIN_PALETTES[paletteId] || BASIN_PALETTES.spectral;
        let idx = 0;
        for (let py = pyStart; py < pyEnd; py++) {
            const wy = yMax - (py + 0.5) * dy;
            for (let px = 0; px < width; px++, idx++) {
                const wx = xMin + (px + 0.5) * dx;
                let zx = isParam ? 1.0 : wx;
                let zy = isParam ? 0.0 : wy;
                const cx = isParam ? wx : pcx;
                const cy = isParam ? wy : pcy;
                let convIter = -1;

                for (let iter = 0; iter < maxIter; iter++) {
                    const z2x = zx * zx - zy * zy, z2y = 2.0 * zx * zy;
                    const z3x = z2x * zx - z2y * zy, z3y = z2x * zy + z2y * zx;
                    const ar = 2.0 * z3x + 1.0, ai = 2.0 * z3y;
                    const br = 3.0 * z2x, bi = 3.0 * z2y;
                    const d = br * br + bi * bi;
                    if (d < 1e-20) break;
                    const nx = (ar * br + ai * bi) / d + cx;
                    const ny = (ai * br - ar * bi) / d + cy;
                    const ddx = nx - zx, ddy = ny - zy;
                    zx = nx;
                    zy = ny;
                    if (ddx * ddx + ddy * ddy < 1e-10) {
                        convIter = iter;
                        break;
                    }
                    if (zx * zx + zy * zy > 1e6) break;
                }

                if (convIter < 0 || !isFinite(zx) || !isFinite(zy)) {
                    buf32[idx] = darkInterior;
                } else {
                    let rootIdx = 0;
                    let bestD2 = 1e9;
                    for (let k = 0; k < 3; k++) {
                        const rx = zx - ROOTS_3[k * 2];
                        const ry = zy - ROOTS_3[k * 2 + 1];
                        const d2 = rx * rx + ry * ry;
                        if (d2 < bestD2) {
                            bestD2 = d2;
                            rootIdx = k;
                        }
                    }
                    const base = basinSet[rootIdx % basinSet.length];
                    const shade = Math.max(0.22, Math.pow(0.88, convIter));
                    buf32[idx] = packRGBA(
                        (base[0] * shade) | 0,
                        (base[1] * shade) | 0,
                        (base[2] * shade) | 0
                    );
                }
            }
        }
        return buf32;
        return;
    }

    if (modelId === 'magnet1' || modelId === 'magnet1_julia') {
        const isParam = (modelId === 'magnet1');
        const basinSet = BASIN_PALETTES[paletteId] || BASIN_PALETTES.spectral;
        const fixedAttrColor = basinSet[0];
        let idx = 0;
        for (let py = pyStart; py < pyEnd; py++) {
            const wy = yMax - (py + 0.5) * dy;
            for (let px = 0; px < width; px++, idx++) {
                const wx = xMin + (px + 0.5) * dx;
                let zx = isParam ? 0.0 : wx;
                let zy = isParam ? 0.0 : wy;
                const cx = isParam ? wx : pcx;
                const cy = isParam ? wy : pcy;

                let state = 0; // 0 = não convergiu, 1 = escapou para infinito, 2 = atraído por z = 1
                let stopIter = maxIter;
                let modSq = 0.0;

                for (let iter = 0; iter < maxIter; iter++) {
                    const numX = (zx * zx - zy * zy) + cx - 1.0;
                    const numY = 2.0 * zx * zy + cy;
                    const denX = 2.0 * zx + cx - 2.0;
                    const denY = 2.0 * zy + cy;
                    const d = denX * denX + denY * denY;
                    if (d < 1e-20) {
                        state = 1;
                        stopIter = iter + 1;
                        modSq = 1e6;
                        break;
                    }
                    const qx = (numX * denX + numY * denY) / d;
                    const qy = (numY * denX - numX * denY) / d;
                    zx = qx * qx - qy * qy;
                    zy = 2.0 * qx * qy;

                    modSq = zx * zx + zy * zy;
                    if (modSq > 100.0 || !isFinite(modSq)) {
                        state = 1;
                        stopIter = iter + 1;
                        break;
                    }
                    const d1x = zx - 1.0;
                    if (d1x * d1x + zy * zy < 1e-8) {
                        state = 2;
                        stopIter = iter + 1;
                        break;
                    }
                }

                if (state === 1) {
                    const smooth = modSq > 1.0 ? Math.max(0.0, stopIter + 1.0 - Math.log(0.5 * Math.log(modSq)) * invLog2) : stopIter;
                    const lutIdx = Math.min(LUT_SIZE - 1, Math.max(0, ((smooth * invMaxIter) * (LUT_SIZE - 1)) | 0));
                    buf32[idx] = lut[lutIdx];
                } else if (state === 2) {
                    const shade = Math.max(0.18, 0.78 * Math.pow(0.93, stopIter));
                    buf32[idx] = packRGBA(
                        (fixedAttrColor[0] * shade) | 0,
                        (fixedAttrColor[1] * shade) | 0,
                        (fixedAttrColor[2] * shade) | 0
                    );
                } else {
                    buf32[idx] = darkInterior;
                }
            }
        }
        return buf32;
        return;
    }

    // Mapas de tempo de escape (Mandelbrot, Julia, Burning Ship, Tricorn, Multibrot3, Julia3, Celtic)
 const isParamSpace = (
     modelId === 'mandelbrot' ||
     modelId === 'burning_ship' ||
     modelId === 'tricorn' ||
     modelId === 'multibrot3' ||
     modelId === 'celtic' ||
     modelId === 'phoenix'
 );
 const bailoutSq = 16.0;
 const effMaxIter = maxIter;
 const effInvMaxIter = invMaxIter;

    let idx = 0;
    for (let py = pyStart; py < pyEnd; py++) {
        const wy = yMax - (py + 0.5) * dy;
        for (let px = 0; px < width; px++, idx++) {
            const wx = xMin + (px + 0.5) * dx;
            let zx = isParamSpace ? 0.0 : wx;
            let zy = isParamSpace ? 0.0 : wy;
            const cx = isParamSpace ? wx : pcx;
            const cy = isParamSpace ? wy : pcy;

            // Cardióide principal e bulbo de período-2 do Mandelbrot (pula 90% dos pixels internos instantaneamente!)
            if (modelId === 'mandelbrot') {
                const q = (cx - 0.25) * (cx - 0.25) + cy * cy;
                if (q * (q + (cx - 0.25)) <= 0.25 * cy * cy || ((cx + 1.0) * (cx + 1.0) + cy * cy) <= 0.0625) {
                    buf32[idx] = darkInterior;
                    continue;
                }
            }

            let iter = 0;
            let escaped = false;
            let zx2 = zx * zx;
            let zy2 = zy * zy;
            let zPrevX = 0.0;
            let zPrevY = 0.0;

            while (iter < effMaxIter) {
                if (modelId === 'mandelbrot' || modelId === 'julia') {
                    zy = 2.0 * zx * zy + cy;
                    zx = zx2 - zy2 + cx;
                } else if (modelId === 'burning_ship') {
                    zy = 2.0 * Math.abs(zx * zy) + cy;
                    zx = zx2 - zy2 + cx;
                } else if (modelId === 'tricorn') {
                    zy = -2.0 * zx * zy + cy;
                    zx = zx2 - zy2 + cx;
                } else if (modelId === 'multibrot3' || modelId === 'julia3') {
                 const nextZx = zx * (zx2 - 3.0 * zy2) + cx;
                 zy = zy * (3.0 * zx2 - zy2) + cy;
                 zx = nextZx;
             } else if (modelId === 'celtic') {
                 zy = 2.0 * zx * zy + cy;
                 zx = Math.abs(zx2 - zy2) + cx;
             } else if (modelId === 'phoenix' || modelId === 'phoenix_julia') {
                 const nextZx = zx2 - zy2 + cx + cy * zPrevX;
                 const nextZy = 2.0 * zx * zy + cy * zPrevY;
                 zPrevX = zx;
                 zPrevY = zy;
                 zx = nextZx;
                 zy = nextZy;
             }

                iter++;
                zx2 = zx * zx;
                zy2 = zy * zy;
                if (zx2 + zy2 > bailoutSq || !isFinite(zx2)) {
                    escaped = true;
                    break;
                }
            }

            if (!escaped) {
                buf32[idx] = darkInterior;
            } else {
                const modSq = zx2 + zy2;
                const smooth = modSq > 1.0 ? Math.max(0.0, iter + 1.0 - Math.log(0.5 * Math.log(modSq)) * invLog2) : iter;
                const lutIdx = Math.min(LUT_SIZE - 1, Math.max(0, ((smooth * effInvMaxIter) * (LUT_SIZE - 1)) | 0));
                buf32[idx] = lut[lutIdx];
            }
        }
    }

    return buf32;
}

export function renderFractalToImageData(ctx, width, height, modelId, bounds, paramC, maxIter = 120, paletteId = 'spectral') {
    const buf32 = computeFractalBuffer({ width, height, pyStart: 0, pyEnd: height, modelId, bounds, paramC, maxIter, paletteId });
    const imgData = ctx.createImageData(width, height);
    new Uint32Array(imgData.data.buffer).set(buf32);
    ctx.putImageData(imgData, 0, 0);
}

export function computeLyapunovSeries(modelId, rA, rB, steps = 65) {
    const modelObj = FRACTAL_MODELS.find(m => m.id === modelId);
    const seqStr = (modelObj && modelObj.seq) ? modelObj.seq : 'AB';
    const seqLen = seqStr.length;
    let x = 0.5;
    const xs = [x];
    let sumLog = 0.0;
    const warm = 40;
    for (let i = 0; i < warm + steps; i++) {
        const r = seqStr[i % seqLen] === 'B' ? rB : rA;
        const deriv = Math.abs(r * (1.0 - 2.0 * x));
        if (i >= warm) {
            sumLog += Math.log(deriv > 1e-16 ? deriv : 1e-16);
        }
        x = r * x * (1.0 - x);
        if (!isFinite(x)) break;
        if (i >= warm) xs.push(x);
    }
    const nEff = Math.max(1, xs.length - 1);
    return { series: xs, lambda: sumLog / nEff, seq: seqStr };
}
