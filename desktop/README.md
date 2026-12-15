# dplane v3.0 — Camada Local Sob Demanda

O dplane adota uma arquitetura dual (Web-First + Local sob demanda) sem duplicar o código da interface:

## 1. Instalação Instantânea via PWA (Offline no Navegador)
1. Acesse [https://lars29-ufpr.github.io/dplane/](https://lars29-ufpr.github.io/dplane/) em qualquer navegador moderno.
2. Clique no ícone de Instalar aplicativo na barra de endereços (ou Adicionar à tela inicial no celular).
3. O Service Worker (sw.js) mantém todos os módulos (1D, 2D, Fractais & Bacias), workers multi-core e os 11 idiomas disponíveis mesmo offline.

## 2. Execução Local Dedicada (Linux, Windows, macOS)
Execute na raiz do repositório:

    python3 desktop/dplane-local.py

O launcher inicia um servidor HTTP multithread local em 127.0.0.1 e abre o dplane em modo janela de aplicativo.
