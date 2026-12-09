# dplane v2.1 — Discrete Dynamical Systems Laboratory

[![Version](https://img.shields.io/badge/version-2.1-0ea5e9.svg)](https://github.com/lars29-ufpr/dplane)
[![Languages](https://img.shields.io/badge/languages-11-10b981.svg)](#multilingual-support--suporte-multilíngue)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

**Live Demo:** [https://lars29-ufpr.github.io/dplane/](https://lars29-ufpr.github.io/dplane/)  
**Dynamical Systems Suite:** [https://lars29-ufpr.github.io/suite-edo/](https://lars29-ufpr.github.io/suite-edo/)

---

## Overview / Visão Geral

**dplane v2.1** is an open-source, browser-based interactive laboratory for exploring **1D and 2D discrete dynamical systems** (iterated maps), developed by **Prof. Dr. Luiz Antonio Ribeiro de Santana** (Department of Mathematics — DMAT, Federal University of Paraná — UFPR, Brazil) as part of the **suite-edo** educational software ecosystem alongside **dfieldX** and **pplaneX**.

### What's New in v2.1 / Novidades da v2.1

* **Temporal Color Gradient in 2D Phase Portraits:** Visualizes orbital evolution from initial transient (gray) through intermediate iterations (blue) and attractor convergence (cyan) to the final trajectory tail (white/indigo), adapting automatically to Dark, Neutral, and White themes.
* **Automatic Periodic Cycle Detector (2D):** Detects minimal periodic orbits $p \in \{1, \dots, 32\}$, lists orbit coordinates $(x_k, y_k)$ in the diagnostic panel, and marks cycle points directly on the phase plane.
* **Detailed 2D Fixed-Point Eigenvalue Classification & Lyapunov Regime Diagnosis:** Displays explicit Jacobian eigenvalues ($\mu_1, \mu_2$ or $\alpha \pm i\beta$), classifies equilibria (*Sink*, *Spiral Sink*, *Saddle*, *Source*, *Spiral Source*, *Center/Neutral*), and provides qualitative regime labels (*Chaotic*, *Hyperchaotic*, *Quasi-periodic*, *Regular*) alongside the 2D Lyapunov spectrum $(\lambda_1, \lambda_2)$.
* **Adaptive Numerical Precision & Even-Multiplicity 1D Roots:** Uses scale-adaptive finite differences $\varepsilon = \sqrt{\varepsilon_{\text{mach}}}\max(1, |x|)$ and damped Newton search for tangent/even-multiplicity fixed points in 1D.
* **Full 11-Language Localization:** Expanded with **Japanese (`ja`)** and **Mandarin Chinese (`zh`)**, alongside Portuguese, English, Spanish, French, Russian, Bulgarian, Ukrainian, German, and Italian.

---

## Multilingual Support / Suporte Multilíngue

**dplane v2.1** is natively localized into **11 languages**:

| Code | Language | Module 1D & 2D Interface |
| :--- | :--- | :--- |
| `pt` | 🇧🇷 Português | Laboratório Interativo de Sistemas Dinâmicos Discretos (1D e 2D) |
| `en` | 🇺🇸 English | Interactive Discrete Dynamical Systems Laboratory (1D & 2D) |
| `es` | 🇪🇸 Español | Laboratorio Interactivo de Sistemas Dinámicos Discretos (1D y 2D) |
| `fr` | 🇫🇷 Français | Laboratoire Interactif de Systèmes Dynamiques Discrets (1D et 2D) |
| `ru` | 🇷🇺 Русский | Интерактивная лаборатория дискретных динамических систем (1D и 2D) |
| `bg` | 🇧🇬 Български | Интерактивна лаборатория за дискретни динамични системи (1D и 2D) |
| `uk` | 🇺🇦 Українська | Інтерактивна лабораторія дискретних динамічних систем (1D та 2D) |
| `de` | 🇩🇪 Deutsch | Interaktives Labor für diskrete dynamische Systeme (1D & 2D) |
| `it` | 🇮🇹 Italiano | Laboratorio Interattivo di Sistemi Dinamici Discreti (1D e 2D) |
| `ja` | 🇯🇵 日本語 | 1D・2D離散力学系インタラクティブラボラトリー |
| `zh` | 🇨🇳 中文 | 1D 与 2D 离散动力系统交互式实验室 |
