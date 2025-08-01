# single‑spa‑vite‑host

**Single SPA micro‑frontend host implemented with Vite**

This is the public example of using **Single SPA** with **Vite** as the build tool. The host application dynamically loads micro‑frontends using importmap without Webpack.

## 🚀 Why Vite + Single SPA?

- I was the first to propose this stack in 2024 in my [article on Habr](https://habr.com/ru/articles/826590/).
- Vite offers native ES modules, faster development reloads, and simplified configuration compared to traditional Webpack setups.

## 🔧 Features

- Dynamic **importmap** configuration to register micro‑frontends.
- Starter template for quickly bootstrapping a Single SPA host using Vite.
- Minimal dependencies and clear structure.

## 📥 Getting Started

```bash
git clone https://github.com/sw1tch3roo/single-spa-vite-host.git
cd single-spa-vite-host
pnpm i
pnpm dev
