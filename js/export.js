// js/export.js
// Utilitário de exportação PNG e SVG vetorial respeitando o tema de fundo ativo (Escuro, Neutro, Branco)
import { getPlotTheme } from './theme.js';

function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function escapeXml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

export function exportCanvasPNG(canvas, filenameBase = 'dplane-plot') {
    if (!canvas) return;
    const theme = getPlotTheme();
    const off = document.createElement('canvas');
    off.width = canvas.width;
    off.height = canvas.height;
    const octx = off.getContext('2d');
    octx.fillStyle = theme.bg;
    octx.fillRect(0, 0, off.width, off.height);
    octx.drawImage(canvas, 0, 0);

    off.toBlob((blob) => {
        if (blob) triggerDownload(blob, `${filenameBase}-${theme.id}.png`);
    }, 'image/png');
}

export function exportCobwebSVG(viewport, f, params, x0, fixedPoints, iterations = 100, filenameBase = 'dplane-cobweb') {
    const theme = getPlotTheme();
    const w = viewport.width;
    const h = viewport.height;
    const pad = viewport.padding;
    const innerW = w - pad.left - pad.right;
    const innerH = h - pad.top - pad.bottom;

    const yZero = Math.max(pad.top, Math.min(h - pad.bottom, viewport.toScreenY(0)));
    const xZero = Math.max(pad.left, Math.min(w - pad.right, viewport.toScreenX(0)));

    const curvePts = [];
    const steps = Math.max(300, Math.round(innerW));
    const dx = (viewport.xMax - viewport.xMin) / steps;
    for (let i = 0; i <= steps; i++) {
        const x = viewport.xMin + i * dx;
        const y = f(x, params);
        if (isFinite(y)) {
            curvePts.push(`${viewport.toScreenX(x).toFixed(2)},${viewport.toScreenY(y).toFixed(2)}`);
        }
    }

    const cobwebPts = [];
    let cx = x0;
    cobwebPts.push(`${viewport.toScreenX(cx).toFixed(2)},${viewport.toScreenY(0).toFixed(2)}`);
    for (let i = 0; i < iterations; i++) {
        const ny = f(cx, params);
        if (!isFinite(ny) || Math.abs(ny) > 1e6) break;
        cobwebPts.push(`${viewport.toScreenX(cx).toFixed(2)},${viewport.toScreenY(ny).toFixed(2)}`);
        cobwebPts.push(`${viewport.toScreenX(ny).toFixed(2)},${viewport.toScreenY(ny).toFixed(2)}`);
        cx = ny;
    }

    const fpSvg = (fixedPoints || []).map(pt => {
        const sx = viewport.toScreenX(pt.x).toFixed(2);
        const sy = viewport.toScreenY(pt.x).toFixed(2);
        const fill = pt.color || '#10b981';
        return `<circle cx="${sx}" cy="${sy}" r="5" fill="${fill}" stroke="${theme.pointStroke}" stroke-width="2" />`;
    }).join('\n    ');

    const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
  <defs>
    <clipPath id="plot-clip">
      <rect x="${pad.left}" y="${pad.top}" width="${innerW}" height="${innerH}" />
    </clipPath>
  </defs>
  <rect width="${w}" height="${h}" fill="${theme.bg}" />
  <g stroke="${theme.axis}" stroke-width="1.5">
    <line x1="${pad.left}" y1="${yZero.toFixed(2)}" x2="${w - pad.right}" y2="${yZero.toFixed(2)}" />
    <line x1="${xZero.toFixed(2)}" y1="${pad.top}" x2="${xZero.toFixed(2)}" y2="${h - pad.bottom}" />
  </g>
  <g fill="${theme.axisText}" font-family="sans-serif" font-size="13">
    <text x="${w - pad.right + 8}" y="${(yZero + 4).toFixed(2)}">x</text>
    <text x="${xZero.toFixed(2)}" y="${pad.top - 8}" text-anchor="middle">f(x)</text>
  </g>
  <g clip-path="url(#plot-clip)">
    <line x1="${viewport.toScreenX(viewport.xMin).toFixed(2)}" y1="${viewport.toScreenY(viewport.xMin).toFixed(2)}"
          x2="${viewport.toScreenX(viewport.xMax).toFixed(2)}" y2="${viewport.toScreenY(viewport.xMax).toFixed(2)}"
          stroke="${theme.identityLine}" stroke-width="1.5" stroke-dasharray="5,5" />
    <polyline fill="none" stroke="${theme.primaryCurve}" stroke-width="2.5" points="${curvePts.join(' ')}" />
    <polyline fill="none" stroke="${theme.secondaryCurve}" stroke-width="1.5" stroke-opacity="0.88" points="${cobwebPts.join(' ')}" />
    ${fpSvg}
  </g>
</svg>`;

    triggerDownload(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), `${filenameBase}-${theme.id}.svg`);
}

export function exportTimeSeries1DSVG(canvas, f, params, x0, x0Alt, iterations, yMin, yMax, filenameBase = 'dplane-timeseries-1d') {
    const theme = getPlotTheme();
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(300, Math.round(rect.width));
    const h = Math.max(200, Math.round(rect.height));
    const pad = 20;
    const plotW = w - 2 * pad;
    const plotH = h - 2 * pad;

    const toX = (n) => pad + (n / iterations) * plotW;
    const toY = (y) => h - pad - ((y - yMin) / (yMax - yMin)) * plotH;

    const buildPts = (initVal) => {
        const pts = [];
        let x = initVal;
        pts.push(`${toX(0).toFixed(2)},${toY(x).toFixed(2)}`);
        for (let i = 1; i <= iterations; i++) {
            x = f(x, params);
            if (!isFinite(x) || Math.abs(x) > 1e6) break;
            pts.push(`${toX(i).toFixed(2)},${toY(x).toFixed(2)}`);
        }
        return pts.join(' ');
    };

    const zeroLine = (yMin <= 0 && yMax >= 0)
        ? `<line x1="${pad}" y1="${toY(0).toFixed(2)}" x2="${w - pad}" y2="${toY(0).toFixed(2)}" stroke="${theme.zeroLine}" stroke-width="1" />`
        : '';

    const legendX = w - pad - 110;
    const legendY = pad;

    const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
  <rect width="${w}" height="${h}" fill="${theme.bg}" />
  ${zeroLine}
  <polyline fill="none" stroke="${theme.primaryCurve}" stroke-width="1.6" points="${buildPts(x0)}" />
  <polyline fill="none" stroke="${theme.secondaryCurve}" stroke-width="1.6" stroke-dasharray="4,4" points="${buildPts(x0Alt)}" />
  <rect x="${legendX}" y="${legendY}" width="110" height="50" fill="${theme.legendBg}" stroke="${theme.legendBorder}" />
  <line x1="${legendX + 12}" y1="${legendY + 15}" x2="${legendX + 32}" y2="${legendY + 15}" stroke="${theme.primaryCurve}" stroke-width="2" />
  <text x="${legendX + 42}" y="${legendY + 19}" fill="${theme.legendText}" font-family="sans-serif" font-size="12">x₀</text>
  <line x1="${legendX + 12}" y1="${legendY + 35}" x2="${legendX + 32}" y2="${legendY + 35}" stroke="${theme.secondaryCurve}" stroke-width="2" stroke-dasharray="4,4" />
  <text x="${legendX + 42}" y="${legendY + 39}" fill="${theme.legendText}" font-family="sans-serif" font-size="12">x₀ + 10⁻⁵</text>
</svg>`;

    triggerDownload(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), `${filenameBase}-${theme.id}.svg`);
}

export function exportTimeSeries2DSVG(canvas, stepFunc, params, x0, y0, iterations = 150, mode = 'both', filenameBase = 'dplane-timeseries-2d') {
    const theme = getPlotTheme();
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(300, Math.round(rect.width));
    const h = Math.max(200, Math.round(rect.height));
    const pad = 20;
    const bottomPad = 35;
    const leftPad = 50;

    const showX = mode === 'both' || mode === 'x';
    const showY = mode === 'both' || mode === 'y';

    let x = x0;
    let y = y0;
    const dataX = [x];
    const dataY = [y];
    for (let i = 0; i < iterations; i++) {
        const next = stepFunc(x, y, params);
        x = next.x;
        y = next.y;
        if (!isFinite(x) || !isFinite(y) || Math.abs(x) > 1e6 || Math.abs(y) > 1e6) break;
        dataX.push(x);
        dataY.push(y);
    }

    const activeSeries = [];
    if (showX) activeSeries.push(...dataX);
    if (showY) activeSeries.push(...dataY);
    const validVals = activeSeries.filter(v => Number.isFinite(v));
    const dataMin = validVals.length ? Math.min(...validVals) : -1;
    const dataMax = validVals.length ? Math.max(...validVals) : 1;
    const yRange = (dataMax - dataMin) || 1;
    const minY = dataMin - yRange * 0.1;
    const maxY = dataMax + yRange * 0.1;

    const plotW = w - leftPad - pad;
    const plotH = h - pad - bottomPad;
    const toX = (n) => leftPad + (n / iterations) * plotW;
    const toY = (val) => h - bottomPad - ((val - minY) / (maxY - minY)) * plotH;

    const ptsX = dataX.map((v, i) => `${toX(i).toFixed(2)},${toY(v).toFixed(2)}`).join(' ');
    const ptsY = dataY.map((v, i) => `${toX(i).toFixed(2)},${toY(v).toFixed(2)}`).join(' ');

    const zeroLine = (minY <= 0 && maxY >= 0)
        ? `<line x1="${leftPad}" y1="${toY(0).toFixed(2)}" x2="${w - pad}" y2="${toY(0).toFixed(2)}" stroke="${theme.zeroLine}" stroke-width="1" />`
        : '';

    const legendX = w - pad - 60;
    const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
  <rect width="${w}" height="${h}" fill="${theme.bg}" />
  ${zeroLine}
  ${showX ? `<polyline fill="none" stroke="${theme.primaryCurve}" stroke-width="2" points="${ptsX}" />` : ''}
  ${showY ? `<polyline fill="none" stroke="${theme.seriesY}" stroke-width="2" points="${ptsY}" />` : ''}
  ${showX ? `<rect x="${legendX - 10}" y="${pad - 15}" width="60" height="25" fill="${theme.legendBg}" /><text x="${legendX}" y="${pad}" fill="${theme.primaryCurve}" font-family="sans-serif" font-weight="bold" font-size="13">X</text>` : ''}
  ${showY ? `<rect x="${legendX - 10}" y="${pad + (showX ? 15 : -15)}" width="60" height="25" fill="${theme.legendBg}" /><text x="${legendX}" y="${pad + (showX ? 30 : 0)}" fill="${theme.seriesY}" font-family="sans-serif" font-weight="bold" font-size="13">Y</text>` : ''}
  <g fill="${theme.axisText}" font-family="sans-serif" font-size="11">
    <text x="${leftPad - 10}" y="${toY(dataMax).toFixed(2)}" text-anchor="end">${dataMax.toFixed(2)}</text>
    <text x="${leftPad - 10}" y="${toY(dataMin).toFixed(2)}" text-anchor="end">${dataMin.toFixed(2)}</text>
    <text x="${toX(0).toFixed(2)}" y="${h - bottomPad + 18}" text-anchor="middle">0</text>
    <text x="${toX(Math.floor(iterations / 2)).toFixed(2)}" y="${h - bottomPad + 18}" text-anchor="middle">${Math.floor(iterations / 2)}</text>
    <text x="${toX(iterations).toFixed(2)}" y="${h - bottomPad + 18}" text-anchor="middle">${iterations}</text>
    <text x="${toX(iterations) + 12}" y="${h - bottomPad + 18}">n</text>
  </g>
</svg>`;

    triggerDownload(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), `${filenameBase}-${theme.id}.svg`);
}

export function exportDenseCanvasSVG(canvas, title = 'dplane', filenameBase = 'dplane-dense') {
    if (!canvas) return;
    const theme = getPlotTheme();
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(300, Math.round(rect.width));
    const h = Math.max(200, Math.round(rect.height));
    const dataUrl = canvas.toDataURL('image/png');

    const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
  <title>${escapeXml(title)}</title>
  <rect width="${w}" height="${h}" fill="${theme.bg}" />
  <image x="0" y="0" width="${w}" height="${h}" href="${dataUrl}" xlink:href="${dataUrl}" />
</svg>`;

    triggerDownload(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), `${filenameBase}-${theme.id}.svg`);
}

export function exportFractalSVG(rasterSource, bounds, orbitPoints = [], title = 'dplane Fractal', subtitle = '', filenameBase = 'dplane-fractal') {
    if (!rasterSource) return;
    const theme = getPlotTheme();
    const w = Math.max(300, Math.round(rasterSource.width || 800));
    const h = Math.max(200, Math.round(rasterSource.height || 600));
    const dataUrl = rasterSource.toDataURL('image/png');

    const { xMin, xMax, yMin, yMax } = bounds;
    const toX = (wx) => ((wx - xMin) / (xMax - xMin)) * w;
    const toY = (wy) => ((yMax - wy) / (yMax - yMin)) * h;

    let axesSvg = '';
    if (xMin <= 0 && xMax >= 0) {
        const x0 = toX(0).toFixed(2);
        axesSvg += `<line x1="${x0}" y1="0" x2="${x0}" y2="${h}" stroke="rgba(255,255,255,0.28)" stroke-width="1" stroke-dasharray="4,4" />`;
    }
    if (yMin <= 0 && yMax >= 0) {
        const y0 = toY(0).toFixed(2);
        axesSvg += `<line x1="0" y1="${y0}" x2="${w}" y2="${y0}" stroke="rgba(255,255,255,0.28)" stroke-width="1" stroke-dasharray="4,4" />`;
    }

    let orbitSvg = '';
    if (orbitPoints && orbitPoints.length >= 2) {
        const pts = orbitPoints
            .filter(p => Number.isFinite(p.x) && Number.isFinite(p.y))
            .map(p => `${toX(p.x).toFixed(2)},${toY(p.y).toFixed(2)}`)
            .join(' ');
        const circles = orbitPoints
            .filter(p => Number.isFinite(p.x) && Number.isFinite(p.y))
            .map((p, idx) => {
                const sx = toX(p.x).toFixed(2);
                const sy = toY(p.y).toFixed(2);
                const r = idx === 0 ? '4.5' : '2.3';
                const fill = idx === 0 ? '#facc15' : '#38bdf8';
                return `<circle cx="${sx}" cy="${sy}" r="${r}" fill="${fill}" stroke="#0f172a" stroke-width="1" />`;
            })
            .join('\n    ');

        orbitSvg = `\n  <g id="complex-orbit">\n    <polyline fill="none" stroke="rgba(255,255,255,0.88)" stroke-width="1.6" points="${pts}" />\n    ${circles}\n  </g>`;
    }

    const labelStr = subtitle ? `${title} | ${subtitle}` : title;
    const rangeStr = `Re ∈ [${xMin.toFixed(3)}, ${xMax.toFixed(3)}], Im ∈ [${yMin.toFixed(3)}, ${yMax.toFixed(3)}]`;
    const boxW = Math.min(w - 16, rangeStr.length * 6.8 + 14).toFixed(0);

    const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="[http://www.w3.org/2000/svg](http://www.w3.org/2000/svg)" xmlns:xlink="[http://www.w3.org/1999/xlink](http://www.w3.org/1999/xlink)" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
  <title>${escapeXml(labelStr)}</title>
  <defs>
    <clipPath id="fractal-clip">
      <rect x="0" y="0" width="${w}" height="${h}" />
    </clipPath>
  </defs>
  <rect width="${w}" height="${h}" fill="${theme.bg}" />
  <g clip-path="url(#fractal-clip)">
    <image x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" href="${dataUrl}" xlink:href="${dataUrl}" />
    ${axesSvg}${orbitSvg}
  </g>
  <rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="1" />
  <g font-family="monospace" font-size="11" fill="rgba(255,255,255,0.85)">
    <rect x="8" y="${h - 24}" width="${boxW}" height="18" rx="4" fill="rgba(15,23,42,0.72)" />
    <text x="15" y="${h - 11}">${escapeXml(rangeStr)}</text>
  </g>
</svg>`;

    triggerDownload(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), `${filenameBase}-${theme.id}.svg`);
}
