// js/theme.js
// Gerenciador de temas de fundo dos gráficos (Escuro, Neutro, Branco) para tela e exportação LaTeX

export const PLOT_THEMES = {
    dark: {
        id: 'dark',
        bg: '#0b1329',
        axis: '#334155',
        axisText: '#94a3b8',
        axisLabel: '#38bdf8',
        zeroLine: 'rgba(255, 255, 255, 0.18)',
        identityLine: '#64748b',
        primaryCurve: '#3b82f6',
        secondaryCurve: '#ef4444',
        seriesY: '#10b981',
        bifDot: 'rgba(34, 211, 238, 0.24)',
        legendBg: 'rgba(15, 23, 42, 0.85)',
        legendBorder: 'rgba(255, 255, 255, 0.18)',
        legendText: '#f8fafc',
        pointStroke: '#1e293b',
        transientStroke: 'rgba(255, 255, 255, 0.35)',
        phaseBands: [
            'rgba(203, 213, 225, 0.45)',
            'rgba(59, 130, 246, 0.55)',
            'rgba(34, 211, 238, 0.45)',
            'rgba(125, 211, 252, 0.24)'
        ]
    },
    neutral: {
        id: 'neutral',
        bg: '#e2e8f0',
        axis: '#64748b',
        axisText: '#334155',
        axisLabel: '#0369a1',
        zeroLine: 'rgba(15, 23, 42, 0.2)',
        identityLine: '#475569',
        primaryCurve: '#1d4ed8',
        secondaryCurve: '#dc2626',
        seriesY: '#047857',
        bifDot: 'rgba(3, 105, 161, 0.32)',
        legendBg: 'rgba(248, 250, 252, 0.9)',
        legendBorder: 'rgba(15, 23, 42, 0.2)',
        legendText: '#0f172a',
        pointStroke: '#f8fafc',
        transientStroke: 'rgba(51, 65, 85, 0.45)',
        phaseBands: [
            'rgba(71, 85, 105, 0.5)',
            'rgba(29, 78, 216, 0.6)',
            'rgba(3, 105, 161, 0.5)',
            'rgba(14, 116, 144, 0.32)'
        ]
    },
    light: {
        id: 'light',
        bg: '#ffffff',
        axis: '#475569',
        axisText: '#1e293b',
        axisLabel: '#0f172a',
        zeroLine: 'rgba(15, 23, 42, 0.18)',
        identityLine: '#64748b',
        primaryCurve: '#1d4ed8',
        secondaryCurve: '#dc2626',
        seriesY: '#059669',
        bifDot: 'rgba(15, 23, 42, 0.32)',
        legendBg: 'rgba(248, 250, 252, 0.95)',
        legendBorder: 'rgba(15, 23, 42, 0.22)',
        legendText: '#0f172a',
        pointStroke: '#ffffff',
        transientStroke: 'rgba(71, 85, 105, 0.45)',
        phaseBands: [
            'rgba(71, 85, 105, 0.55)',
            'rgba(29, 78, 216, 0.65)',
            'rgba(2, 132, 199, 0.52)',
            'rgba(15, 23, 42, 0.32)'
        ]
    }
};

export let currentPlotThemeId = 'dark';

try {
    const saved = localStorage.getItem('dplane_plot_theme');
    if (saved && PLOT_THEMES[saved]) {
        currentPlotThemeId = saved;
    }
} catch (e) {}

export function getPlotTheme() {
    return PLOT_THEMES[currentPlotThemeId] || PLOT_THEMES.dark;
}

export function setPlotTheme(themeId) {
    if (!PLOT_THEMES[themeId]) return;
    currentPlotThemeId = themeId;
    try { localStorage.setItem('dplane_plot_theme', themeId); } catch (e) {}
    window.dispatchEvent(new CustomEvent('plotThemeChanged', { detail: { themeId } }));
}

// Gerenciador de tema Claro / Escuro da interface (compartilhado com a Suíte EDO)
export const SUITE_THEME_KEY = 'suite-edo-theme';

export function getUiTheme() {
    const attr = document.documentElement.getAttribute('data-theme');
    if (attr === 'light' || attr === 'dark') return attr;
    try {
        const saved = localStorage.getItem(SUITE_THEME_KEY);
        if (saved === 'light' || saved === 'dark') return saved;
    } catch (e) {}
    return 'dark';
}

export function setUiTheme(theme, { syncPlot = true, persist = true } = {}) {
    const nextTheme = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', nextTheme);

    if (persist) {
        try { localStorage.setItem(SUITE_THEME_KEY, nextTheme); } catch (e) {}
    }

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
        metaTheme.setAttribute('content', nextTheme === 'light' ? '#f1f5f9' : '#0b1329');
    }

    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
        btn.setAttribute('aria-pressed', nextTheme === 'light' ? 'true' : 'false');
        const icon = btn.querySelector('.theme-icon');
        if (icon) icon.textContent = nextTheme === 'light' ? '☾' : '☀';
    });

    if (syncPlot) {
        setPlotTheme(nextTheme);
        const sel = document.getElementById('plot-theme-select');
        if (sel) sel.value = nextTheme;
    }

    window.dispatchEvent(new CustomEvent('uiThemeChanged', { detail: { theme: nextTheme } }));
}

export function initUiTheme({ syncPlot = true } = {}) {
    let initial = 'dark';
    try {
        const saved = localStorage.getItem(SUITE_THEME_KEY);
        if (saved === 'light' || saved === 'dark') initial = saved;
    } catch (e) {}

    setUiTheme(initial, { syncPlot, persist: false });

    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
        if (btn.dataset.uiThemeBound === '1') return;
        btn.dataset.uiThemeBound = '1';
        btn.addEventListener('click', () => {
            const current = getUiTheme();
            setUiTheme(current === 'light' ? 'dark' : 'light', { syncPlot, persist: true });
        });
    });
}

