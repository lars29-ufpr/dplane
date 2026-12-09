// js/math-engine.js
// Motor numérico 1D (v2.1): derivada adaptativa, Expoente de Lyapunov e raízes simples/múltiplas

const SQRT_EPS = 1.4901161193847656e-8;

function adaptiveEps1D(x) {
    return SQRT_EPS * Math.max(1.0, Math.abs(x));
}

/**
 * Compila a string da fórmula em uma função JavaScript nativa de altíssima performance.
 * @param {string} formulaStr - Ex: "p.r * x * (1 - x)"
 * @returns {Function} Função que recebe (x, p) onde p é o objeto de parâmetros
 */
export function compile1DFunction(formulaStr) {
    try {
        return new Function('x', 'p', `return ${formulaStr};`);
    } catch (e) {
        console.error("Erro ao compilar função:", e);
        return () => 0;
    }
}

/**
 * Calcula o Expoente de Lyapunov (λ_L) para classificar o regime dinâmico.
 * λ_L < 0 (estável), λ_L = 0 (bifurcação), λ_L > 0 (caos).
 */
export function calculateLyapunov(f, x0, p, transient = 200, iterations = 800) {
    let x = x0;

    for (let i = 0; i < transient; i++) {
        x = f(x, p);
        if (!isFinite(x) || Math.abs(x) > 1e6) return NaN;
    }

    let sumLn = 0;
    for (let i = 0; i < iterations; i++) {
        const eps = adaptiveEps1D(x);
        const df = (f(x + eps, p) - f(x - eps, p)) / (2 * eps);
        const absDf = Math.abs(df);

        sumLn += Math.log(absDf < 1e-12 ? 1e-12 : absDf);

        x = f(x, p);
        if (!isFinite(x) || Math.abs(x) > 1e6) return NaN;
    }

    return sumLn / iterations;
}

/**
 * Encontra pontos fixos f(x) = x no intervalo visível (incluindo raízes de multiplicidade par / tangentes)
 * e classifica a estabilidade.
 */
export function findFixedPoints(f, p, xMin, xMax, subintervals = 240) {
    const g = (x) => f(x, p) - x;
    const dx = (xMax - xMin) / subintervals;
    const points = [];

    const registerRoot = (root) => {
        if (!isFinite(root) || root < xMin - 1e-6 || root > xMax + 1e-6) return;
        if (Math.abs(g(root)) > 1e-5) return;

        const alreadyExists = points.some(pt => Math.abs(pt.x - root) < 1e-4);
        if (alreadyExists) return;

        const eps = adaptiveEps1D(root);
        const df = (f(root + eps, p) - f(root - eps, p)) / (2 * eps);
        const absDf = Math.abs(df);

        let type = "estavel";
        let color = "#10b981";

        if (Math.abs(absDf - 1) < 0.015) {
            type = "neutro";
            color = "#f59e0b";
        } else if (absDf > 1) {
            type = "instavel";
            color = "#ef4444";
        }

        points.push({
            x: root,
            derivative: df,
            type,
            color,
            mode: df < 0 ? "oscilatorio" : "monotono"
        });
    };

    const gridX = new Array(subintervals + 1);
    const gridG = new Array(subintervals + 1);
    for (let i = 0; i <= subintervals; i++) {
        gridX[i] = xMin + i * dx;
        gridG[i] = g(gridX[i]);
    }

    // 1. Raízes com troca de sinal (multiplicidade ímpar) via Bisseção
    for (let i = 0; i < subintervals; i++) {
        let a = gridX[i];
        let b = gridX[i + 1];
        let ga = gridG[i];
        let gb = gridG[i + 1];

        if (isFinite(ga) && isFinite(gb) && ga * gb <= 0) {
            let root = a;
            for (let k = 0; k < 35; k++) {
                root = 0.5 * (a + b);
                const groot = g(root);
                if (Math.abs(groot) < 1e-10) break;
                if (ga * groot <= 0) {
                    b = root;
                    gb = groot;
                } else {
                    a = root;
                    ga = groot;
                }
            }
            registerRoot(root);
        }
    }

    // 2. Mínimos locais de |g(x)| (raízes tangentes / multiplicidade par) via Newton amortecido
    for (let i = 1; i < subintervals; i++) {
        const gPrev = Math.abs(gridG[i - 1]);
        const gCurr = Math.abs(gridG[i]);
        const gNext = Math.abs(gridG[i + 1]);

        if (isFinite(gPrev) && isFinite(gCurr) && isFinite(gNext) &&
            gCurr <= gPrev && gCurr <= gNext && gCurr < 0.05 * Math.max(1, xMax - xMin)) {
            let x = gridX[i];
            for (let iter = 0; iter < 30; iter++) {
                const gx = g(x);
                if (Math.abs(gx) < 1e-10) break;
                const eps = adaptiveEps1D(x);
                const dgx = (g(x + eps) - g(x - eps)) / (2 * eps);
                if (Math.abs(dgx) < 1e-12) break;
                const step = gx / dgx;
                x -= 0.5 * step; // Amortecimento para multiplicidade 2
                if (!isFinite(x)) break;
            }
            registerRoot(x);
        }
    }

    points.sort((a, b) => a.x - b.x);
    return points;
}
