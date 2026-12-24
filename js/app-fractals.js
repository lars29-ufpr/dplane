// js/app-fractals.js
import { setLanguage, currentLang, translations } from './i18n.js?v=2.3.3';
import { FRACTAL_MODELS, renderFractalToImageData, traceComplexOrbit, computeLyapunovSeries } from './fractals-engine.js?v=2.3.3';
import { exportCanvasPNG, exportFractalSVG } from './export.js?v=2.3.3';
import { initUiTheme } from './theme.js';

const NOTABLE_FRACTAL_PRESETS = [
    // newton_z3
    { id: 'wadaTriple', modelId: 'newton_z3', labelKey: 'frac.preset.wadaTriple', bounds: { xMin: -0.45, xMax: 0.45, yMin: -0.35, yMax: 0.35 }, maxIter: 140 },
    { id: 'newtonBulbs', modelId: 'newton_z3', labelKey: 'frac.preset.newtonBulbs', bounds: { xMin: -1.15, xMax: -0.25, yMin: -0.35, yMax: 0.35 }, maxIter: 160 },
    // newton_z4
    { id: 'newton4Sym', modelId: 'newton_z4', labelKey: 'frac.preset.newton4Sym', bounds: { xMin: -0.65, xMax: 0.65, yMin: -0.5, yMax: 0.5 }, maxIter: 150 },
    // newton_z5
    { id: 'newton5Star', modelId: 'newton_z5', labelKey: 'frac.preset.newton5Star', bounds: { xMin: -0.7, xMax: 0.7, yMin: -0.55, yMax: 0.55 }, maxIter: 150 },
    // newton_nonconv
    { id: 'newtonIsland', modelId: 'newton_nonconv', labelKey: 'frac.preset.newtonIsland', bounds: { xMin: -0.45, xMax: 1.35, yMin: -0.7, yMax: 0.7 }, maxIter: 150 },
    { id: 'newtonNonConvBorder', modelId: 'newton_nonconv', labelKey: 'frac.preset.newtonNonConvBorder', bounds: { xMin: -0.32, xMax: 0.28, yMin: -0.24, yMax: 0.24 }, maxIter: 180 },
    // nova
    { id: 'novaMini', modelId: 'nova', labelKey: 'frac.preset.novaMini', bounds: { xMin: -0.65, xMax: 0.25, yMin: -0.35, yMax: 0.35 }, maxIter: 180 },
    // nova_julia
    { id: 'novaJuliaClassic', modelId: 'nova_julia', labelKey: 'frac.preset.novaJuliaClassic', c: { cx: 0.25, cy: 0.0 }, bounds: { xMin: -1.6, xMax: 1.6, yMin: -1.25, yMax: 1.25 }, maxIter: 160 },
    // magnet1
    { id: 'magnetPhase', modelId: 'magnet1', labelKey: 'frac.preset.magnetPhase', bounds: { xMin: -0.5, xMax: 3.2, yMin: -1.5, yMax: 1.5 }, maxIter: 160 },
    // magnet1_julia
    { id: 'magnetJuliaClassic', modelId: 'magnet1_julia', labelKey: 'frac.preset.magnetJuliaClassic', c: { cx: 1.2, cy: 0.4 }, bounds: { xMin: -2.0, xMax: 2.0, yMin: -1.5, yMax: 1.5 }, maxIter: 160 },
    // newton_cayley
    { id: 'cayleySaddle', modelId: 'newton_cayley', labelKey: 'frac.preset.cayleySaddle', bounds: { xMin: 0.2, xMax: 1.8, yMin: -0.65, yMax: 0.65 }, maxIter: 150 },
    // halley_z3
    { id: 'halleyWada', modelId: 'halley_z3', labelKey: 'frac.preset.halleyWada', bounds: { xMin: -0.6, xMax: 0.6, yMin: -0.45, yMax: 0.45 }, maxIter: 140 },
    // mandelbrot
    { id: 'seahorse', modelId: 'mandelbrot', labelKey: 'frac.preset.seahorse', bounds: { xMin: -0.78, xMax: -0.72, yMin: 0.08, yMax: 0.14 }, maxIter: 220 },
    { id: 'minibrot', modelId: 'mandelbrot', labelKey: 'frac.preset.minibrot', bounds: { xMin: -1.78, xMax: -1.74, yMin: -0.02, yMax: 0.02 }, maxIter: 240 },
    { id: 'spiral', modelId: 'mandelbrot', labelKey: 'frac.preset.spiral', bounds: { xMin: -0.095, xMax: -0.075, yMin: 0.648, yMax: 0.668 }, maxIter: 240 },
    // julia
    { id: 'douady', modelId: 'julia', labelKey: 'frac.preset.douady', c: { cx: -0.123, cy: 0.745 }, bounds: { xMin: -1.6, xMax: 1.6, yMin: -1.25, yMax: 1.25 }, maxIter: 180 },
    { id: 'dendrite', modelId: 'julia', labelKey: 'frac.preset.dendrite', c: { cx: 0.0, cy: 1.0 }, bounds: { xMin: -1.55, xMax: 1.55, yMin: -1.2, yMax: 1.2 }, maxIter: 180 },
    { id: 'sanmarco', modelId: 'julia', labelKey: 'frac.preset.sanmarco', c: { cx: -0.75, cy: 0.0 }, bounds: { xMin: -1.65, xMax: 1.65, yMin: -1.25, yMax: 1.25 }, maxIter: 180 },
    // burning_ship
    { id: 'shipHull', modelId: 'burning_ship', labelKey: 'frac.preset.shipHull', bounds: { xMin: -1.82, xMax: -1.70, yMin: -0.09, yMax: 0.02 }, maxIter: 200 },
    { id: 'shipMini', modelId: 'burning_ship', labelKey: 'frac.preset.shipMini', bounds: { xMin: -1.78, xMax: -1.74, yMin: -0.03, yMax: 0.01 }, maxIter: 240 },
    // tricorn
    { id: 'tricornHorns', modelId: 'tricorn', labelKey: 'frac.preset.tricornHorns', bounds: { xMin: -1.55, xMax: 1.15, yMin: -1.25, yMax: 1.25 }, maxIter: 160 },
    // multibrot3
    { id: 'multibrot3Sym', modelId: 'multibrot3', labelKey: 'frac.preset.multibrot3Sym', bounds: { xMin: -1.35, xMax: 1.35, yMin: -1.15, yMax: 1.15 }, maxIter: 160 },
    // julia3
    { id: 'julia3Classic', modelId: 'julia3', labelKey: 'frac.preset.julia3Classic', c: { cx: 0.4, cy: 0.0 }, bounds: { xMin: -1.45, xMax: 1.45, yMin: -1.15, yMax: 1.15 }, maxIter: 160 },
    // phoenix
    { id: 'phoenixParam', modelId: 'phoenix', labelKey: 'frac.preset.phoenixParam', bounds: { xMin: -1.2, xMax: 1.0, yMin: -1.0, yMax: 1.0 }, maxIter: 160 },
    // phoenix_julia
    { id: 'phoenixClassic', modelId: 'phoenix_julia', labelKey: 'frac.preset.phoenixClassic', c: { cx: 0.5667, cy: -0.5 }, bounds: { xMin: -1.5, xMax: 1.5, yMin: -1.2, yMax: 1.2 }, maxIter: 180 },
    // celtic
    { id: 'celticHeart', modelId: 'celtic', labelKey: 'frac.preset.celticHeart', bounds: { xMin: -1.85, xMax: 0.85, yMin: -1.15, yMax: 1.15 }, maxIter: 180 },
    // lyapunov_ab
    { id: 'lyapABSwallow', modelId: 'lyapunov_ab', labelKey: 'frac.preset.lyapABSwallow', c: { cx: 3.55, cy: 3.85 }, bounds: { xMin: 3.0, xMax: 4.0, yMin: 3.0, yMax: 4.0 }, maxIter: 180 },
    // lyapunov_aabb
    { id: 'lyapSwallow', modelId: 'lyapunov_aabb', labelKey: 'frac.preset.lyapSwallow', c: { cx: 3.65, cy: 3.75 }, bounds: { xMin: 3.2, xMax: 4.0, yMin: 3.2, yMax: 4.0 }, maxIter: 200 },
    // lyapunov_abbb
    { id: 'lyapABBB', modelId: 'lyapunov_abbb', labelKey: 'frac.preset.lyapABBB', c: { cx: 3.45, cy: 3.88 }, bounds: { xMin: 3.1, xMax: 4.0, yMin: 3.1, yMax: 4.0 }, maxIter: 200 },
    // lyapunov_zircon
    { id: 'zirconCore', modelId: 'lyapunov_zircon', labelKey: 'frac.preset.zirconCore', c: { cx: 3.4, cy: 3.85 }, bounds: { xMin: 2.5, xMax: 3.4, yMin: 3.4, yMax: 4.0 }, maxIter: 200 },
    { id: 'zirconCrystal', modelId: 'lyapunov_zircon', labelKey: 'frac.preset.zirconCrystal', c: { cx: 2.95, cy: 3.72 }, bounds: { xMin: 2.6, xMax: 3.3, yMin: 3.45, yMax: 3.95 }, maxIter: 220 }
];

class DPlaneFractalsApp {
    constructor() {
        this.currentModel = FRACTAL_MODELS[0];
        this.bounds = { ...this.currentModel.bounds };
        this.juliaBounds = { xMin: -1.75, xMax: 1.75, yMin: -1.35, yMax: 1.35 };
        this.paramC = { ...this.currentModel.defaultC };
        this.maxIter = 120;
        this.paletteId = 'spectral';
        this.orbitPoints = [];
        this.refineTimer = null;
        this.mainJobId = 0;
        this.juliaJobId = 0;
        this.mainInFlight = false;
        this.juliaInFlight = false;
        this.mainPendingArgs = null;
        this.juliaPendingArgs = null;
        this.dragRafPending = false;
        this.isInteracting = false;
        this.workerPool = [];
        this.useWorkers = false;
        this.initWorkerPool();
        this.offscreenCanvas = document.createElement('canvas');
        this.offscreenCtx = this.offscreenCanvas.getContext('2d');
        this.juliaOffscreen = document.createElement('canvas');
        this.juliaOffscreenCtx = this.juliaOffscreen.getContext('2d');

        this.initDOM();
        this.initLanguage();
        this.populateModels();
        if (this.populatePresets) this.populatePresets();
        this.loadModel(FRACTAL_MODELS[0].id);

        if (this.langSelect) {
            setLanguage(this.langSelect.value);
        }
    }

    initLanguage() {
        const supported = Object.keys(translations);
        const urlLang = new URLSearchParams(window.location.search).get('lang');
        let savedLang = null;
        try { savedLang = localStorage.getItem('dplane_lang'); } catch (e) {}
        let initial = (urlLang && supported.includes(urlLang)) ? urlLang : ((savedLang && supported.includes(savedLang)) ? savedLang : null);

        if (!initial) {
            const prefs = Array.isArray(navigator.languages) && navigator.languages.length
                ? navigator.languages
                : [navigator.language || 'en'];
            for (const pref of prefs) {
                const code = String(pref || '').toLowerCase().slice(0, 2);
                if (supported.includes(code)) {
                    initial = code;
                    break;
                }
            }
        }
        if (!initial) initial = 'en';
        if (this.langSelect) this.langSelect.value = initial;
        this.syncNavLinks(initial);
    }

    syncNavLinks(lang) {
        ['home-brand-link', 'nav-1d', 'nav-2d', 'nav-fractals'].forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                const base = el.getAttribute('href').split('?')[0];
                el.setAttribute('href', `${base}?lang=${lang}`);
            }
        });
    }

    initDOM() {
        this.langSelect = document.getElementById('lang-select');
        this.modelSelect = document.getElementById('fractal-model-select');
        this.presetSelect = document.getElementById('fractal-preset-select');
        this.iterSlider = document.getElementById('frac-iter-slider');
        this.iterVal = document.getElementById('frac-iter-val');
        this.paletteSelect = document.getElementById('frac-palette-select');
        this.cxSlider = document.getElementById('frac-cx-slider');
        this.cySlider = document.getElementById('frac-cy-slider');
        this.cxVal = document.getElementById('frac-cx-val');
        this.cyVal = document.getElementById('frac-cy-val');
        this.cDisplay = document.getElementById('frac-c-display');
        this.stage = document.getElementById('fractals-stage');
        this.juliaBox = document.getElementById('julia-companion-box');
        this.juliaCBadge = document.getElementById('julia-c-badge');
        this.juliaCanvas = document.getElementById('julia-preview-canvas');
        this.resetZoomBtn = document.getElementById('frac-reset-zoom-btn');
        this.clearOrbitBtn = document.getElementById('frac-clear-orbit-btn');
        this.formulaBox = document.getElementById('frac-model-formula');
        this.descBox = document.getElementById('frac-model-desc');
        this.plotTitle = document.getElementById('frac-plot-title');
        this.cursorCoords = document.getElementById('fractal-cursor-coords');
        this.canvas = document.getElementById('fractal-main-canvas');
        this.ctx = this.canvas.getContext('2d');

        initUiTheme({ syncPlot: false });

        if (this.langSelect) {
            this.langSelect.addEventListener('change', (e) => {
                setLanguage(e.target.value);
                this.syncNavLinks(e.target.value);
            });
        }

        window.addEventListener('languageChanged', () => {
            const prevId = this.currentModel.id;
            const prevPreset = this.presetSelect ? this.presetSelect.value : '';
            this.populateModels();
            this.populatePresets();
            this.modelSelect.value = prevId;
            if (this.presetSelect) this.presetSelect.value = prevPreset;
            this.updateModelTexts();
        });

        this.modelSelect.addEventListener('change', (e) => {
            this.loadModel(e.target.value);
            this.populatePresets();
        });

        if (this.presetSelect) {
            this.presetSelect.addEventListener('change', (e) => {
                this.applyPreset(e.target.value);
            });
        }

        this.iterSlider.addEventListener('input', (e) => {
            this.maxIter = parseInt(e.target.value, 10);
            this.iterVal.textContent = this.maxIter;
            this.renderProgressive();
        });

        this.paletteSelect.addEventListener('change', (e) => {
            this.paletteId = e.target.value;
            this.renderAll(1.0);
        });

        const updateCFromSliders = () => {
            this.paramC.cx = parseFloat(this.cxSlider.value);
            this.paramC.cy = parseFloat(this.cySlider.value);
            this.syncCDisplay();
            if (this.orbitPoints.length > 0) {
                const start = this.orbitPoints[0];
                this.orbitPoints = traceComplexOrbit(this.currentModel.id, start.x, start.y, this.paramC.cx, this.paramC.cy, 60);
            }
            this.renderProgressive();
        };

        this.cxSlider.addEventListener('input', updateCFromSliders);
        this.cySlider.addEventListener('input', updateCFromSliders);

        this.resetZoomBtn.addEventListener('click', () => {
            const rect = this.canvas.getBoundingClientRect();
            this.bounds = this.fitBoundsToAspect(this.currentModel.bounds, rect.width, rect.height);
         if (this.juliaCanvas) {
             const jRect = this.juliaCanvas.getBoundingClientRect();
             this.juliaBounds = this.fitBoundsToAspect({ xMin: -1.75, xMax: 1.75, yMin: -1.35, yMax: 1.35 }, jRect.width || 600, jRect.height || 500);
         }
            this.renderAll(1.0);
        });

        this.clearOrbitBtn.addEventListener('click', () => {
            this.orbitPoints = [];
            this.redrawFromBuffer();
        });

        document.getElementById('export-frac-png').addEventListener('click', () => {
            exportCanvasPNG(this.canvas, `dplane-fractal-${this.currentModel.id}`);
        });

        const expFracSvg = document.getElementById('export-frac-svg');
        if (expFracSvg) {
            expFracSvg.addEventListener('click', () => {
                const cStr = `${this.paramC.cx.toFixed(3)} ${this.paramC.cy >= 0 ? '+' : '-'} ${Math.abs(this.paramC.cy).toFixed(3)}i`;
                exportFractalSVG(
                    this.offscreenCanvas,
                    this.bounds,
                    this.orbitPoints,
                    this.plotTitle ? this.plotTitle.textContent : this.currentModel.id,
                    `c = ${cStr}`,
                    `dplane-fractal-${this.currentModel.id}`
                );
            });
        }

        const expJulia = document.getElementById('export-julia-png');
        if (expJulia) {
            expJulia.addEventListener('click', () => {
                exportCanvasPNG(this.juliaCanvas, 'dplane-julia-coupled');
            });
        }

        const expJuliaSvg = document.getElementById('export-julia-svg');
        if (expJuliaSvg) {
            expJuliaSvg.addEventListener('click', () => {
                const cStr = `${this.paramC.cx.toFixed(3)} ${this.paramC.cy >= 0 ? '+' : '-'} ${Math.abs(this.paramC.cy).toFixed(3)}i`;
                exportFractalSVG(
                    this.juliaOffscreen,
                    this.juliaBounds,
                    [],
                    `Julia K(c) (${this.currentModel.id})`,
                    `c = ${cStr}`,
                    `dplane-julia-${this.currentModel.id}`
                );
            });
        }

        this.setupCanvasInteractions();
        const guideBtn = document.getElementById('frac-guide-btn');
        const guideModal = document.getElementById('frac-guide-modal');
        const closeGuide = () => { if (guideModal) guideModal.style.display = 'none'; };
        if (guideBtn && guideModal) {
            guideBtn.addEventListener('click', () => {
                guideModal.style.display = 'flex';
            });
            const closeTop = document.getElementById('frac-guide-close-top');
            const closeBottom = document.getElementById('frac-guide-close-btn');
            if (closeTop) closeTop.addEventListener('click', closeGuide);
            if (closeBottom) closeBottom.addEventListener('click', closeGuide);
            guideModal.addEventListener('click', (ev) => {
                if (ev.target === guideModal) closeGuide();
            });
            window.addEventListener('keydown', (ev) => {
                if (ev.key === 'Escape' && guideModal.style.display === 'flex') closeGuide();
            });
        }

        window.addEventListener('resize', () => this.renderProgressive());
    }

    isParameterSpaceModel(model) {
        if (!model) return false;
        return Boolean(model.coupledJuliaId) || Boolean(model.isLyapunov) || (
            model.id === 'mandelbrot' ||
            model.id === 'burning_ship' ||
            model.id === 'tricorn' ||
            model.id === 'multibrot3' ||
            model.id === 'celtic' ||
            model.id === 'phoenix'
        );
    }

    getCoupledDynamicId(model) {
        if (!model) return 'julia';
        if (model.coupledJuliaId) return model.coupledJuliaId;
        return (model.id === 'multibrot3') ? 'julia3' : 'julia';
    }

    populateModels() {
        const dict = translations[currentLang] || translations.pt;
        this.modelSelect.innerHTML = '';
        const categories = [
            { id: 'basin', labelKey: 'frac.cat.basin', fallback: 'Root-Finding Basins' },
            { id: 'rational', labelKey: 'frac.cat.rational', fallback: 'Rational & Nova Systems' },
            { id: 'escape', labelKey: 'frac.cat.escape', fallback: 'Escape-Time & Julia Sets' },
            { id: 'lyapunov', labelKey: 'frac.cat.lyapunov', fallback: 'Lyapunov Exponents (1D → 2D)' }
        ];
        categories.forEach(cat => {
            const groupModels = FRACTAL_MODELS.filter(m => m.category === cat.id);
            if (!groupModels.length) return;
            const grp = document.createElement('optgroup');
            grp.label = dict[cat.labelKey] || cat.fallback;
            groupModels.forEach(m => {
                const opt = document.createElement('option');
                opt.value = m.id;
                opt.textContent = dict[m.nameKey] || m.id;
                grp.appendChild(opt);
            });
            this.modelSelect.appendChild(grp);
        });
    }

    populatePresets() {
        if (!this.presetSelect) return;
        const dict = translations[currentLang] || translations.pt;
        const prevVal = this.presetSelect.value;
        const activeModelId = this.currentModel ? this.currentModel.id : FRACTAL_MODELS[0].id;
        this.presetSelect.innerHTML = '';

        const defaultOpt = document.createElement('option');
        defaultOpt.value = '';
        defaultOpt.textContent = dict['frac.presetPlaceholder'] || 'Default View (Full Domain)';
        this.presetSelect.appendChild(defaultOpt);

        const modelPresets = NOTABLE_FRACTAL_PRESETS.filter(p => p.modelId === activeModelId);
        modelPresets.forEach(p => {
            const opt = document.createElement('option');
            opt.value = p.id;
            opt.textContent = dict[p.labelKey] || p.id;
            this.presetSelect.appendChild(opt);
        });

        if (prevVal && modelPresets.some(p => p.id === prevVal)) {
            this.presetSelect.value = prevVal;
        } else {
            this.presetSelect.value = '';
        }
    }

    applyPreset(presetId) {
        if (!presetId) {
            const rect = this.canvas.getBoundingClientRect();
            this.bounds = this.fitBoundsToAspect(this.currentModel.bounds, rect.width, rect.height);
            this.orbitPoints = [];
            this.renderAll(1.0);
            return;
        }
        const preset = NOTABLE_FRACTAL_PRESETS.find(p => p.id === presetId && p.modelId === this.currentModel.id);
        if (!preset) return;

        if (preset.c) {
            this.paramC = { ...preset.c };
            this.syncCDisplay();
        }
        if (preset.maxIter && this.iterSlider) {
            this.maxIter = preset.maxIter;
            this.iterSlider.value = String(this.maxIter);
            if (this.iterVal) this.iterVal.textContent = this.maxIter;
        }
        if (preset.bounds) {
            const rect = this.canvas.getBoundingClientRect();
            this.bounds = this.fitBoundsToAspect(preset.bounds, rect.width, rect.height);
        }
        this.orbitPoints = [];
        this.renderAll(1.0);
    }


    syncCDisplay() {
        const legJulia = document.getElementById('legend-mode-julia');
        const legLyap = document.getElementById('legend-mode-lyap');
        const isLyap = Boolean(this.currentModel && this.currentModel.isLyapunov);
        if (legJulia) legJulia.style.display = isLyap ? 'none' : 'flex';
        if (legLyap) legLyap.style.display = isLyap ? 'flex' : 'none';

        if (isLyap) {
            const pairStr = `(${this.paramC.cx.toFixed(3)}, ${this.paramC.cy.toFixed(3)})`;
            this.cDisplay.textContent = pairStr;
            if (this.juliaCBadge) {
                const res = computeLyapunovSeries(this.currentModel.id, this.paramC.cx, this.paramC.cy, 60);
                this.juliaCBadge.textContent = `r = ${pairStr} | λ = ${res.lambda.toFixed(3)}`;
            }
            this.cxVal.textContent = this.paramC.cx.toFixed(3);
            this.cyVal.textContent = this.paramC.cy.toFixed(3);
            this.cxSlider.value = this.paramC.cx;
            this.cySlider.value = this.paramC.cy;
            return;
        }
        const sign = this.paramC.cy >= 0 ? '+' : '−';
        const cStr = `${this.paramC.cx.toFixed(3)} ${sign} ${Math.abs(this.paramC.cy).toFixed(3)}i`;
        this.cDisplay.textContent = cStr;
        if (this.juliaCBadge) this.juliaCBadge.textContent = `c = ${cStr}`;
        this.cxVal.textContent = this.paramC.cx.toFixed(3);
        this.cyVal.textContent = this.paramC.cy.toFixed(3);
        this.cxSlider.value = this.paramC.cx;
        this.cySlider.value = this.paramC.cy;
    }

    updateModelTexts() {
        const dict = translations[currentLang] || translations.pt;
        this.plotTitle.textContent = dict[this.currentModel.nameKey] || this.currentModel.id;
        this.formulaBox.textContent = this.currentModel.formulaText;
        this.descBox.textContent = dict[this.currentModel.descKey] || '';
        const coupledTitleEl = document.querySelector('#julia-companion-box [data-i18n="frac.juliaTitle"]');
        if (coupledTitleEl) {
            if (this.currentModel && this.currentModel.isLyapunov) {
                coupledTitleEl.textContent = dict['frac.lyapSeriesTitle'] || '1D Logistic Orbit xₙ (rA, rB)';
            } else {
                const dynId = this.getCoupledDynamicId(this.currentModel);
                const dynModel = FRACTAL_MODELS.find(m => m.id === dynId);
                if (dynModel && dict[dynModel.nameKey]) {
                    coupledTitleEl.textContent = dict[dynModel.nameKey];
                } else if (dict['frac.juliaTitle']) {
                    coupledTitleEl.textContent = dict['frac.juliaTitle'];
                }
            }
        }
    }

    fitBoundsToAspect(bounds, width, height) {
        const targetRatio = Math.max(1, width) / Math.max(1, height);
        const cx = 0.5 * (bounds.xMin + bounds.xMax);
        const cy = 0.5 * (bounds.yMin + bounds.yMax);
        let rx = bounds.xMax - bounds.xMin;
        let ry = bounds.yMax - bounds.yMin;
        if (rx / ry < targetRatio) {
            rx = ry * targetRatio;
        } else {
            ry = rx / targetRatio;
        }
        return {
            xMin: cx - 0.5 * rx,
            xMax: cx + 0.5 * rx,
            yMin: cy - 0.5 * ry,
            yMax: cy + 0.5 * ry
        };
    }

    loadModel(modelId) {
        const found = FRACTAL_MODELS.find(m => m.id === modelId) || FRACTAL_MODELS[0];
        this.currentModel = found;
        if (this.cxSlider && this.cySlider) {
            if (found.isLyapunov) {
                this.cxSlider.min = '0.5'; this.cxSlider.max = '4.0'; this.cxSlider.step = '0.005';
                this.cySlider.min = '0.5'; this.cySlider.max = '4.0'; this.cySlider.step = '0.005';
            } else {
                this.cxSlider.min = '-2.2'; this.cxSlider.max = '2.2'; this.cxSlider.step = '0.005';
                this.cySlider.min = '-2.2'; this.cySlider.max = '2.2'; this.cySlider.step = '0.005';
            }
        }
        this.paramC = { ...found.defaultC };
        this.syncCDisplay();

        const isParamSpace = this.isParameterSpaceModel(found);
        this.juliaBox.style.display = isParamSpace ? 'flex' : 'none';
        if (this.stage) {
            this.stage.style.gridTemplateColumns = isParamSpace ? '1fr 1fr' : '1fr';
        }

        const rect = this.canvas.getBoundingClientRect();
        this.bounds = this.fitBoundsToAspect(found.bounds, rect.width || 800, rect.height || 600);
     if (this.juliaCanvas) {
         const jRect = this.juliaCanvas.getBoundingClientRect();
         this.juliaBounds = this.fitBoundsToAspect({ xMin: -1.75, xMax: 1.75, yMin: -1.35, yMax: 1.35 }, jRect.width || 600, jRect.height || 500);
     }

        this.orbitPoints = traceComplexOrbit(
            found.id,
            found.defaultZ0.x,
            found.defaultZ0.y,
            this.paramC.cx,
            this.paramC.cy,
            60
        );
        this.updateModelTexts();
        this.renderProgressive();
    }

    toWorld(px, py, width, height) {
        const { xMin, xMax, yMin, yMax } = this.bounds;
        return {
            x: xMin + (px / width) * (xMax - xMin),
            y: yMax - (py / height) * (yMax - yMin)
        };
    }

    toScreen(wx, wy, width, height) {
        const { xMin, xMax, yMin, yMax } = this.bounds;
        return {
            x: ((wx - xMin) / (xMax - xMin)) * width,
            y: ((yMax - wy) / (yMax - yMin)) * height
        };
    }

    setupCanvasInteractions() {
        let isPanning = false;
        let isBoxZoom = false;
        let downX = 0, downY = 0;
        let currX = 0, currY = 0;

        this.canvas.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            const px = e.clientX - rect.left;
            const py = e.clientY - rect.top;
            const w = this.toWorld(px, py, rect.width, rect.height);
            if (this.currentModel && this.currentModel.isLyapunov) {
                this.cursorCoords.textContent = `(rA, rB) = (${w.x.toFixed(4)}, ${w.y.toFixed(4)})`;
            } else {
                const sign = w.y >= 0 ? '+' : '−';
                this.cursorCoords.textContent = `z = ${w.x.toFixed(4)} ${sign} ${Math.abs(w.y).toFixed(4)}i`;
            }

            if (isBoxZoom) {
                currX = px;
                currY = py;
                this.redrawFromBuffer();
                this.ctx.save();
                this.ctx.strokeStyle = '#38bdf8';
                this.ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
                this.ctx.lineWidth = 1.5;
                this.ctx.setLineDash([4, 3]);
                this.ctx.fillRect(downX, downY, currX - downX, currY - downY);
                this.ctx.strokeRect(downX, downY, currX - downX, currY - downY);
                this.ctx.restore();
            } else if (isPanning) {
                const dx = ((px - currX) / rect.width) * (this.bounds.xMax - this.bounds.xMin);
                const dy = ((py - currY) / rect.height) * (this.bounds.yMax - this.bounds.yMin);
                this.bounds.xMin -= dx;
                this.bounds.xMax -= dx;
                this.bounds.yMin += dy;
                this.bounds.yMax += dy;
                currX = px;
                currY = py;
                this.scheduleDragRender(true);
            }
        });

        this.canvas.addEventListener('mousedown', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            downX = currX = e.clientX - rect.left;
            downY = currY = e.clientY - rect.top;
            if (e.shiftKey || e.button === 2) {
                isBoxZoom = true;
            } else {
                isPanning = true;
                this.isInteracting = true;
            }
        });

        window.addEventListener('mouseup', (e) => {
            if (!isPanning && !isBoxZoom) return;
            const rect = this.canvas.getBoundingClientRect();
            const upX = e.clientX - rect.left;
            const upY = e.clientY - rect.top;

            if (isBoxZoom && Math.hypot(upX - downX, upY - downY) > 10) {
                const p1 = this.toWorld(Math.min(downX, upX), Math.max(downY, upY), rect.width, rect.height);
                const p2 = this.toWorld(Math.max(downX, upX), Math.min(downY, upY), rect.width, rect.height);
                this.bounds = this.fitBoundsToAspect({ xMin: p1.x, xMax: p2.x, yMin: p1.y, yMax: p2.y }, rect.width, rect.height);
                this.renderAll(1.0);
            } else if (Math.hypot(upX - downX, upY - downY) <= 4) {
                const w = this.toWorld(upX, upY, rect.width, rect.height);
                const isParamSpace = this.isParameterSpaceModel(this.currentModel);
                if (isParamSpace) {
                    this.paramC = { cx: w.x, cy: w.y };
                    this.syncCDisplay();
                    this.renderJuliaPreview(1.0);
                }
                this.orbitPoints = traceComplexOrbit(this.currentModel.id, w.x, w.y, this.paramC.cx, this.paramC.cy, 60);
                this.redrawFromBuffer();
            }

            const wasPanning = isPanning;
            isPanning = false;
            isBoxZoom = false;
            if (this.isInteracting) {
                this.isInteracting = false;
                if (wasPanning && Math.hypot(upX - downX, upY - downY) > 4) {
                    clearTimeout(this.refineTimer);
                    this.renderAll(1.0, true);
                }
            }
        });

        this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

        this.canvas.addEventListener('wheel', (e) => {
            e.preventDefault();
            const rect = this.canvas.getBoundingClientRect();
            const px = e.clientX - rect.left;
            const py = e.clientY - rect.top;
            const center = this.toWorld(px, py, rect.width, rect.height);
            const factor = e.deltaY > 0 ? 1.25 : 0.80;

            const rx = (this.bounds.xMax - this.bounds.xMin) * factor;
            const ry = (this.bounds.yMax - this.bounds.yMin) * factor;
            const ratioX = (center.x - this.bounds.xMin) / (this.bounds.xMax - this.bounds.xMin);
            const ratioY = (center.y - this.bounds.yMin) / (this.bounds.yMax - this.bounds.yMin);

            this.bounds = {
                xMin: center.x - rx * ratioX,
                xMax: center.x + rx * (1 - ratioX),
                yMin: center.y - ry * ratioY,
                yMax: center.y + ry * (1 - ratioY)
            };
            this.scheduleDragRender(true);
        }, { passive: false });

     // Suporte a Touch (Pan com 1 dedo, Tap para órbita/c e Pinch-to-Zoom com 2 dedos) no canvas principal
     this.canvas.style.touchAction = 'none';
     let touchPanning = false;
     let touchMoved = false;
     let touchStartX = 0, touchStartY = 0;
     let touchLastX = 0, touchLastY = 0;
     let lastPinchDist = null;
     let lastPinchMidX = 0, lastPinchMidY = 0;

     this.canvas.addEventListener('touchstart', (e) => {
         e.preventDefault();
         if (e.touches.length === 1) {
             touchPanning = true;
             touchMoved = false;
             lastPinchDist = null;
             touchStartX = touchLastX = e.touches[0].clientX;
             touchStartY = touchLastY = e.touches[0].clientY;
         } else if (e.touches.length === 2) {
             touchPanning = false;
             touchMoved = true;
             lastPinchDist = Math.hypot(
                 e.touches[1].clientX - e.touches[0].clientX,
                 e.touches[1].clientY - e.touches[0].clientY
             );
             lastPinchMidX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
             lastPinchMidY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
         }
     }, { passive: false });

     this.canvas.addEventListener('touchmove', (e) => {
         e.preventDefault();
         const rect = this.canvas.getBoundingClientRect();
         if (rect.width <= 0 || rect.height <= 0) return;

         if (e.touches.length === 1 && touchPanning) {
             const cx = e.touches[0].clientX;
             const cy = e.touches[0].clientY;
             if (Math.hypot(cx - touchStartX, cy - touchStartY) > 6) {
                 touchMoved = true;
             }
             const dx = ((cx - touchLastX) / rect.width) * (this.bounds.xMax - this.bounds.xMin);
             const dy = ((cy - touchLastY) / rect.height) * (this.bounds.yMax - this.bounds.yMin);
             this.bounds.xMin -= dx;
             this.bounds.xMax -= dx;
             this.bounds.yMin += dy;
             this.bounds.yMax += dy;
             touchLastX = cx;
             touchLastY = cy;
             this.isInteracting = true;
             this.scheduleDragRender(true);
         } else if (e.touches.length === 2) {
             touchMoved = true;
             const dist = Math.hypot(
                 e.touches[1].clientX - e.touches[0].clientX,
                 e.touches[1].clientY - e.touches[0].clientY
             );
             const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
             const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;

             const panDx = ((midX - lastPinchMidX) / rect.width) * (this.bounds.xMax - this.bounds.xMin);
             const panDy = ((midY - lastPinchMidY) / rect.height) * (this.bounds.yMax - this.bounds.yMin);
             this.bounds.xMin -= panDx;
             this.bounds.xMax -= panDx;
             this.bounds.yMin += panDy;
             this.bounds.yMax += panDy;

             if (lastPinchDist && lastPinchDist > 0 && dist > 0) {
                 const factor = lastPinchDist / dist;
                 const center = this.toWorld(midX - rect.left, midY - rect.top, rect.width, rect.height);
                 const rx = (this.bounds.xMax - this.bounds.xMin) * factor;
                 const ry = (this.bounds.yMax - this.bounds.yMin) * factor;
                 const ratioX = (center.x - this.bounds.xMin) / (this.bounds.xMax - this.bounds.xMin);
                 const ratioY = (center.y - this.bounds.yMin) / (this.bounds.yMax - this.bounds.yMin);
                 this.bounds = {
                     xMin: center.x - rx * ratioX,
                     xMax: center.x + rx * (1 - ratioX),
                     yMin: center.y - ry * ratioY,
                     yMax: center.y + ry * (1 - ratioY)
                 };
             }

             lastPinchDist = dist;
             lastPinchMidX = midX;
             lastPinchMidY = midY;
             this.isInteracting = true;
             this.scheduleDragRender(true);
         }
     }, { passive: false });

     this.canvas.addEventListener('touchend', (e) => {
         if (e.touches.length === 1) {
             touchPanning = true;
             lastPinchDist = null;
             touchLastX = e.touches[0].clientX;
             touchLastY = e.touches[0].clientY;
         } else if (e.touches.length === 0) {
             if (!touchMoved) {
                 const rect = this.canvas.getBoundingClientRect();
                 const w = this.toWorld(touchStartX - rect.left, touchStartY - rect.top, rect.width, rect.height);
                 const sign = w.y >= 0 ? '+' : '−';
                 this.cursorCoords.textContent = `z = ${w.x.toFixed(4)} ${sign} ${Math.abs(w.y).toFixed(4)}i`;
                 const isParamSpace = this.isParameterSpaceModel(this.currentModel);
                 if (isParamSpace) {
                     this.paramC = { cx: w.x, cy: w.y };
                     this.syncCDisplay();
                     this.renderJuliaPreview(1.0);
                 }
                 this.orbitPoints = traceComplexOrbit(this.currentModel.id, w.x, w.y, this.paramC.cx, this.paramC.cy, 60);
                 this.redrawFromBuffer();
             }
             if (this.isInteracting) {
                 this.isInteracting = false;
                 clearTimeout(this.refineTimer);
                 this.renderAll(1.0, true);
             }
             touchPanning = false;
             lastPinchDist = null;
         }
     });

     this.canvas.addEventListener('touchcancel', () => {
         touchPanning = false;
         lastPinchDist = null;
     });

     // Interações independentes (Zoom, Box-Zoom e Pan) no Conjunto de Julia Acoplado K(c)
     if (this.juliaCanvas) {
         let jPanning = false;
         let jBoxZoom = false;
         let jDownX = 0, jDownY = 0;
         let jCurrX = 0, jCurrY = 0;
         let jRefineTimer = null;

         const toJuliaWorld = (px, py, width, height) => {
             const { xMin, xMax, yMin, yMax } = this.juliaBounds;
             return {
                 x: xMin + (px / Math.max(1, width)) * (xMax - xMin),
                 y: yMax - (py / Math.max(1, height)) * (yMax - yMin)
             };
         };

         const renderJuliaProgressive = () => {
             this.renderJuliaPreview(0.45);
             clearTimeout(jRefineTimer);
             jRefineTimer = setTimeout(() => this.renderJuliaPreview(1.0), 110);
         };

         this.juliaCanvas.addEventListener('mousemove', (e) => {
             const rect = this.juliaCanvas.getBoundingClientRect();
             const px = e.clientX - rect.left;
             const py = e.clientY - rect.top;
             const w = toJuliaWorld(px, py, rect.width, rect.height);
             const sign = w.y >= 0 ? '+' : '−';
             this.cursorCoords.textContent = `z = ${w.x.toFixed(4)} ${sign} ${Math.abs(w.y).toFixed(4)}i`;

             if (jBoxZoom) {
                 jCurrX = px;
                 jCurrY = py;
                 const jctx = this.juliaCanvas.getContext('2d');
                 jctx.imageSmoothingEnabled = false;
                 jctx.drawImage(this.juliaOffscreen, 0, 0, this.juliaCanvas.width, this.juliaCanvas.height);
                 jctx.save();
                 jctx.strokeStyle = '#38bdf8';
                 jctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
                 jctx.lineWidth = 1.5;
                 jctx.setLineDash([4, 3]);
                 jctx.fillRect(jDownX, jDownY, jCurrX - jDownX, jCurrY - jDownY);
                 jctx.strokeRect(jDownX, jDownY, jCurrX - jDownX, jCurrY - jDownY);
                 jctx.restore();
             } else if (jPanning) {
                 const dx = ((px - jCurrX) / Math.max(1, rect.width)) * (this.juliaBounds.xMax - this.juliaBounds.xMin);
                 const dy = ((py - jCurrY) / Math.max(1, rect.height)) * (this.juliaBounds.yMax - this.juliaBounds.yMin);
                 this.juliaBounds.xMin -= dx;
                 this.juliaBounds.xMax -= dx;
                 this.juliaBounds.yMin += dy;
                 this.juliaBounds.yMax += dy;
                 jCurrX = px;
                 jCurrY = py;
                 renderJuliaProgressive();
             }
         });

         this.juliaCanvas.addEventListener('mousedown', (e) => {
             const rect = this.juliaCanvas.getBoundingClientRect();
             jDownX = jCurrX = e.clientX - rect.left;
             jDownY = jCurrY = e.clientY - rect.top;
             if (e.shiftKey || e.button === 2) {
                 jBoxZoom = true;
             } else {
                 jPanning = true;
             }
         });

         window.addEventListener('mouseup', (e) => {
             if (!jPanning && !jBoxZoom) return;
             const rect = this.juliaCanvas.getBoundingClientRect();
             const upX = e.clientX - rect.left;
             const upY = e.clientY - rect.top;

             if (jBoxZoom && Math.hypot(upX - jDownX, upY - jDownY) > 10) {
                 const p1 = toJuliaWorld(Math.min(jDownX, upX), Math.max(jDownY, upY), rect.width, rect.height);
                 const p2 = toJuliaWorld(Math.max(jDownX, upX), Math.min(jDownY, upY), rect.width, rect.height);
                 this.juliaBounds = this.fitBoundsToAspect({ xMin: p1.x, xMax: p2.x, yMin: p1.y, yMax: p2.y }, rect.width, rect.height);
                 this.renderJuliaPreview(1.0);
             }
             jPanning = false;
             jBoxZoom = false;
         });

         this.juliaCanvas.addEventListener('contextmenu', (e) => e.preventDefault());

         this.juliaCanvas.addEventListener('wheel', (e) => {
             e.preventDefault();
             const rect = this.juliaCanvas.getBoundingClientRect();
             const px = e.clientX - rect.left;
             const py = e.clientY - rect.top;
             const center = toJuliaWorld(px, py, rect.width, rect.height);
             const factor = e.deltaY > 0 ? 1.25 : 0.80;

             const rx = (this.juliaBounds.xMax - this.juliaBounds.xMin) * factor;
             const ry = (this.juliaBounds.yMax - this.juliaBounds.yMin) * factor;
             const ratioX = (center.x - this.juliaBounds.xMin) / (this.juliaBounds.xMax - this.juliaBounds.xMin);
             const ratioY = (center.y - this.juliaBounds.yMin) / (this.juliaBounds.yMax - this.juliaBounds.yMin);

             this.juliaBounds = {
                 xMin: center.x - rx * ratioX,
                 xMax: center.x + rx * (1 - ratioX),
                 yMin: center.y - ry * ratioY,
                 yMax: center.y + ry * (1 - ratioY)
             };
             renderJuliaProgressive();
         }, { passive: false });

         // Suporte a Touch (Pan com 1 dedo e Pinch-to-Zoom com 2 dedos) no Julia Acoplado
         this.juliaCanvas.style.touchAction = 'none';
         let jTouchPan = false;
         let jLastX = 0, jLastY = 0;
         let jLastDist = null;
         let jLastMidX = 0, jLastMidY = 0;

         this.juliaCanvas.addEventListener('touchstart', (e) => {
             e.preventDefault();
             if (e.touches.length === 1) {
                 jTouchPan = true;
                 jLastDist = null;
                 jLastX = e.touches[0].clientX;
                 jLastY = e.touches[0].clientY;
             } else if (e.touches.length === 2) {
                 jTouchPan = false;
                 jLastDist = Math.hypot(
                     e.touches[1].clientX - e.touches[0].clientX,
                     e.touches[1].clientY - e.touches[0].clientY
                 );
                 jLastMidX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
                 jLastMidY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
             }
         }, { passive: false });

         this.juliaCanvas.addEventListener('touchmove', (e) => {
             e.preventDefault();
             const rect = this.juliaCanvas.getBoundingClientRect();
             if (rect.width <= 0 || rect.height <= 0) return;

             if (e.touches.length === 1 && jTouchPan) {
                 const cx = e.touches[0].clientX;
                 const cy = e.touches[0].clientY;
                 const dx = ((cx - jLastX) / rect.width) * (this.juliaBounds.xMax - this.juliaBounds.xMin);
                 const dy = ((cy - jLastY) / rect.height) * (this.juliaBounds.yMax - this.juliaBounds.yMin);
                 this.juliaBounds.xMin -= dx;
                 this.juliaBounds.xMax -= dx;
                 this.juliaBounds.yMin += dy;
                 this.juliaBounds.yMax += dy;
                 jLastX = cx;
                 jLastY = cy;
                 renderJuliaProgressive();
             } else if (e.touches.length === 2) {
                 const dist = Math.hypot(
                     e.touches[1].clientX - e.touches[0].clientX,
                     e.touches[1].clientY - e.touches[0].clientY
                 );
                 const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
                 const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;

                 const panDx = ((midX - jLastMidX) / rect.width) * (this.juliaBounds.xMax - this.juliaBounds.xMin);
                 const panDy = ((midY - jLastMidY) / rect.height) * (this.juliaBounds.yMax - this.juliaBounds.yMin);
                 this.juliaBounds.xMin -= panDx;
                 this.juliaBounds.xMax -= panDx;
                 this.juliaBounds.yMin += panDy;
                 this.juliaBounds.yMax += panDy;

                 if (jLastDist && jLastDist > 0 && dist > 0) {
                     const factor = jLastDist / dist;
                     const center = toJuliaWorld(midX - rect.left, midY - rect.top, rect.width, rect.height);
                     const rx = (this.juliaBounds.xMax - this.juliaBounds.xMin) * factor;
                     const ry = (this.juliaBounds.yMax - this.juliaBounds.yMin) * factor;
                     const ratioX = (center.x - this.juliaBounds.xMin) / (this.juliaBounds.xMax - this.juliaBounds.xMin);
                     const ratioY = (center.y - this.juliaBounds.yMin) / (this.juliaBounds.yMax - this.juliaBounds.yMin);
                     this.juliaBounds = {
                         xMin: center.x - rx * ratioX,
                         xMax: center.x + rx * (1 - ratioX),
                         yMin: center.y - ry * ratioY,
                         yMax: center.y + ry * (1 - ratioY)
                     };
                 }

                 jLastDist = dist;
                 jLastMidX = midX;
                 jLastMidY = midY;
                 renderJuliaProgressive();
             }
         }, { passive: false });

         this.juliaCanvas.addEventListener('touchend', (e) => {
             if (e.touches.length === 1) {
                 jTouchPan = true;
                 jLastDist = null;
                 jLastX = e.touches[0].clientX;
                 jLastY = e.touches[0].clientY;
             } else if (e.touches.length === 0) {
                 jTouchPan = false;
                 jLastDist = null;
             }
         });

         this.juliaCanvas.addEventListener('touchcancel', () => {
             jTouchPan = false;
             jLastDist = null;
         });
     }
 }

    renderJuliaPreview(scale = 1.0) {
        if (!this.juliaCanvas || this.juliaBox.style.display === 'none') return;
        if (this.currentModel && this.currentModel.isLyapunov) {
            const jRect = this.juliaCanvas.getBoundingClientRect();
            const fullW = Math.max(260, Math.floor(jRect.width));
            const fullH = Math.max(200, Math.floor(jRect.height));
            this.juliaCanvas.width = fullW;
            this.juliaCanvas.height = fullH;
            this.juliaOffscreen.width = fullW;
            this.juliaOffscreen.height = fullH;
            const ctx = this.juliaOffscreenCtx;
            ctx.fillStyle = '#0b1120';
            ctx.fillRect(0, 0, fullW, fullH);

            const res = computeLyapunovSeries(this.currentModel.id, this.paramC.cx, this.paramC.cy, 64);
            const padL = 36, padR = 16, padT = 22, padB = 28;
            const plotW = Math.max(40, fullW - padL - padR);
            const plotH = Math.max(40, fullH - padT - padB);

            ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
            ctx.lineWidth = 1;
            [0, 0.25, 0.5, 0.75, 1.0].forEach(yv => {
                const py = padT + (1 - yv) * plotH;
                ctx.beginPath();
                ctx.moveTo(padL, py);
                ctx.lineTo(padL + plotW, py);
                ctx.stroke();
                ctx.fillStyle = '#94a3b8';
                ctx.font = '11px Inter, sans-serif';
                ctx.fillText(yv.toFixed(2), 4, py + 3);
            });

            const isChaos = res.lambda > 0;
            ctx.strokeStyle = isChaos ? '#f43f5e' : '#f59e0b';
            ctx.lineWidth = 1.75;
            ctx.beginPath();
            res.series.forEach((xv, idx) => {
                const px = padL + (idx / Math.max(1, res.series.length - 1)) * plotW;
                const py = padT + (1 - Math.max(0, Math.min(1, xv))) * plotH;
                if (idx === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            });
            ctx.stroke();

            res.series.forEach((xv, idx) => {
                const px = padL + (idx / Math.max(1, res.series.length - 1)) * plotW;
                const py = padT + (1 - Math.max(0, Math.min(1, xv))) * plotH;
                ctx.fillStyle = (res.seq[idx % res.seq.length] === 'B') ? '#38bdf8' : '#facc15';
                ctx.beginPath();
                ctx.arc(px, py, 2.6, 0, 2 * Math.PI);
                ctx.fill();
            });

            ctx.fillStyle = '#cbd5e1';
            ctx.font = '12px Inter, sans-serif';
            ctx.fillText(`n = 0 .. ${res.series.length - 1}   |   ${isChaos ? 'Chaos (λ > 0)' : 'Order (λ < 0)'}`, padL, fullH - 8);

            const jctx = this.juliaCanvas.getContext('2d');
            jctx.drawImage(this.juliaOffscreen, 0, 0, fullW, fullH);
            this.syncCDisplay();
            return;
        }
        const jRect = this.juliaCanvas.getBoundingClientRect();
        const fullW = Math.max(260, Math.floor(jRect.width));
        const fullH = Math.max(200, Math.floor(jRect.height));
        if (this.juliaCanvas.width !== fullW || this.juliaCanvas.height !== fullH) {
            this.juliaCanvas.width = fullW;
            this.juliaCanvas.height = fullH;
        }
        const rw = Math.max(120, Math.floor(fullW * scale));
        const rh = Math.max(90, Math.floor(fullH * scale));
        this.juliaOffscreen.width = rw;
        this.juliaOffscreen.height = rh;
        const jBounds = this.fitBoundsToAspect(this.juliaBounds, fullW, fullH);
        const coupledJuliaId = this.getCoupledDynamicId(this.currentModel);
        this.renderParallelToCanvas(
            'julia',
            this.juliaCanvas,
            this.juliaOffscreen,
            this.juliaOffscreenCtx,
            fullW,
            fullH,
            rw,
            rh,
            scale,
            {
                modelId: coupledJuliaId,
                bounds: jBounds,
                paramC: this.paramC,
                maxIter: Math.min(110, this.maxIter),
                paletteId: this.paletteId
            },
            null
        );
    }

    drawOrbitOverlay(width, height) {
        if (!this.orbitPoints || this.orbitPoints.length === 0) return;
        if (this.orbitPoints.length === 1) {
            const s = this.toScreen(this.orbitPoints[0].x, this.orbitPoints[0].y, width, height);
            const ctx = this.ctx;
            ctx.save();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(s.x, s.y, 6, 0, 2 * Math.PI);
            ctx.moveTo(s.x - 10, s.y); ctx.lineTo(s.x + 10, s.y);
            ctx.moveTo(s.x, s.y - 10); ctx.lineTo(s.x, s.y + 10);
            ctx.stroke();
            ctx.restore();
            return;
        }
        const ctx = this.ctx;
        ctx.save();

        ctx.beginPath();
        this.orbitPoints.forEach((pt, idx) => {
            const s = this.toScreen(pt.x, pt.y, width, height);
            if (idx === 0) ctx.moveTo(s.x, s.y);
            else ctx.lineTo(s.x, s.y);
        });
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        this.orbitPoints.forEach((pt, idx) => {
            const s = this.toScreen(pt.x, pt.y, width, height);
            ctx.beginPath();
            ctx.arc(s.x, s.y, idx === 0 ? 4.5 : (idx === this.orbitPoints.length - 1 ? 4 : 2.2), 0, 2 * Math.PI);
            ctx.fillStyle = idx === 0 ? '#facc15' : (idx === this.orbitPoints.length - 1 ? '#10b981' : '#ffffff');
            ctx.fill();
        });

        ctx.restore();
    }

    redrawFromBuffer() {
        const width = this.canvas.width;
        const height = this.canvas.height;
        if (width > 0 && height > 0 && this.offscreenCanvas.width > 0) {
            this.ctx.drawImage(this.offscreenCanvas, 0, 0, width, height);
            this.drawOrbitOverlay(width, height);
        }
    }

    initWorkerPool() {
        try {
            if (typeof Worker === 'undefined' || window.location.protocol === 'file:') {
                this.useWorkers = false;
                return;
            }
            const cores = navigator.hardwareConcurrency || 4;
            const poolSize = Math.min(12, Math.max(2, cores));
            for (let i = 0; i < poolSize; i++) {
                const w = new Worker('./js/fractal-worker.js?v=2.3.3', { type: 'module' });
                w.onerror = () => {
                    this.useWorkers = false;
                };
                this.workerPool.push(w);
            }
            this.useWorkers = this.workerPool.length > 0;
        } catch (_) {
            this.useWorkers = false;
        }
    }

    renderParallelToCanvas(channel, targetCanvas, targetOffscreen, targetOffscreenCtx, fullW, fullH, rw, rh, scale, params, onComplete) {
        const isMain = (channel === 'main');
        const inFlight = isMain ? this.mainInFlight : this.juliaInFlight;

        if (this.useWorkers && inFlight) {
            const pending = { channel, targetCanvas, targetOffscreen, targetOffscreenCtx, fullW, fullH, rw, rh, scale, params, onComplete };
            if (isMain) this.mainPendingArgs = pending;
            else this.juliaPendingArgs = pending;
            return;
        }

        const jobId = isMain ? ++this.mainJobId : ++this.juliaJobId;
        const pool = this.workerPool;
        const numWorkers = Math.min(pool.length, Math.max(1, rh));

        if (!this.useWorkers || numWorkers <= 1 || (rw * rh) < 12000) {
            renderFractalToImageData(
                targetOffscreenCtx,
                rw,
                rh,
                params.modelId,
                params.bounds,
                params.paramC,
                params.maxIter,
                params.paletteId
            );
            const tCtx = targetCanvas.getContext('2d');
            tCtx.imageSmoothingEnabled = scale < 1.0;
            tCtx.drawImage(targetOffscreen, 0, 0, fullW, fullH);
            if (onComplete) onComplete();
            return;
        }

        if (isMain) {
            this.mainInFlight = true;
            this.mainPendingArgs = null;
        } else {
            this.juliaInFlight = true;
            this.juliaPendingArgs = null;
        }

        const imgData = targetOffscreenCtx.createImageData(rw, rh);
        const dest32 = new Uint32Array(imgData.data.buffer);
        const rowsPerWorker = Math.ceil(rh / numWorkers);
        let activeTasks = 0;
        let finishedTasks = 0;

        const finishBatch = () => {
            if (isMain) this.mainInFlight = false;
            else this.juliaInFlight = false;

            const next = isMain ? this.mainPendingArgs : this.juliaPendingArgs;
            if (next) {
                if (isMain) this.mainPendingArgs = null;
                else this.juliaPendingArgs = null;
                this.renderParallelToCanvas(
                    next.channel, next.targetCanvas, next.targetOffscreen, next.targetOffscreenCtx,
                    next.fullW, next.fullH, next.rw, next.rh, next.scale, next.params, next.onComplete
                );
            }
        };

        for (let i = 0; i < numWorkers; i++) {
            const pyStart = i * rowsPerWorker;
            if (pyStart >= rh) break;
            const pyEnd = Math.min(rh, pyStart + rowsPerWorker);
            const worker = pool[i];
            activeTasks++;

            const handler = (ev) => {
                const msg = ev.data;
                if (msg.jobId !== jobId || msg.channel !== channel) return;
                worker.removeEventListener('message', handler);

                if (msg.error) {
                    this.useWorkers = false;
                    finishBatch();
                    renderFractalToImageData(
                        targetOffscreenCtx,
                        rw,
                        rh,
                        params.modelId,
                        params.bounds,
                        params.paramC,
                        params.maxIter,
                        params.paletteId
                    );
                    const tCtx = targetCanvas.getContext('2d');
                    tCtx.imageSmoothingEnabled = scale < 1.0;
                    tCtx.drawImage(targetOffscreen, 0, 0, fullW, fullH);
                    if (onComplete) onComplete();
                    return;
                }

                const slice32 = new Uint32Array(msg.buffer);
                dest32.set(slice32, msg.pyStart * rw);
                finishedTasks++;

                if (finishedTasks === activeTasks) {
                    targetOffscreenCtx.putImageData(imgData, 0, 0);
                    const tCtx = targetCanvas.getContext('2d');
                    tCtx.imageSmoothingEnabled = scale < 1.0;
                    tCtx.drawImage(targetOffscreen, 0, 0, fullW, fullH);
                    if (onComplete) onComplete();
                    finishBatch();
                }
            };

            worker.addEventListener('message', handler);
            worker.postMessage({
                jobId,
                channel,
                slot: i,
                params: {
                    ...params,
                    width: rw,
                    height: rh,
                    pyStart,
                    pyEnd
                }
            });
        }
    }

    scheduleDragRender(skipAuxiliary = true) {
        if (this.dragRafPending) return;
        this.dragRafPending = true;
        requestAnimationFrame(() => {
            this.dragRafPending = false;
            this.renderProgressive(skipAuxiliary);
        });
    }

    renderProgressive(skipAuxiliary = false) {
        const isLyap = Boolean(this.currentModel && this.currentModel.isLyapunov);
        const draftScale = isLyap ? 0.26 : 0.34;
        this.renderAll(draftScale, skipAuxiliary);
        clearTimeout(this.refineTimer);
        if (!this.isInteracting) {
            this.refineTimer = setTimeout(() => {
                if (!this.isInteracting) {
                    this.renderAll(1.0, skipAuxiliary);
                }
            }, 85);
        }
    }

    renderAll(scale = 1.0, skipAuxiliary = false) {
        const rect = this.canvas.getBoundingClientRect();
        const fullW = Math.max(300, Math.floor(rect.width));
        const fullH = Math.max(240, Math.floor(rect.height));

        if (this.canvas.width !== fullW || this.canvas.height !== fullH) {
            this.canvas.width = fullW;
            this.canvas.height = fullH;
            this.bounds = this.fitBoundsToAspect(this.bounds, fullW, fullH);
        }

        const isLyap = Boolean(this.currentModel && this.currentModel.isLyapunov);
        const minW = isLyap ? 110 : 140;
        const minH = isLyap ? 85 : 110;
        const rw = Math.max(minW, Math.floor(fullW * scale));
        const rh = Math.max(minH, Math.floor(fullH * scale));
        const effectiveIter = scale < 1.0
            ? Math.max(48, Math.min(this.maxIter, isLyap ? 72 : Math.floor(this.maxIter * 0.65)))
            : this.maxIter;

        this.offscreenCanvas.width = rw;
        this.offscreenCanvas.height = rh;
        this.renderParallelToCanvas(
            'main',
            this.canvas,
            this.offscreenCanvas,
            this.offscreenCtx,
            fullW,
            fullH,
            rw,
            rh,
            scale,
            {
                modelId: this.currentModel.id,
                bounds: this.bounds,
                paramC: this.paramC,
                maxIter: effectiveIter,
                paletteId: this.paletteId
            },
            () => {
                this.drawOrbitOverlay(fullW, fullH);
            }
        );
        if (!skipAuxiliary) {
            this.renderJuliaPreview(scale);
        }
    }
}

window.addEventListener('DOMContentLoaded', () => {
    window.dplaneFractalsApp = new DPlaneFractalsApp();
});
