# dplane v2.2 — Discrete Dynamical Systems Laboratory

[![Version](https://img.shields.io/badge/version-2.2-0ea5e9.svg)](https://github.com/lars29-ufpr/dplane)
[![Languages](https://img.shields.io/badge/languages-11-10b981.svg)](#multilingual-support--suporte-multilíngue)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

**Live Demo:** [https://lars29-ufpr.github.io/dplane/](https://lars29-ufpr.github.io/dplane/)  
**Dynamical Systems Suite:** [https://lars29-ufpr.github.io/suite-edo/](https://lars29-ufpr.github.io/suite-edo/)

---

## Overview / Visão Geral

**dplane v2.2** is an open-source, browser-based interactive laboratory for exploring **1D, 2D, and Complex-Plane discrete dynamical systems**, developed by **Prof. Dr. Luiz Antonio Ribeiro de Santana** (Department of Mathematics — DMAT, Federal University of Paraná — UFPR, Brazil) as part of the **suite-edo** educational software ecosystem alongside **dfieldX** and **pplaneX**.

### Special Tribute / Homenagem Especial

* **2D Module:** Conceived from an academic suggestion by **Prof. Dr. José Renato Ramos Barbosa** (DMAT — UFPR).
* **Fractals & Attraction Basins Module:** Dedicated to **Prof. Dr. Elizabeth Wegner Karas** (DMAT — UFPR), renowned author in Numerical Methods, Optimization, and Fractals.

### What's New in v2.2 / Novidades da v2.2

* **New Module 3 — Fractals & Attraction Basins (`fractals.html`):**
  * **Newton-Raphson & Halley Basins:** $z^3 - 1 = 0$, $z^4 - 1 = 0$, $z^5 - 1 = 0$, and Cayley's parameterized polynomial $z^3 + (c - 1)z - c = 0$ (revealing non-convergent superattracting cycles).
  * **Complex Escape-Time Fractals:** **Mandelbrot Set** (with live coupled **Julia Set** preview upon clicking parameter $c$), **Filled Julia Sets**, **Burning Ship**, **Tricorn / Mandelbar**, and **Complex Exponential Map** ($c \cdot e^z$, Devaney's Cantor bouquets).
  * **Interactive Orbit Tracing & Box-Zoom:** Click anywhere in $\mathbb{C}$ to overlay the discrete trajectory $z_0 \to z_1 \to \dots \to z_n$, scroll to zoom, and `Shift + drag` for box zoom.
* **Three New Classic 1D Maps:** **Sine Map** ($x_{n+1} = r\sin(\pi x_n)$, Feigenbaum universality), **Gauss Map** ($x_{n+1} = e^{-\alpha x_n^2} + \beta$, period-bubbling), and **Arnold Circle Map** (mode-locking and transition to chaos).
* **11-Language Localization:** Native support for Portuguese, English, Spanish, French, Russian, Bulgarian, Ukrainian, German, Italian, Japanese (`ja`), and Mandarin Chinese (`zh`).
