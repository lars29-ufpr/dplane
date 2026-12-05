// js/cobweb-plot.js
import { getPlotTheme } from './theme.js';

export class CobwebPlot {
    constructor(canvas, viewport) {
        this.canvas = canvas;
        this.viewport = viewport;
        this.ctx = viewport.ctx;
    }

    render(f, params, x0, fixedPoints, iterations = 100) {
        this.viewport.clear();
        this.viewport.drawAxes('x', 'f(x)');

        const ctx = this.ctx;
        const vp = this.viewport;
        const theme = getPlotTheme();

        // 1. Reta de identidade (y = x)
        ctx.beginPath();
        ctx.strokeStyle = theme.identityLine;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 5]);
        ctx.moveTo(vp.toScreenX(vp.xMin), vp.toScreenY(vp.xMin));
        ctx.lineTo(vp.toScreenX(vp.xMax), vp.toScreenY(vp.xMax));
        ctx.stroke();
        ctx.setLineDash([]);

        // 2. Curva da função f(x)
        ctx.beginPath();
        ctx.strokeStyle = theme.primaryCurve;
        ctx.lineWidth = 2.5;

        const resolution = vp.width;
        const dx = (vp.xMax - vp.xMin) / resolution;

        let firstPoint = true;
        for (let i = 0; i <= resolution; i++) {
            const x = vp.xMin + i * dx;
            const y = f(x, params);

            if (isFinite(y)) {
                const sx = vp.toScreenX(x);
                const sy = vp.toScreenY(y);
                if (firstPoint) {
                    ctx.moveTo(sx, sy);
                    firstPoint = false;
                } else {
                    ctx.lineTo(sx, sy);
                }
            }
        }
        ctx.stroke();

        // 3. Teia de Aranha (Cobweb)
        ctx.beginPath();
        ctx.strokeStyle = theme.secondaryCurve;
        ctx.lineWidth = 1.5;
        ctx.globalAlpha = 0.88;

        let currentX = x0;
        ctx.moveTo(vp.toScreenX(currentX), vp.toScreenY(0));

        for (let i = 0; i < iterations; i++) {
            const nextY = f(currentX, params);
            if (!isFinite(nextY) || Math.abs(nextY) > 1e6) break;

            ctx.lineTo(vp.toScreenX(currentX), vp.toScreenY(nextY));
            ctx.lineTo(vp.toScreenX(nextY), vp.toScreenY(nextY));
            currentX = nextY;
        }
        ctx.stroke();
        ctx.globalAlpha = 1.0;

        // 4. Pontos Fixos
        if (fixedPoints && fixedPoints.length > 0) {
            fixedPoints.forEach(pt => {
                const sx = vp.toScreenX(pt.x);
                const sy = vp.toScreenY(pt.x);

                ctx.beginPath();
                ctx.arc(sx, sy, 5, 0, 2 * Math.PI);
                ctx.fillStyle = pt.color || '#10b981';
                ctx.fill();
                ctx.strokeStyle = theme.pointStroke;
                ctx.lineWidth = 2;
                ctx.stroke();
            });
        }
    }
}
