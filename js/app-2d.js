// js/app-2d.js

import { setLanguage, currentLang, translations } from './i18n.js?v=2.3';
import { setPlotTheme, currentPlotThemeId, initUiTheme } from './theme.js';
import { MODELS_2D } from './models-2d.js';
import { compileCustom2D } from './custom-parser.js';
import { calculateLyapunov2D, classifyLyapunov2D, findFixedPoints2D, detectPeriodicCycle2D } from './math-engine-2d.js';
import { exportCanvasPNG, exportTimeSeries2DSVG, exportDenseCanvasSVG } from './export.js?v=2.3';
import { Viewport, setupInteractions } from './viewports.js';
import { PhasePlanePlot } from './phase-plane.js?v=3.0';
import { TimeSeries2DPlot } from './time-series-2d.js';

class DPlane2DApp {
    constructor() {
        this.currentModel = null;
        this.currentParams = {};
        this.currentX0 = 0.0;
        this.currentY0 = 0.5;
        this.orbits = [];
        this.multiOrbitMode = false;
        this.showFixedPoints = false;
        this.iterations = 50000;
        this.paramSliderMap = {};

        this.initDOM();
        this.initLanguage();
        this.initPlots();
        this.populateModelSelector();
        this.loadModel(MODELS_2D[0].id);

        if (this.langSelect) {
            setLanguage(this.langSelect.value);
        }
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
        this.themeSelect = document.getElementById('plot-theme-select');
        if (this.themeSelect) {
            this.themeSelect.value = currentPlotThemeId;
            this.themeSelect.addEventListener('change', (e) => setPlotTheme(e.target.value));
        }
        window.addEventListener('plotThemeChanged', () => this.updateSimulation());
        initUiTheme({ syncPlot: true });

        this.langSelect = document.getElementById('lang-select');
        if (this.langSelect) {
            this.langSelect.addEventListener('change', (e) => {
                const lang = e.target.value;
                setLanguage(lang);
                this.syncNavLinks(lang);
            });
        }

        window.addEventListener('languageChanged', () => {
            const savedTsMode = this.tsModeSelect ? this.tsModeSelect.value : 'both';
            const savedParams = { ...this.currentParams };
            this.populateModelSelector();
            if (this.currentModel) {
                this.modelSelect.value = this.currentModel.id;
                this.buildSliders(true);
                this.updateModelInfo();
                if (this.currentModel.params && this.paramSliderMap) {
                    this.currentModel.params.forEach((param) => {
                        const ctrl = this.paramSliderMap[param.id];
                        if (savedParams[param.id] !== undefined && ctrl && ctrl.slider && ctrl.label) {
                            const val = savedParams[param.id];
                            this.currentParams[param.id] = val;
                            ctrl.slider.value = val;
                            const decimals = (param.step < 0.01) ? 3 : 2;
                            ctrl.label.textContent = `${ctrl.translatedLabel}: ${val.toFixed(decimals)}`;
                        }
                    });
                }
                if (this.tsModeSelect) {
                    this.tsModeSelect.value = savedTsMode;
                }
                if (this.phasePlane && this.phasePlane.fixedPoints.length > 0) {
                    this.renderFixedPointsList(this.phasePlane.fixedPoints);
                }
                this.updateSimulation();
            }
        });

        this.modelSelect = document.getElementById('model-select');
        this.tsModeSelect = document.getElementById('timeseries-mode-select');
        this.modelDescDisplay = document.getElementById('model-2d-desc');
        this.modelFormulaDisplay = document.getElementById('model-2d-formula');
        this.lyapunov2DDisplay = document.getElementById('lyapunov-2d-value');

        if (this.tsModeSelect) {
            this.tsModeSelect.addEventListener('change', () => this.updateSimulation());
        }

        // Controles Multi-Órbita e Pontos Fixos
        this.temporalGradToggle = document.getElementById('temporal-gradient-toggle');
        this.multiOrbitToggle = document.getElementById('multi-orbit-toggle');
        this.clearOrbitsBtn = document.getElementById('clear-orbits-btn');
        this.findFPBtn = document.getElementById('find-fp-2d-btn');
        this.cycleResultsBox = document.getElementById('cycle-2d-results');
        this.fpResultsBox = document.getElementById('fp-2d-results');

        if (this.temporalGradToggle) {
            this.temporalGradToggle.addEventListener('change', (e) => {
                if (this.phasePlane) {
                    this.phasePlane.setTemporalGradient(e.target.checked);
                }
                this.updateSimulation();
            });
        }

        if (this.multiOrbitToggle) {
            this.multiOrbitToggle.addEventListener('change', (e) => {
                this.multiOrbitMode = e.target.checked;
                if (!this.multiOrbitMode) {
                    this.orbits = [{ x0: this.currentX0, y0: this.currentY0 }];
                    this.updateSimulation();
                }
            });
        }

        if (this.clearOrbitsBtn) {
            this.clearOrbitsBtn.addEventListener('click', () => this.clearAllOrbits());
        }

        if (this.findFPBtn) {
            this.findFPBtn.addEventListener('click', () => this.computeAndShowFixedPoints());
        }

        // Controles do Sistema Personalizado 2D
        this.customPanel = document.getElementById('custom-2d-panel');
        this.customExprXInput = document.getElementById('custom-2d-expr-x');
        this.customExprYInput = document.getElementById('custom-2d-expr-y');
        this.customXMinInput = document.getElementById('custom-2d-xmin');
        this.customXMaxInput = document.getElementById('custom-2d-xmax');
        this.customYMinInput = document.getElementById('custom-2d-ymin');
        this.customYMaxInput = document.getElementById('custom-2d-ymax');
        this.applyCustomBtn = document.getElementById('apply-custom-2d-btn');
        this.customErrorBox = document.getElementById('custom-2d-error');

        if (this.applyCustomBtn) {
            this.applyCustomBtn.addEventListener('click', () => this.applyCustomSystem());
        }
        [this.customExprXInput, this.customExprYInput].forEach(inp => {
            if (inp) {
                inp.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') this.applyCustomSystem();
                });
            }
        });

        this.slidersContainer = document.getElementById('sliders-container');
        this.x0Slider = document.getElementById('x0-slider');
        this.x0Input = document.getElementById('x0-input');
        this.y0Slider = document.getElementById('y0-slider');
        this.y0Input = document.getElementById('y0-input');
        this.iterBadge = document.getElementById('iterations-value');

        this.iterSlider = document.getElementById('iterations-slider');
        if (this.iterSlider) {
            this.iterSlider.addEventListener('input', (e) => {
                this.iterations = parseInt(e.target.value, 10);
                this.updateSimulation();
            });
        }

        this.modelSelect.addEventListener('change', (e) => this.loadModel(e.target.value));

        const updateFromSliders = () => {
            this.setInitialPoint(parseFloat(this.x0Slider.value), parseFloat(this.y0Slider.value), false);
        };

        this.x0Slider.addEventListener('input', updateFromSliders);
        this.x0Input.addEventListener('change', (e) => {
            this.x0Slider.value = e.target.value;
            updateFromSliders();
        });
        this.y0Slider.addEventListener('input', updateFromSliders);
        this.y0Input.addEventListener('change', (e) => {
            this.y0Slider.value = e.target.value;
            updateFromSliders();
        });
    }

    setInitialPoint(x0, y0, fromCanvasClick = false) {
        if (!isFinite(x0) || !isFinite(y0)) return;
        this.currentX0 = x0;
        this.currentY0 = y0;

        this.x0Slider.value = x0;
        this.x0Input.value = x0.toFixed(3);
        this.y0Slider.value = y0;
        this.y0Input.value = y0.toFixed(3);

        if (this.multiOrbitMode && fromCanvasClick) {
            this.orbits.push({ x0, y0 });
            if (this.orbits.length > 10) this.orbits.shift();
        } else if (this.multiOrbitMode && this.orbits.length > 0) {
            this.orbits[this.orbits.length - 1] = { x0, y0 };
        } else {
            this.orbits = [{ x0, y0 }];
        }

        this.updateSimulation();
    }

    initPlots() {
        const canvas = document.getElementById('phase-plane-canvas');
        this.viewport = new Viewport(canvas, -20, 20, -20, 20);
        this.phasePlane = new PhasePlanePlot(canvas, this.viewport);
        setupInteractions(canvas, this.viewport, () => this.updateSimulation());

        // Clique simples no Plano de Fases define condição inicial (x0, y0)
        let downX = 0, downY = 0;
        canvas.addEventListener('mousedown', (e) => {
            downX = e.clientX;
            downY = e.clientY;
        });
        canvas.addEventListener('click', (e) => {
            if (Math.hypot(e.clientX - downX, e.clientY - downY) > 4) return;
            const rect = canvas.getBoundingClientRect();
            const px = e.clientX - rect.left;
            const py = e.clientY - rect.top;
            const wx = this.viewport.toWorldX(px);
            const wy = this.viewport.toWorldY(py);
            this.setInitialPoint(wx, wy, true);
        });

        const tsCanvas = document.getElementById('timeseries-2d-canvas');
        this.timeSeriesPlot = new TimeSeries2DPlot(tsCanvas);
    }

    clearAllOrbits() {
        if (!this.currentModel) return;
        this.currentX0 = this.currentModel.defaultX0;
        this.currentY0 = this.currentModel.defaultY0;
        this.x0Slider.value = this.currentX0;
        this.x0Input.value = this.currentX0.toFixed(3);
        this.y0Slider.value = this.currentY0;
        this.y0Input.value = this.currentY0.toFixed(3);
        this.orbits = [{ x0: this.currentX0, y0: this.currentY0 }];
        this.updateSimulation();
    }

    refreshFixedPoints(forceShow = false) {
        if (forceShow) {
            this.showFixedPoints = true;
        }
        if (!this.showFixedPoints || !this.currentModel) return;

        const pts = findFixedPoints2D(
            this.currentModel.step,
            this.currentParams,
            this.viewport.xMin,
            this.viewport.xMax,
            this.viewport.yMin,
            this.viewport.yMax
        );
        this.phasePlane.setFixedPoints(pts);
        this.renderFixedPointsList(pts);
    }

    computeAndShowFixedPoints() {
        this.refreshFixedPoints(true);
        this.updateSimulation();
    }

    renderFixedPointsList(pts) {
        if (!this.fpResultsBox) return;
        const dict = translations[currentLang] || translations.pt;
        this.fpResultsBox.style.display = 'block';

        if (!pts || pts.length === 0) {
            this.fpResultsBox.textContent = dict['tools2d.noFP'] || 'Nenhum ponto fixo encontrado nesta janela.';
            return;
        }

        const typeLabels = {
            sink: dict['tools2d.fpSink'] || 'Atrator',
            spiral_sink: dict['tools2d.fpSpiralSink'] || 'Foco Atrator',
            saddle: dict['tools2d.fpSaddle'] || 'Sela',
            source: dict['tools2d.fpSource'] || 'Repulsor',
            spiral_source: dict['tools2d.fpSpiralSource'] || 'Foco Repulsor',
            center: dict['tools2d.fpCenter'] || 'Neutro (Centro)',
            neutral: dict['tools2d.fpNeutral'] || 'Neutro'
        };

        this.fpResultsBox.innerHTML = pts.map((pt) => {
            const label = typeLabels[pt.type] || pt.type;
            let eigText = `|μ|=${pt.mod1.toFixed(2)}, ${pt.mod2.toFixed(2)}`;
            if (pt.eigenvalues) {
                if (pt.eigenvalues.isComplex) {
                    eigText = `μ=${pt.eigenvalues.re.toFixed(2)}±${pt.eigenvalues.im.toFixed(2)}i`;
                } else {
                    eigText = `μ=${pt.eigenvalues.l1.toFixed(2)}, ${pt.eigenvalues.l2.toFixed(2)}`;
                }
            }
            return `<div style="margin-bottom: 4px;">
                <span style="color:${pt.color}; font-weight:700;">●</span>
                (${pt.x.toFixed(3)}, ${pt.y.toFixed(3)}) — <span style="color:${pt.color}; font-weight:600;">${label}</span>
                <div style="opacity:0.82; padding-left: 12px;">${eigText}</div>
            </div>`;
        }).join('');
    }

    populateModelSelector() {
        const selectedId = this.currentModel ? this.currentModel.id : MODELS_2D[0].id;
        this.modelSelect.innerHTML = '';
        const dict = translations[currentLang] || translations.pt;

        MODELS_2D.forEach(model => {
            const option = document.createElement('option');
            option.value = model.id;
            option.textContent = dict[model.nameKey] || model.nameFallback;
            this.modelSelect.appendChild(option);
        });
        this.modelSelect.value = selectedId;
    }

    applyCustomSystem() {
        const customModel = MODELS_2D.find(m => m.id === 'custom_2d');
        if (!customModel) return;
        const dict = translations[currentLang] || translations.pt;

        const rawX = this.customExprXInput.value.trim();
        const rawY = this.customExprYInput.value.trim();
        const xMin = parseFloat(this.customXMinInput.value);
        const xMax = parseFloat(this.customXMaxInput.value);
        const yMin = parseFloat(this.customYMinInput.value);
        const yMax = parseFloat(this.customYMaxInput.value);

        if (isNaN(xMin) || isNaN(xMax) || xMin >= xMax || isNaN(yMin) || isNaN(yMax) || yMin >= yMax) {
            this.showCustomError(dict['custom.errDomain2d'] || 'Janela inválida: mín deve ser menor que máx.');
            return;
        }

        try {
            const compiled = compileCustom2D(rawX, rawY);
            this.hideCustomError();

            const prevMap = {};
            (customModel.params || []).forEach(p => { prevMap[p.id] = p; });

            customModel.rawExprX = rawX;
            customModel.rawExprY = rawY;
            customModel.formula = `xₙ₊₁ = ${rawX}\nyₙ₊₁ = ${rawY}`;
            customModel.domainX = { min: xMin, max: xMax };
            customModel.domainY = { min: yMin, max: yMax };
            customModel.step = compiled.step;
            customModel.params = compiled.params.map(pid => {
                if (prevMap[pid]) return prevMap[pid];
                return { id: pid, label: pid, default: 0.5, min: -2.0, max: 2.0, step: 0.01 };
            });

            customModel.defaultX0 = (this.currentX0 < xMin || this.currentX0 > xMax)
                ? xMin + 0.5 * (xMax - xMin) : this.currentX0;
            customModel.defaultY0 = (this.currentY0 < yMin || this.currentY0 > yMax)
                ? yMin + 0.5 * (yMax - yMin) : this.currentY0;

            this.loadModel('custom_2d');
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

    loadModel(modelId) {
        this.currentModel = MODELS_2D.find(m => m.id === modelId);
        if (!this.currentModel) return;

        if (this.phasePlane) {
            this.phasePlane.setFixedPoints([]);
        }
        if (this.fpResultsBox) {
            this.fpResultsBox.style.display = 'none';
            this.fpResultsBox.innerHTML = '';
        }

        if (this.customPanel) {
            this.customPanel.style.display = this.currentModel.isCustom ? 'block' : 'none';
        }
        if (this.currentModel.isCustom) {
            this.customExprXInput.value = this.currentModel.rawExprX || '1 - a * x^2 + y';
            this.customExprYInput.value = this.currentModel.rawExprY || 'b * x';
            this.customXMinInput.value = this.currentModel.domainX.min;
            this.customXMaxInput.value = this.currentModel.domainX.max;
            this.customYMinInput.value = this.currentModel.domainY.min;
            this.customYMaxInput.value = this.currentModel.domainY.max;
        }

        this.currentX0 = this.currentModel.defaultX0;
        this.currentY0 = this.currentModel.defaultY0;
        this.orbits = [{ x0: this.currentX0, y0: this.currentY0 }];

        const dx = this.currentModel.domainX;
        const dy = this.currentModel.domainY;
        const stepX = ((dx.max - dx.min) <= 5) ? 0.01 : 0.1;
        const stepY = ((dy.max - dy.min) <= 5) ? 0.01 : 0.1;

        this.x0Slider.min = dx.min;
        this.x0Slider.max = dx.max;
        this.x0Slider.step = stepX;
        this.x0Input.step = stepX;

        this.y0Slider.min = dy.min;
        this.y0Slider.max = dy.max;
        this.y0Slider.step = stepY;
        this.y0Input.step = stepY;

        this.x0Slider.value = this.currentX0;
        this.x0Input.value = this.currentX0;
        this.y0Slider.value = this.currentY0;
        this.y0Input.value = this.currentY0;

        this.viewport.xMin = dx.min;
        this.viewport.xMax = dx.max;
        this.viewport.yMin = dy.min;
        this.viewport.yMax = dy.max;

        this.buildSliders(false);
        this.updateSimulation();
        this.updateModelInfo();
    }

    updateModelInfo() {
        if (!this.currentModel) return;
        if (this.modelFormulaDisplay) {
            this.modelFormulaDisplay.textContent = this.currentModel.formula || '';
        }
        if (this.modelDescDisplay) {
            const dict = translations[currentLang] || translations.pt;
            this.modelDescDisplay.textContent = dict[this.currentModel.descKey] || '';
        }
    }

    buildSliders(preserveValues = false) {
        const prevValues = preserveValues ? { ...this.currentParams } : {};
        this.slidersContainer.innerHTML = '';
        this.currentParams = {};
        this.paramSliderMap = {};

        if (!this.currentModel || !this.currentModel.params) return;
        const dict = translations[currentLang] || translations.pt;

        this.currentModel.params.forEach(param => {
            const val = (preserveValues && prevValues[param.id] !== undefined)
                ? prevValues[param.id]
                : param.default;
            this.currentParams[param.id] = val;

            const wrapper = document.createElement('div');
            wrapper.className = 'slider-group';

            const translatedLabel = (param.labelKey && dict[param.labelKey]) ? dict[param.labelKey] : (param.label || param.id);
            const decimals = (param.step < 0.01) ? 3 : 2;

            const label = document.createElement('label');
            label.textContent = `${translatedLabel}: ${val.toFixed(decimals)}`;

            const controlRow = document.createElement('div');
            controlRow.className = 'slider-bounds-row';

            const minInput = document.createElement('input');
            minInput.type = 'number';
            minInput.className = 'bound-input';
            minInput.value = param.min;
            minInput.step = 'any';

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

            slider.addEventListener('input', (e) => {
                const newVal = parseFloat(e.target.value);
                this.currentParams[param.id] = newVal;
                param.default = newVal;
                const currentDict = translations[currentLang] || translations.pt;
                const currentLabel = (param.labelKey && currentDict[param.labelKey]) ? currentDict[param.labelKey] : (param.label || param.id);
                label.textContent = `${currentLabel}: ${newVal.toFixed(decimals)}`;
                this.updateSimulation();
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

    updateSimulation() {
        if (!this.currentModel) return;

        // Mantém pontos fixos e autovalores sincronizados em tempo real ao mover sliders ou dar zoom/pan
        this.refreshFixedPoints(false);

        this.iterBadge.textContent = this.iterations.toLocaleString(currentLang === 'en' ? 'en-US' : 'pt-BR');

        const dict = translations[currentLang] || translations.pt;

        // 1. Atualiza Espectro de Lyapunov 2D e classificação qualitativa do regime
        if (this.lyapunov2DDisplay) {
            const { l1, l2 } = calculateLyapunov2D(
                this.currentModel.step,
                this.currentX0,
                this.currentY0,
                this.currentParams
            );
            const regime = classifyLyapunov2D(l1, l2);
            const regimeLabels = {
                divergent: dict['regime.divergent'] || 'Divergente',
                hyperchaotic: dict['regime.hyperchaotic'] || 'Hipercaótico',
                chaotic: dict['regime.chaotic'] || 'Caótico',
                quasiperiodic: dict['regime.quasiperiodic'] || 'Quase-periódico / Neutro',
                regular: dict['regime.regular'] || 'Regular / Atrator'
            };

            if (!isFinite(l1)) {
                this.lyapunov2DDisplay.textContent = `λ₁ = Div, λ₂ = Div (${regimeLabels.divergent})`;
                this.lyapunov2DDisplay.style.color = '#ef4444';
            } else {
                const s2 = isFinite(l2) ? l2.toFixed(3) : '-∞';
                this.lyapunov2DDisplay.textContent = `λ₁ = ${l1.toFixed(3)}, λ₂ = ${s2} • ${regimeLabels[regime]}`;
                this.lyapunov2DDisplay.style.color = (regime === 'chaotic' || regime === 'hyperchaotic')
                    ? '#ef4444'
                    : (regime === 'quasiperiodic' ? '#38bdf8' : '#10b981');
            }
        }

        // 2. Detecta automaticamente ciclos periódicos e lista pontos da órbita
        const cycleInfo = detectPeriodicCycle2D(
            this.currentModel.step,
            this.currentX0,
            this.currentY0,
            this.currentParams,
            32,
            1200
        );
        this.phasePlane.setCyclePoints(cycleInfo.isPeriodic ? cycleInfo.points : []);

        if (this.cycleResultsBox) {
            const regTitle = dict['tools2d.regimeLabel'] || 'Regime';
            if (cycleInfo.divergent) {
                this.cycleResultsBox.innerHTML = `<strong>${regTitle}:</strong> <span style="color:#ef4444;">${dict['regime.divergent'] || 'Divergente'}</span>`;
            } else if (cycleInfo.isPeriodic) {
                const perLabel = (dict['tools2d.periodN'] || 'Período {n}').replace('{n}', cycleInfo.period);
                const previewPts = cycleInfo.points.slice(0, 8).map(
                    (p, i) => `<div>P${i + 1}: (${p.x.toFixed(3)}, ${p.y.toFixed(3)})</div>`
                ).join('');
                const moreTag = cycleInfo.points.length > 8 ? `<div>… (+${cycleInfo.points.length - 8})</div>` : '';
                this.cycleResultsBox.innerHTML = `<strong>${regTitle}:</strong> <span style="color:#facc15; font-weight:700;">${perLabel}</span>${previewPts}${moreTag}`;
            } else {
                this.cycleResultsBox.innerHTML = `<strong>${regTitle}:</strong> <span style="color:#38bdf8;">${dict['tools2d.aperiodic'] || 'Aperiódico / Caótico (>32)'}</span>`;
            }
        }

        this.phasePlane.render(
            this.currentModel.step,
            this.currentParams,
            this.orbits,
            this.iterations,
            {
                id: this.currentModel.id,
                isCustom: Boolean(this.currentModel.isCustom),
                rawExprX: this.currentModel.rawExprX || '',
                rawExprY: this.currentModel.rawExprY || ''
            }
        );

        const tsMode = this.tsModeSelect ? this.tsModeSelect.value : 'both';
        this.timeSeriesPlot.render(
            this.currentModel.step,
            this.currentParams,
            this.currentX0,
            this.currentY0,
            150,
            tsMode
        );
    }
}

window.addEventListener('DOMContentLoaded', () => {
    window.dplane2DApp = new DPlane2DApp();
});

// Delegação global segura para exportação PNG/SVG (Módulo 2D)
if (!window.dplaneExport2DBound) {
    window.dplaneExport2DBound = true;
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        const app = window.dplane2DApp;
        if (!btn || !app || !app.currentModel) return;

        const modId = app.currentModel.id || 'model';
        const phaseCanvas = document.getElementById('phase-plane-canvas');
        const tsCanvas = document.getElementById('timeseries-2d-canvas');

        if (btn.id === 'export-phase-png') {
            exportCanvasPNG(phaseCanvas, `dplane-2d-${modId}-phase`);
        } else if (btn.id === 'export-phase-svg') {
            exportDenseCanvasSVG(phaseCanvas, `dplane 2D ${modId}`, `dplane-2d-${modId}-phase`);
        } else if (btn.id === 'export-ts2d-png') {
            exportCanvasPNG(tsCanvas, `dplane-2d-${modId}-timeseries`);
        } else if (btn.id === 'export-ts2d-svg') {
            exportTimeSeries2DSVG(
                tsCanvas,
                app.currentModel.step,
                app.currentParams,
                app.currentX0,
                app.currentY0,
                150,
                app.tsModeSelect ? app.tsModeSelect.value : 'both',
                `dplane-2d-${modId}-timeseries`
            );
        }
    });
}
