// js/time-series.js
import { getPlotTheme } from './theme.js';

export class TimeSeriesPlot {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
    }

    render(f, params, x0, x0_alt, iterations, yMin, yMax) {
        const ctx = this.ctx;
        const theme = getPlotTheme();

        const rect = this.canvas.getBoundingClientRect();
        this.canvas.width = rect.width;
        this.canvas.height = rect.height;

        const width = this.canvas.width;
        const height = this.canvas.height;

        ctx.fillStyle = theme.bg;
        ctx.fillRect(0, 0, width, height);

        const padding = 20;
        const plotWidth = width - 2 * padding;
        const plotHeight = height - 2 * padding;

        const toScreenX = (n) => padding + (n / iterations) * plotWidth;
        const toScreenY = (y) => height - padding - ((y - yMin) / (yMax - yMin)) * plotHeight;

        if (yMin <= 0 && yMax >= 0) {
            ctx.beginPath();
            ctx.strokeStyle = theme.zeroLine;
            ctx.lineWidth = 1;
            ctx.moveTo(padding, toScreenY(0));
            ctx.lineTo(width - padding, toScreenY(0));
            ctx.stroke();
        }

        const drawOrbit = (initialValue, color, isDashed = false) => {
            ctx.beginPath();
            ctx.strokeStyle = color;
            ctx.lineWidth = 1.6;
            ctx.setLineDash(isDashed ? [4, 4] : []);

            let x = initialValue;
            ctx.moveTo(toScreenX(0), toScreenY(x));

            for (let i = 1; i <= iterations; i++) {
                x = f(x, params);
                if (!isFinite(x) || Math.abs(x) > 1e6) break;
                ctx.lineTo(toScreenX(i), toScreenY(x));
            }
            ctx.stroke();
            ctx.setLineDash([]);
        };

        drawOrbit(x0, theme.primaryCurve, false);
        drawOrbit(x0_alt, theme.secondaryCurve, true);

        const legendW = 110;
        const legendH = 50;
        const legendX = width - padding - legendW;
        const legendY = padding;

        ctx.fillStyle = theme.legendBg;
        ctx.fillRect(legendX, legendY, legendW, legendH);
        ctx.strokeStyle = theme.legendBorder;
        ctx.strokeRect(legendX, legendY, legendW, legendH);

        ctx.font = '12px sans-serif';
        ctx.textBaseline = 'middle';

        ctx.beginPath();
        ctx.strokeStyle = theme.primaryCurve;
        ctx.lineWidth = 2;
        ctx.moveTo(legendX + 12, legendY + 15);
        ctx.lineTo(legendX + 32, legendY + 15);
        ctx.stroke();
        ctx.fillStyle = theme.legendText;
        ctx.fillText('x₀', legendX + 42, legendY + 16);

        ctx.beginPath();
        ctx.strokeStyle = theme.secondaryCurve;
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.moveTo(legendX + 12, legendY + 35);
        ctx.lineTo(legendX + 32, legendY + 35);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = theme.legendText;
        ctx.fillText('x₀ + 10⁻⁵', legendX + 42, legendY + 36);
    }
}
