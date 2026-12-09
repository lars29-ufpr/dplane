// js/models.js

export const MODELS_1D = [
    {
        id: "tent",
        nameKey: "model.tent.name",
        formula: "p.r * Math.min(x, 1 - x)",
        params: [
            { id: "r", labelKey: "model.tent.param.r", min: 0.0, max: 2.0, step: 0.01, default: 1.5 }
        ],
        defaultX0: 0.2,
        domain: { min: 0, max: 1 },
        descKey: "model.tent.desc",
        bifurcationConfig: { paramX: "r", xMin: 0.0, xMax: 2.0, yMin: 0, yMax: 1 }
    },
    {
        id: "logistic",
        nameKey: "model.logistic.name",
        formula: "p.r * x * (1 - x)",
        params: [
            { id: "r", labelKey: "model.logistic.param.r", min: 1.0, max: 4.0, step: 0.01, default: 2.8 }
        ],
        defaultX0: 0.2,
        domain: { min: 0, max: 1 },
        descKey: "model.logistic.desc",
        bifurcationConfig: { paramX: "r", xMin: 1.0, xMax: 4.0, yMin: 0, yMax: 1 }
    },
    {
        id: "sine",
        nameKey: "model.sine.name",
        formula: "p.r * Math.sin(Math.PI * x)",
        params: [
            { id: "r", labelKey: "model.sine.param.r", min: 0.0, max: 1.0, step: 0.005, default: 0.88 }
        ],
        defaultX0: 0.25,
        domain: { min: 0, max: 1 },
        descKey: "model.sine.desc",
        bifurcationConfig: { paramX: "r", xMin: 0.0, xMax: 1.0, yMin: 0, yMax: 1 }
    },
    {
        id: "gauss",
        nameKey: "model.gauss.name",
        formula: "Math.exp(-p.alpha * x * x) + p.beta",
        params: [
            { id: "alpha", labelKey: "model.gauss.param.alpha", min: 1.0, max: 12.0, step: 0.1, default: 6.2 },
            { id: "beta", labelKey: "model.gauss.param.beta", min: -1.0, max: 0.5, step: 0.01, default: -0.55 }
        ],
        defaultX0: 0.1,
        domain: { min: -1.2, max: 1.2 },
        descKey: "model.gauss.desc",
        bifurcationConfig: { paramX: "beta", xMin: -1.0, xMax: 0.5, yMin: -1.2, yMax: 1.2 }
    },
    {
        id: "circle",
        nameKey: "model.circle.name",
        formula: "(((x + p.omega - (p.K / (2 * Math.PI)) * Math.sin(2 * Math.PI * x)) % 1) + 1) % 1",
        params: [
            { id: "omega", labelKey: "model.circle.param.omega", min: 0.0, max: 1.0, step: 0.005, default: 0.38 },
            { id: "K", labelKey: "model.circle.param.k", min: 0.0, max: 4.0, step: 0.02, default: 1.2 }
        ],
        defaultX0: 0.2,
        domain: { min: 0, max: 1 },
        descKey: "model.circle.desc",
        bifurcationConfig: { paramX: "omega", xMin: 0.0, xMax: 1.0, yMin: 0, yMax: 1 }
    },
    {
        id: "ricker",
        nameKey: "model.ricker.name",
        formula: "x * Math.exp(p.r * (1 - x / p.K))",
        params: [
            { id: "r", labelKey: "model.ricker.param.r", min: 0.1, max: 4.0, step: 0.05, default: 2.2 },
            { id: "K", labelKey: "model.ricker.param.k", min: 10, max: 200, step: 5, default: 100 }
        ],
        defaultX0: 10,
        domain: { min: 0, max: 250 },
        descKey: "model.ricker.desc",
        bifurcationConfig: { paramX: "r", xMin: 0.1, xMax: 4.0, yMin: 0, yMax: 250 }
    },
    {
        id: "hassell",
        nameKey: "model.hassell.name",
        formula: "(p.lambda * x) / ((1 + p.a * x) ** p.b)",
        params: [
            { id: "lambda", labelKey: "model.hassell.param.lambda", min: 1.1, max: 100.0, step: 1.0, default: 50.0 },
            { id: "a", labelKey: "model.hassell.param.a", min: 0.01, max: 1.0, step: 0.01, default: 0.1 },
            { id: "b", labelKey: "model.hassell.param.b", min: 0.1, max: 10.0, step: 0.1, default: 2.5 }
        ],
        defaultX0: 10,
        domain: { min: 0, max: 100 },
        descKey: "model.hassell.desc",
        bifurcationConfig: { paramX: "lambda", xMin: 1.1, xMax: 100.0, yMin: 0, yMax: 100 }
    },
    {
        id: "allee",
        nameKey: "model.allee.name",
        formula: "p.a * (x ** 2) * (1 - x)",
        params: [
            { id: "a", labelKey: "model.allee.param.a", min: 1.0, max: 6.0, step: 0.05, default: 4.5 }
        ],
        defaultX0: 0.5,
        domain: { min: 0, max: 1 },
        descKey: "model.allee.desc",
        bifurcationConfig: { paramX: "a", xMin: 1.0, xMax: 6.0, yMin: 0, yMax: 1 }
    },
    {
        id: "fishery",
        nameKey: "model.fishery.name",
        formula: "(p.b * x) / (p.a + x) - p.E * x",
        params: [
            { id: "a", labelKey: "model.fishery.param.a", min: 0.1, max: 50.0, step: 1.0, default: 10.0 },
            { id: "b", labelKey: "model.fishery.param.b", min: 1.0, max: 100.0, step: 1.0, default: 50.0 },
            { id: "E", labelKey: "model.fishery.param.e", min: 0.0, max: 5.0, step: 0.05, default: 1.5 }
        ],
        defaultX0: 20,
        domain: { min: 0, max: 50 },
        descKey: "model.fishery.desc",
        bifurcationConfig: { paramX: "E", xMin: 0.0, xMax: 5.0, yMin: 0, yMax: 50 }
    },
    {
        id: "custom_1d",
        nameKey: "model.custom1d.name",
        isCustom: true,
        rawFormula: "r * sin(pi * x)",
        formula: "p.r * Math.sin(Math.PI * x)",
        params: [
            { id: "r", label: "r", min: 0.0, max: 1.0, step: 0.01, default: 0.85 }
        ],
        defaultX0: 0.25,
        domain: { min: 0, max: 1 },
        descKey: "model.custom1d.desc",
        bifurcationConfig: { paramX: "r", xMin: 0.0, xMax: 1.0, yMin: 0, yMax: 1 }
    }
];
