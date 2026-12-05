// js/time-series-2d.js
import { getPlotTheme } from './theme.js';

export class TimeSeries2DPlot {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
    }

    render(stepFunc, params, x0, y0, iterations = 150, mode = 'both') {
        const ctx = this.ctx;
        const theme = getPlotTheme();
        const rect = this.canvas.getBoundingClientRect();
        this.canvas.width = rect.width;
        this.canvas.height = rect.height;

        const width = this.canvas.width;
        const height = this.canvas.height;

        const padding = 20;
        const bottomPadding = 35;
        const leftPadding = 50;

        ctx.fillStyle = theme.bg;
        ctx.fillRect(0, 0, width, height);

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

        const plotWidth = width - leftPadding - padding;
        const plotHeight = height - padding - bottomPadding;

        const toScreenX = (n) => leftPadding + (n / iterations) * plotWidth;
        const toScreenY = (val) => height - bottomPadding - ((val - minY) / (maxY - minY)) * plotHeight;

        if (minY <= 0 && maxY >= 0) {
            ctx.beginPath();
            ctx.strokeStyle = theme.zeroLine;
            ctx.lineWidth = 1;
            ctx.moveTo(leftPadding, toScreenY(0));
            ctx.lineTo(width - padding, toScreenY(0));
            ctx.stroke();
        }

        const drawSeries = (data, color, label, legendOffsetY) => {
            ctx.beginPath();
            ctx.strokeStyle = color;
            ctx.lineWidth = 2;

            ctx.moveTo(toScreenX(0), toScreenY(data[0]));
            for (let i = 1; i < data.length; i++) {
                ctx.lineTo(toScreenX(i), toScreenY(data[i]));
            }
            ctx.stroke();

            const legendX = width - padding - 60;
            const legendY = padding + legendOffsetY;

            ctx.fillStyle = theme.legendBg;
            ctx.fillRect(legendX - 10, legendY - 15, 60, 25);

            ctx.fillStyle = color;
            ctx.font = 'bold 13px sans-serif';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillText(label, legendX, legendY);
        };

        if (showX) drawSeries(dataX, theme.primaryCurve, 'X', 0);
        if (showY) drawSeries(dataY, theme.seriesY, 'Y', showX ? 30 : 0);

        ctx.fillStyle = theme.axisText;
        ctx.font = '11px sans-serif';

        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(dataMax.toFixed(2), leftPadding - 10, toScreenY(dataMax));
        ctx.fillText(dataMin.toFixed(2), leftPadding - 10, toScreenY(dataMin));

        if (dataMin < 0 && dataMax > 0) {
            ctx.fillText('0.00', leftPadding - 10, toScreenY(0));
        }

        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText('0', toScreenX(0), height - bottomPadding + 10);
        ctx.fillText(Math.floor(iterations / 2).toString(), toScreenX(iterations / 2), height - bottomPadding + 10);
        ctx.fillText(iterations.toString(), toScreenX(iterations), height - bottomPadding + 10);

        ctx.textAlign = 'left';
        ctx.fillText('n', toScreenX(iterations) + 12, height - bottomPadding + 10);
    }
}
