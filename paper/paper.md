---
title: 'dplane: An Open-Source, Multi-Core Web and Offline Lab for Discrete Dynamical Systems'
tags:
  - dynamical systems
  - discrete maps
  - chaos
  - fractals
  - mathematics education
  - web workers
  - progressive web app
authors:
  - name: Luiz Antonio Ribeiro de Santana
    orcid: 0009-0004-7421-4367 # substitua pelo seu ORCID
    affiliation: 1
affiliations:
  - name: Departamento de Matemática, Universidade Federal do Paraná (DMAT–UFPR), Curitiba, PR, Brazil
    index: 1
date: 20 December 2026
bibliography: paper.bib
---

# Summary

`dplane` is an open-source, cross-platform computational environment designed for the interactive visualization and qualitative analysis of one-dimensional (1D), two-dimensional (2D), and complex discrete dynamical systems. Built with modern Web technologies (HTML5 Canvas, ES Modules, and multi-core Web Workers) and distributed both as an offline-capable Progressive Web App (PWA) and via a lightweight local Python launcher, `dplane` requires no commercial licenses, Java runtimes, or complex environment setups. It complements the continuous-time ODE suite (`dfieldX` and `pplaneX`) [@RibeiroDeSantana2026], bringing the same zero-friction, classroom-ready philosophy to discrete-time dynamics, chaos, bifurcations, and fractal geometry across 11 languages.

# Statement of Need

In undergraduate courses on Dynamical Systems, Mathematical Modeling, Numerical Analysis, and Mathematical Biology, discrete maps—such as the logistic map, Hénon map, and Newton's method in the complex plane—are fundamental for introducing fixed points, stability, bifurcations, attractors, and sensitive dependence on initial conditions. While general-purpose scientific computing ecosystems (e.g., Python with NumPy/Matplotlib [@Hunter2007] or MATLAB) are powerful, they impose setup and syntax barriers in introductory courses. Conversely, many existing browser-based applets lack responsiveness on high-resolution grids, do not work offline in classrooms with limited connectivity, or separate 1D maps, 2D phase portraits, and complex fractals into disconnected tools.

`dplane` addresses these gaps by unifying three interactive modules in a single responsive application that runs identically online (GitHub Pages), offline (PWA), or locally on desktop systems (Linux, Windows, and macOS), allowing students and instructors to focus on geometric intuition and mathematical experimentation.

# Software Architecture and Key Features

- **Unified Three-Module Design:**
  - **1D Module:** Scalar recurrence relations $x_{n+1} = f(x_n)$ with interactive cobweb diagrams, time series, bifurcation diagrams, and custom expression parsing.
  - **2D Module:** Coupled planar discrete systems $(x_{n+1}, y_{n+1}) = (f(x_n, y_n), g(x_n, y_n))$ with interactive phase portraits, zoom/pan, time series, and parametric exploration.
  - **Fractals & Basins Module:** Attraction basins (Newton, Halley, Nova, Magnet I), Mandelbrot, Julia, and Phoenix sets, and Lyapunov exponent diagrams.
- **Multi-Core Computation (Web Workers):** Heavy grid and parameter-sweep calculations (bifurcation diagrams, Lyapunov maps, and fractals) are offloaded to a pool of ES Module Web Workers using zero-copy `ArrayBuffer` transfers and generation-based cancellation, keeping the UI responsive.
- **Dual Delivery (Web/PWA + Local Launcher):** Provided as a static GitHub Pages deployment with Service Worker caching for offline use and a standard-library Python launcher (`desktop/dplane-local.py`) with no external dependencies.
- **Internationalization:** Full interface localization in 11 languages with automatic locale detection and runtime switching.

![1D module of dplane showing the canonical logistic map at $r = 3.80$ ($x_0 = 0.2$), combining the cobweb plot, dual-orbit time series illustrating sensitive dependence on initial conditions, Lyapunov exponent ($\lambda = 0.419$), and the bifurcation diagram.](figures/fig1_1d.png){#fig:1d width=95%}

![2D module of dplane displaying the Hénon map ($a = 1.4, b = 0.3$) over 50,000 iterations with temporal gradient coloring, computed Lyapunov exponents ($\lambda_1 = 0.425, \lambda_2 = -1.629$), located saddle fixed points, and paired time series.](figures/fig2_2d.png){#fig:2d width=95%}

![Fractals & Basins module of dplane displaying the coupled Mandelbrot set (parameter plane) and Julia set $K(c)$, with an interactive period-5-like star-shaped orbit overlaid.](figures/fig3_fractals.png){#fig:fractals width=95%}

# Pedagogical Use and Classroom Context

`dplane` was developed in alignment with undergraduate Mathematics and Industrial Mathematics curricula at the Universidade Federal do Paraná (UFPR). It supports instructor-led demonstrations, guided laboratory sessions, and independent student exploration of topics covered in standard textbooks [@Strogatz2018; @Hirsch2013; @Kot2001]. Students can modify parameters in real time, inspect orbits directly via mouse or touch interaction (including pinch-to-zoom and pan on mobile devices), and export high-resolution figures for reports.

# Acknowledgments

The author thanks Prof. José Renato Ramos Barbosa (DMAT–UFPR) for suggesting the conception of the 2D module and continuous testing feedback, and dedicates the Fractals & Basins module to Prof. Dra. Elizabeth Wegner Karas (UFPR) upon her retirement. The author also acknowledges the Department of Mathematics at UFPR (DMAT–UFPR) and its chair, Prof. Alexandre Kirilov, for ongoing institutional support.

In the interest of transparency, the author notes the use of AI-assisted tools (Gemini and GitHub Copilot) during software refactoring and manuscript drafting; all mathematical formulations, algorithmic choices, and final verifications were performed by the author.

# References