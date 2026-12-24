import { setPlotTheme, currentPlotThemeId, initUiTheme } from './theme.js';
import { exportCanvasPNG, exportCobwebSVG, exportTimeSeries1DSVG, exportDenseCanvasSVG } from './export.js?v=2.3';
// js/app.js

import { MODELS_1D } from './models.js';
import { compile1DFunction, calculateLyapunov, findFixedPoints } from './math-engine.js';
import { compileCustom1D } from './custom-parser.js';
import { Viewport, setupInteractions } from './viewports.js';
import { CobwebPlot } from './cobweb-plot.js';
import { TimeSeriesPlot } from './time-series.js';
import { BifurcationPlot } from './bifurcation.js?v=3.0';
import { setLanguage, currentLang, translations } from './i18n.js?v=2.3';

class DPlaneApp {
    constructor() {
        this.currentModel = null;
        this.currentParams = {};
        this.currentX0 = 0.5;
        this.compiledFunc = null;

        this.initDOM();
        this.initLanguage();
        this.initPlots();

        this.populateModelSelector();
        this.loadModel(MODELS_1D[0].id);
        setLanguage(this.langSelect.value);
    }

    initLanguage() {
        const supported = Object.keys(translations);
        const urlLang = new URLSearchParams(window.location.search).get('lang');
        let initial = null;

        let savedLang = null;
        try { savedLang = localStorage.getItem('dplane_lang'); } catch (e) {}

        if (urlLang && supported.includes(urlLang)) {
            initial = urlLang;
        } else if (savedLang && supported.includes(savedLang)) {
            initial = savedLang;
        } else {
            const browserPrefs = (Array.isArray(navigator.languages) && navigator.languages.length > 0)
                ? navigator.languages
                : [navigator.language || 'en'];
            for (const pref of browserPrefs) {
                const code = String(pref || '').toLowerCase().slice(0, 2);
                if (supported.includes(code)) {
                    initial = code;
                    break;
                }
            }
        }
        if (!initial) initial = 'en';

        if (this.langSelect) {
            this.langSelect.value = initial;
        }
        this.syncNavLinks(initial);
    }

    syncNavLinks(lang) {
        const links = ['home-brand-link', 'nav-1d', 'nav-2d', 'nav-fractals'];
        links.forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                const base = el.getAttribute('href').split('?')[0];
                el.setAttribute('href', `${base}?lang=${lang}`);
            }
        });
    }

    initDOM() {
        this.modelSelect = document.getElementById('model-select');
        this.slidersContainer = document.getElementById('sliders-container');
        this.lyapunovDisplay = document.getElementById('lyapunov-value');
        this.regimeDisplay = document.getElementById('regime-value');
        this.paramSliderMap = {};
        this.modelFormulaDisplay = document.getElementById('model-formula');
        this.modelDescDisplay = document.getElementById('model-desc');
        this.x0Input = document.getElementById('x0-input');
        this.x0Slider = document.getElementById('x0-slider');

        // Controles do Modelo Personalizado 1D
        this.customPanel = document.getElementById('custom-1d-panel');
        this.customExprInput = document.getElementById('custom-1d-expr');
        this.customXMinInput = document.getElementById('custom-1d-xmin');
        this.customXMaxInput = document.getElementById('custom-1d-xmax');
        this.customBifSelect = document.getElementById('custom-1d-bif-param');
        this.applyCustomBtn = document.getElementById('apply-custom-1d-btn');
        this.customErrorBox = document.getElementById('custom-1d-error');

        if (this.applyCustomBtn) {
            this.applyCustomBtn.addEventListener('click', () => this.applyCustomModel());
        }
        if (this.customExprInput) {
            this.customExprInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') this.applyCustomModel();
            });
        }
        if (this.customBifSelect) {
            this.customBifSelect.addEventListener('change', () => {
                if (!this.currentModel) return;
                const paramId = this.customBifSelect.value;
                const paramObj = this.currentModel.params.find(p => p.id === paramId);
                const ctrl = this.paramSliderMap[paramId];
                if (paramObj) {
                    const xMin = ctrl ? parseFloat(ctrl.slider.min) : paramObj.min;
                    const xMax = ctrl ? parseFloat(ctrl.slider.max) : paramObj.max;
                    this.currentModel.bifurcationConfig = {
                        paramX: paramObj.id,
                        xMin,
                        xMax,
                        yMin: this.currentModel.domain.min,
                        yMax: this.currentModel.domain.max
                    };
                    this.bifurcationViewport.xMin = xMin;
                    this.bifurcationViewport.xMax = xMax;
                    this.buildSliders(true);
                    this.updateSimulation(true);
                }
            });
        }

        this.themeSelect = document.getElementById('plot-theme-select');
        if (this.themeSelect) {
            this.themeSelect.value = currentPlotThemeId;
            this.themeSelect.addEventListener('change', (e) => setPlotTheme(e.target.value));
        }
        window.addEventListener('plotThemeChanged', () => this.updateSimulation(true));
        initUiTheme({ syncPlot: true });

        this.langSelect = document.getElementById('lang-select');
        this.langSelect.addEventListener('change', (e) => {
            const lang = e.target.value;
            setLanguage(lang);
            this.syncNavLinks(lang);
        });

        window.addEventListener('languageChanged', () => {
            this.populateModelSelector();
            if (this.currentModel) {
                this.syncCustomBifSelector(this.currentModel);
                this.buildSliders(true);
                this.updateModelInfo();
                this.updateSimulation(false);
            }
        });

        this.modelSelect.addEventListener('change', (e) => this.loadModel(e.target.value));

        const updateX0 = (val) => {
            const parsed = parseFloat(val);
            if (isNaN(parsed)) return;
            this.currentX0 = parsed;
            this.x0Input.value = this.currentX0.toFixed(3);
            this.x0Slider.value = this.currentX0;
            this.updateSimulation(false);
        };

        this.x0Slider.addEventListener('input', (e) => updateX0(e.target.value));
        this.x0Input.addEventListener('change', (e) => updateX0(e.target.value));
    }

    initPlots() {
        const cobwebCanvas = document.getElementById('cobweb-canvas');
        this.cobwebViewport = new Viewport(cobwebCanvas, 0, 1, 0, 1);
        this.cobwebPlot = new CobwebPlot(cobwebCanvas, this.cobwebViewport);
        setupInteractions(cobwebCanvas, this.cobwebViewport, () => this.updateCobwebOnly());

        this.timeSeriesPlot = new TimeSeriesPlot(document.getElementById('timeseries-canvas'));

        const bifCanvas = document.getElementById('bifurcation-canvas');
        this.bifurcationViewport = new Viewport(bifCanvas, 0, 4, 0, 1);
        this.bifurcationPlot = new BifurcationPlot(bifCanvas, this.bifurcationViewport);
        setupInteractions(bifCanvas, this.bifurcationViewport, () => this.updateBifurcationOnly());

        let downX = 0, downY = 0;
        let isBoxZooming = false;
        let boxStartPx = 0, boxStartPy = 0;

        const clampToInner = (px, py) => {
            const vp = this.bifurcationViewport;
            const cx = Math.max(vp.padding.left, Math.min(vp.width - vp.padding.right, px));
            const cy = Math.max(vp.padding.top, Math.min(vp.height - vp.padding.bottom, py));
            return { cx, cy };
        };

        bifCanvas.addEventListener('contextmenu', (e) => e.preventDefault());

        bifCanvas.addEventListener('mousedown', (e) => {
            downX = e.clientX;
            downY = e.clientY;

            // Shift + botão esquerdo OU botão direito inicia seleção de caixa de zoom local
            if (e.shiftKey || e.button === 2) {
                e.stopImmediatePropagation();
                isBoxZooming = true;
                const rect = bifCanvas.getBoundingClientRect();
                const { cx, cy } = clampToInner(e.clientX - rect.left, e.clientY - rect.top);
                boxStartPx = cx;
                boxStartPy = cy;
                bifCanvas.style.cursor = 'crosshair';
            }
        }, true);

        window.addEventListener('mousemove', (e) => {
            if (!isBoxZooming) return;
            const rect = bifCanvas.getBoundingClientRect();
            const { cx, cy } = clampToInner(e.clientX - rect.left, e.clientY - rect.top);
            this.bifurcationPlot.drawSelectionBox(boxStartPx, boxStartPy, cx, cy);
        });

        window.addEventListener('mouseup', (e) => {
            if (!isBoxZooming) return;
            isBoxZooming = false;
            bifCanvas.style.cursor = 'crosshair';

            const rect = bifCanvas.getBoundingClientRect();
            const { cx, cy } = clampToInner(e.clientX - rect.left, e.clientY - rect.top);

            if (Math.abs(cx - boxStartPx) < 8 || Math.abs(cy - boxStartPy) < 8) {
                this.bifurcationPlot.drawParamIndicator();
                return;
            }

            const vp = this.bifurcationViewport;
            const wx1 = vp.toWorldX(boxStartPx);
            const wx2 = vp.toWorldX(cx);
            const wy1 = vp.toWorldY(boxStartPy);
            const wy2 = vp.toWorldY(cy);

            vp.xMin = Math.min(wx1, wx2);
            vp.xMax = Math.max(wx1, wx2);
            vp.yMin = Math.min(wy1, wy2);
            vp.yMax = Math.max(wy1, wy2);

            this.updateBifurcationOnly();
        });

        bifCanvas.addEventListener('dblclick', () => this.resetBifurcationZoom());

        const resetBifBtn = document.getElementById('reset-bif-zoom-btn');
        if (resetBifBtn) {
            resetBifBtn.addEventListener('click', () => this.resetBifurcationZoom());
        }

        bifCanvas.addEventListener('click', (e) => {
            if (e.shiftKey || e.button === 2) return;
            if (Math.hypot(e.clientX - downX, e.clientY - downY) > 4) return;
            if (!this.currentModel || !this.currentModel.bifurcationConfig) return;

            const rect = bifCanvas.getBoundingClientRect();
            const px = e.clientX - rect.left;
            const innerLeft = this.bifurcationViewport.padding.left;
            const innerRight = this.bifurcationViewport.width - this.bifurcationViewport.padding.right;
            if (px < innerLeft || px > innerRight) return;

            const paramId = this.currentModel.bifurcationConfig.paramX;
            const ctrl = this.paramSliderMap[paramId];
            if (!ctrl) return;

            let newVal = this.bifurcationViewport.toWorldX(px);
            const minV = parseFloat(ctrl.slider.min);
            const maxV = parseFloat(ctrl.slider.max);
            newVal = Math.max(minV, Math.min(maxV, newVal));

            this.currentParams[paramId] = newVal;
            ctrl.slider.value = newVal;
            const dec = Math.abs(maxV - minV) < 0.2 ? 4 : 3;
            ctrl.label.textContent = `${ctrl.translatedLabel}: ${newVal.toFixed(dec)}`;
            this.updateSimulation(false, paramId, newVal);
        });
    }

    populateModelSelector() {
        const currentSelection = this.modelSelect.value;
        this.modelSelect.innerHTML = '';
        const dict = translations[currentLang] || translations.pt;

        MODELS_1D.forEach(model => {
            const option = document.createElement('option');
            option.value = model.id;
            option.textContent = dict[model.nameKey] || model.id;
            this.modelSelect.appendChild(option);
        });

        if (currentSelection) {
            this.modelSelect.value = currentSelection;
        }
    }

    applyCustomModel() {
        const customModel = MODELS_1D.find(m => m.id === 'custom_1d');
        if (!customModel) return;
        const dict = translations[currentLang] || translations.pt;

        const rawExpr = this.customExprInput.value.trim();
        const xMin = parseFloat(this.customXMinInput.value);
        const xMax = parseFloat(this.customXMaxInput.value);

        if (isNaN(xMin) || isNaN(xMax) || xMin >= xMax) {
            this.showCustomError(dict['custom.errDomain'] || 'Domínio inválido: x mín deve ser menor que x máx.');
            return;
        }

        try {
            const compiled = compileCustom1D(rawExpr);
            this.hideCustomError();

            // Preserva parâmetros já configurados quando possível
            const prevMap = {};
            (customModel.params || []).forEach(p => { prevMap[p.id] = p; });

            customModel.rawFormula = rawExpr;
            customModel.formula = compiled.jsExpr;
            customModel.domain = { min: xMin, max: xMax };
            customModel.params = compiled.params.map(pid => {
                if (prevMap[pid]) return prevMap[pid];
                return { id: pid, label: pid, min: 0.0, max: 4.0, step: 0.01, default: 1.0 };
            });

            if (customModel.params.length > 0) {
                const firstP = customModel.params[0];
                customModel.bifurcationConfig = {
                    paramX: firstP.id,
                    xMin: firstP.min,
                    xMax: firstP.max,
                    yMin: xMin,
                    yMax: xMax
                };
            } else {
                customModel.bifurcationConfig = null;
            }

            if (this.currentX0 < xMin || this.currentX0 > xMax) {
                customModel.defaultX0 = xMin + 0.25 * (xMax - xMin);
            } else {
                customModel.defaultX0 = this.currentX0;
            }

            this.loadModel('custom_1d');
        } catch (err) {
            this.showCustomError(`${dict['custom.errSyntax'] || 'Erro na equação'}: ${err.message}`);
        }
    }

    showCustomError(msg) {
        if (!this.customErrorBox) return;
        this.customErrorBox.textContent = msg;
        this.customErrorBox.style.display = 'block';
    }

    hideCustomError() {
        if (!this.customErrorBox) return;
        this.customErrorBox.style.display = 'none';
    }

    syncCustomBifSelector(model) {
        if (!this.customBifSelect) return;
        const bifRow = document.getElementById('custom-1d-bif-row');
        const dict = translations[currentLang] || translations.pt;
        this.customBifSelect.innerHTML = '';
        if (!model.params || model.params.length <= 1) {
            if (bifRow) bifRow.style.display = 'none';
            return;
        }
        if (bifRow) bifRow.style.display = 'block';
        model.params.forEach(p => {
            const opt = document.createElement('option');
            opt.value = p.id;
            const label = (p.labelKey && dict[p.labelKey]) ? dict[p.labelKey] : (p.label || p.id);
            opt.textContent = label;
            this.customBifSelect.appendChild(opt);
        });
        if (model.bifurcationConfig) {
            this.customBifSelect.value = model.bifurcationConfig.paramX;
        }
    }

    loadModel(modelId) {
        this.currentModel = MODELS_1D.find(m => m.id === modelId);
        if (!this.currentModel) return;

        if (this.customPanel) {
            this.customPanel.style.display = this.currentModel.isCustom ? 'block' : 'none';
        }
        if (this.currentModel.isCustom) {
            this.customExprInput.value = this.currentModel.rawFormula || 'r * sin(pi * x)';
            this.customXMinInput.value = this.currentModel.domain.min;
            this.customXMaxInput.value = this.currentModel.domain.max;
        }
        this.syncCustomBifSelector(this.currentModel);

        this.compiledFunc = compile1DFunction(this.currentModel.formula);
        this.currentX0 = this.currentModel.defaultX0;

        this.x0Slider.min = this.currentModel.domain.min;
        this.x0Slider.max = this.currentModel.domain.max;
        this.x0Slider.step = (this.currentModel.domain.max - this.currentModel.domain.min) / 1000;
        this.x0Slider.value = this.currentX0;
        this.x0Input.value = this.currentX0;

        this.cobwebViewport.xMin = this.currentModel.domain.min;
        this.cobwebViewport.xMax = this.currentModel.domain.max;
        this.cobwebViewport.yMin = this.currentModel.domain.min;
        this.cobwebViewport.yMax = this.currentModel.domain.max;

        const bifConfig = this.currentModel.bifurcationConfig;
        if (bifConfig) {
            this.bifurcationViewport.xMin = bifConfig.xMin;
            this.bifurcationViewport.xMax = bifConfig.xMax;
            this.bifurcationViewport.yMin = bifConfig.yMin;
            this.bifurcationViewport.yMax = bifConfig.yMax;
        }
        this.buildSliders(false);
        this.updateModelInfo();
        this.updateSimulation(true);
    }

    updateModelInfo() {
        if (!this.currentModel) return;
        const t = translations[currentLang] || translations.pt;
        if (this.modelFormulaDisplay) {
            const baseFormula = this.currentModel.isCustom
                ? this.currentModel.rawFormula
                : String(this.currentModel.formula || '');
            const cleanFormula = baseFormula
                .replace(/p\./g, '')
                .replace(/Math\./g, '')
                .replace(/(^|[^a-zA-Z])x(?=[^a-zA-Z]|$)/g, '$1xₙ');
            this.modelFormulaDisplay.textContent = `xₙ₊₁ = ${cleanFormula}`;
        }
        if (this.modelDescDisplay) {
            this.modelDescDisplay.textContent = t[this.currentModel.descKey] || '';
        }
    }

    buildSliders(preserveValues = false) {
        if (!this.currentModel || !this.currentModel.params) return;

        const prevValues = preserveValues ? { ...this.currentParams } : {};
        this.slidersContainer.innerHTML = '';
        this.currentParams = {};
        this.paramSliderMap = {};

        const dict = translations[currentLang] || translations.pt;

        this.currentModel.params.forEach((param) => {
            const val = (preserveValues && prevValues[param.id] !== undefined)
                ? prevValues[param.id]
                : param.default;
            this.currentParams[param.id] = val;

            const wrapper = document.createElement('div');
            wrapper.className = 'slider-group';

            const label = document.createElement('label');
            const translatedLabel = (param.labelKey && dict[param.labelKey]) ? dict[param.labelKey] : (param.label || param.id);
            label.textContent = `${translatedLabel}: ${val.toFixed(2)}`;

            const controlRow = document.createElement('div');
            controlRow.className = 'slider-bounds-row';

            const minInput = document.createElement('input');
            minInput.type = 'number';
            minInput.className = 'bound-input';
            minInput.value = param.min;
            minInput.step = 'any';
            minInput.title = "Mín";

            const slider = document.createElement('input');
            slider.type = 'range';
            slider.min = param.min;
            slider.max = param.max;
            slider.step = param.step;
            slider.value = val;

            const maxInput = document.createElement('input');
            maxInput.type = 'number';
            maxInput.className = 'bound-input';
            maxInput.value = param.max;
            maxInput.step = 'any';
            maxInput.title = "Máx";

            const isBifurcationParam = this.currentModel.bifurcationConfig &&
                                       this.currentModel.bifurcationConfig.paramX === param.id;

            slider.addEventListener('input', (e) => {
                const newVal = parseFloat(e.target.value);
                this.currentParams[param.id] = newVal;
                param.default = newVal;
                label.textContent = `${translatedLabel}: ${newVal.toFixed(2)}`;
                this.updateSimulation(!isBifurcationParam, param.id, newVal);
            });

            minInput.addEventListener('change', (e) => {
                const newMin = parseFloat(e.target.value);
                if (!isNaN(newMin) && newMin < parseFloat(slider.max)) {
                    slider.min = newMin;
                    param.min = newMin;
                    if (parseFloat(slider.value) < newMin) {
                        slider.value = newMin;
                        slider.dispatchEvent(new Event('input'));
                    }
                    if (isBifurcationParam) {
                        this.bifurcationViewport.xMin = newMin;
                        this.updateSimulation(true);
                    }
                }
            });

            maxInput.addEventListener('change', (e) => {
                const newMax = parseFloat(e.target.value);
                if (!isNaN(newMax) && newMax > parseFloat(slider.min)) {
                    slider.max = newMax;
                    param.max = newMax;
                    if (parseFloat(slider.value) > newMax) {
                        slider.value = newMax;
                        slider.dispatchEvent(new Event('input'));
                    }
                    if (isBifurcationParam) {
                        this.bifurcationViewport.xMax = newMax;
                        this.updateSimulation(true);
                    }
                }
            });

            controlRow.appendChild(minInput);
            controlRow.appendChild(slider);
            controlRow.appendChild(maxInput);

            wrapper.appendChild(label);
            wrapper.appendChild(controlRow);
            this.paramSliderMap[param.id] = { slider, label, translatedLabel };
            this.slidersContainer.appendChild(wrapper);
        });
    }

    resetBifurcationZoom() {
        if (!this.currentModel || !this.currentModel.bifurcationConfig) return;
        const cfg = this.currentModel.bifurcationConfig;
        const ctrl = this.paramSliderMap[cfg.paramX];
        this.bifurcationViewport.xMin = ctrl ? parseFloat(ctrl.slider.min) : cfg.xMin;
        this.bifurcationViewport.xMax = ctrl ? parseFloat(ctrl.slider.max) : cfg.xMax;
        this.bifurcationViewport.yMin = this.currentModel.domain.min;
        this.bifurcationViewport.yMax = this.currentModel.domain.max;
        this.updateBifurcationOnly();
    }

    updateCobwebOnly() {
        if (!this.compiledFunc || !this.currentModel) return;
        const fixedPoints = findFixedPoints(this.compiledFunc, this.currentParams, this.cobwebViewport.xMin, this.cobwebViewport.xMax);
        this.cobwebPlot.render(this.compiledFunc, this.currentParams, this.currentX0, fixedPoints, 100);
    }

    updateBifurcationOnly() {
        if (!this.compiledFunc || !this.currentModel) return;

        if (!this.currentModel.bifurcationConfig) {
            this.bifurcationViewport.clear();
            return;
        }

        const paramToSweep = this.currentModel.bifurcationConfig.paramX;
        this.bifurcationPlot.render(
            this.compiledFunc,
            this.currentParams,
            paramToSweep,
            this.currentX0,
            2000,
            200,
            this.currentModel.formula
        );
    }

    updateSimulation(fullReRender = true, changedParamId = null, changedParamValue = null) {
        if (!this.compiledFunc || !this.currentModel) return;

        const lyapunov = calculateLyapunov(this.compiledFunc, this.currentX0, this.currentParams);
        if (this.lyapunovDisplay) {
            this.lyapunovDisplay.textContent = `λ = ${isNaN(lyapunov) ? 'Div' : lyapunov.toFixed(3)}`;
            this.lyapunovDisplay.style.color = lyapunov > 0 ? '#ef4444' : '#10b981';
        }
        if (this.regimeDisplay) {
            this.regimeDisplay.textContent = this.detectRegime();
        }
        this.updateCobwebOnly();

        this.timeSeriesPlot.render(
            this.compiledFunc,
            this.currentParams,
            this.currentX0,
            this.currentX0 + 1e-5,
            100,
            this.currentModel.domain.min,
            this.currentModel.domain.max
        );

        if (fullReRender) {
            this.updateBifurcationOnly();
        } else if (changedParamId && this.currentModel.bifurcationConfig && this.currentModel.bifurcationConfig.paramX === changedParamId) {
            this.bifurcationPlot.drawParamIndicator(changedParamValue);
        }
    }

    detectRegime() {
        const t = translations[currentLang] || translations.pt;
        let x = this.currentX0;
        for (let i = 0; i < 400; i++) {
            x = this.compiledFunc(x, this.currentParams);
            if (!isFinite(x) || Math.abs(x) > 1e6) return t["regime.divergent"];
        }
        const tail = [];
        for (let i = 0; i < 64; i++) {
            x = this.compiledFunc(x, this.currentParams);
            if (!isFinite(x) || Math.abs(x) > 1e6) return t["regime.divergent"];
            tail.push(x);
        }
        const last = tail[tail.length - 1];
        const eps = 1e-4;
        if (Math.abs(tail[tail.length - 2] - last) < eps) return t["regime.fixed"];
        for (let p = 2; p <= 32; p++) {
            if (Math.abs(tail[tail.length - 1 - p] - last) < eps) {
                return t["regime.period"].replace("{k}", p);
            }
        }
        return t["regime.chaos"];
    }
}

window.addEventListener('DOMContentLoaded', () => {
    window.dplaneApp = new DPlaneApp();
});

// Delegação global segura para exportação PNG/SVG (Módulo 1D)
if (!window.dplaneExport1DBound) {
    window.dplaneExport1DBound = true;
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        const app = window.dplaneApp;
        if (!btn || !app || !app.currentModel) return;

        const modId = app.currentModel.id || 'model';
        const cobwebCanvas = document.getElementById('cobweb-canvas');
        const tsCanvas = document.getElementById('timeseries-canvas');
        const bifCanvas = document.getElementById('bifurcation-canvas');

        if (btn.id === 'export-cobweb-png') {
            exportCanvasPNG(cobwebCanvas, `dplane-${modId}-cobweb`);
        } else if (btn.id === 'export-cobweb-svg') {
            const fps = findFixedPoints(app.compiledFunc, app.currentParams, app.cobwebViewport.xMin, app.cobwebViewport.xMax);
            exportCobwebSVG(app.cobwebViewport, app.compiledFunc, app.currentParams, app.currentX0, fps, 100, `dplane-${modId}-cobweb`);
        } else if (btn.id === 'export-ts1d-png') {
            exportCanvasPNG(tsCanvas, `dplane-${modId}-timeseries`);
        } else if (btn.id === 'export-ts1d-svg') {
            exportTimeSeries1DSVG(
                tsCanvas,
                app.compiledFunc,
                app.currentParams,
                app.currentX0,
                app.currentX0 + 1e-5,
                100,
                app.currentModel.domain.min,
                app.currentModel.domain.max,
                `dplane-${modId}-timeseries`
            );
        } else if (btn.id === 'export-bif-png') {
            exportCanvasPNG(bifCanvas, `dplane-${modId}-bifurcation`);
        } else if (btn.id === 'export-bif-svg') {
            exportDenseCanvasSVG(bifCanvas, `dplane ${modId} bifurcation`, `dplane-${modId}-bifurcation`);
        }
    });
}
