# dplane v3.0 — Discrete Dynamical Systems Laboratory

[![DOI](https://zenodo.org/badge/github/1456739143.svg)](https://doi.org/10.5281/zenodo.25465641)
[![Version](https://img.shields.io/badge/version-2.3-0ea5e9.svg)](https://github.com/lars29-ufpr/dplane)
[![Languages](https://img.shields.io/badge/languages-11-10b981.svg)](#multilingual-support--suporte-multilíngue)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

**Live Demo:** [https://lars29-ufpr.github.io/dplane/](https://lars29-ufpr.github.io/dplane/)
**Dynamical Systems Suite:** [https://lars29-ufpr.github.io/suite-edo/](https://lars29-ufpr.github.io/suite-edo/)

---

## Overview / Visão Geral

**dplane v3.0** is an open-source, browser-based interactive laboratory for exploring **1D, 2D, and Complex-Plane discrete dynamical systems**, developed by **Prof. Dr. Luiz Antonio Ribeiro de Santana** (Department of Mathematics — DMAT, Federal University of Paraná — UFPR, Brazil) as part of the **suite-edo** educational software ecosystem alongside **dfieldX** and **pplaneX**.

### Special Tribute / Homenagem Especial

- **2D Module:** Conceived from an academic suggestion by **Prof. Dr. José Renato Ramos Barbosa** (DMAT — UFPR).
- **Fractals & Attraction Basins Module:** Dedicated to **Prof. Dr. Elizabeth Wegner Karas** (DMAT — UFPR), renowned author in Numerical Methods, Optimization, and Fractals.

### What's New in v3.0 / Novidades da v3.0

- **Expanded Complex & Rational Dynamical Systems (`fractals.html`):**
  - **Non-Convergent Newton Basins ($z^3 - 2z + 2 = 0$):** Classic Fatou/Julia polynomial whose free critical point $z_0 = 0$ is trapped in the superattracting 2-cycle $0 \leftrightarrow 1$, revealing open dark islands of non-convergence alongside the three root basins.
  - **Nova & Magnet I Families (Parameter & Dynamic Planes):** Perturbed Newton map $z_{n+1} = z_n - \frac{z_n^3 - 1}{3z_n^2} + c$ (exposing miniature Mandelbrot copies along basin boundaries) and magnetic renormalization model $z_{n+1} = \left(\frac{z_n^2 + c - 1}{2z_n + c - 2}\right)^2$ between ferromagnetic ($z \to 1$) and paramagnetic ($z \to \infty$) phases.
  - **Second-Order Memory Recurrence (Phoenix):** Two-step recurrence $z_{n+1} = z_n^2 + c_x + c_y z_{n-1}$ in parameter and dynamic Julia planes.
  - **1D $\to$ 2D Lyapunov Exponents (`AB`, `AABB`, `ABBB`, and Markus & Hess's *Zircon Zity* `BBBBBBAAAAAA`):** Alternating logistic maps $x_{n+1} = r_n x_n(1 - x_n)$ colored by $\lambda = \lim_{N\to\infty}\frac{1}{N}\sum \ln|r_n(1 - 2x_n)|$, paired with a live 1D logistic time-series companion plot.
- **Multi-Core Parallel Rendering & 60 FPS Navigation:**
  - **Zero-Copy Web Worker Pool:** Distributes horizontal pixel bands across CPU cores via transferable `ArrayBuffer` slices for both the main canvas and coupled Julia $K(c)$ view.
  - **Smooth 60 FPS Panning:** `requestAnimationFrame` coalescing, single in-flight batch guard, batched logarithmic product accumulation (1 `Math.log` per 16 steps), early cycle bailout, and fast-drag preview with full-resolution refinement on pointer release.
- **Didactic Guides, Companion Legend & Notable Regions (11 Languages):**
  - **Models & Formulas Modal (`Guia & Fórmulas`):** Built-in mathematical reference covering all four discrete fractal families.
  - **Dynamic Companion Legend:** Context-aware color and marker key for both the coupled Julia set $K(c)$ and the 1D Lyapunov orbit ($r_A$ vs. $r_B$ steps, order $\lambda < 0$ vs. chaos $\lambda > 0$).
  - **Notable Regions Selector (`Presets`):** One-click bookmarks for classic landmarks (*Seahorse Valley*, *Douady Rabbit*, *San Marco Dragon*, *Newton $0 \leftrightarrow 1$ Superattracting Island*, and *Zircon Zity Core*).

### Previous Highlights (v3.0) / Destaques Anteriores

- **Root-Finding Basins & Escape-Time Fractals:** Newton-Raphson ($z^3 - 1$, $z^4 - 1$, $z^5 - 1$, Cayley), Halley's method, Mandelbrot, Filled Julia, Burning Ship, Tricorn, Cubic Multibrot, and Celtic fractals with interactive orbit overlay, box-zoom (`Shift + drag`), and PNG/SVG vector export.
- **1D & 2D Discrete Dynamical Systems:** Cobweb diagrams, bifurcation diagrams, phase planes, time series, and classic 1D maps (Logistic, Ricker, Tent, Sine, Gauss, and Arnold Circle Map).
- **11-Language Localization:** Native support for Portuguese (`pt`), English (`en`), Spanish (`es`), French (`fr`), Russian (`ru`), Bulgarian (`bg`), Ukrainian (`uk`), German (`de`), Italian (`it`), Japanese (`ja`), and Mandarin Chinese (`zh`).
