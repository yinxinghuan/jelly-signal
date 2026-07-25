# 技术文档

## 1. 技术栈

Vite 6、原生 JavaScript、CSS 3D transform、GSAP 3.13 core。

## 2. 目录结构

- `src/main.js`：生成圆环、相位动画、触控状态、脉冲闭环和声音。
- `src/style.css`：深海场景、圆环、水母触须、粒子、HUD 和结算。
- `public/THIRD_PARTY_NOTICES.txt`：原作核心和未带入插件说明。

## 3. 核心模块

主动画使用一条 GSAP stagger tween；`?baseline=1` 生成原版 17 圈和原参数，产品态生成 22 圈并增加触须与浮游粒子。触控状态通过 Pointer Events 驱动 `charge`，使用 RAF 更新 CSS 自定义属性。释放时新建 900ms 的 shockwave DOM 节点，并用 1100ms fallback 保证清理。页面隐藏时暂停 GSAP global timeline 与 RAF。

本作不是 WebGPU / TSL / Verlet 物理水母；它忠实扩展的是原作 DOM 同心圆相位波，不宣称具备程序化生物的 GPU 结构。

## 4. 扩展点

- 改圆环数量与尺寸：修改 `src/main.js` 的 `RING_COUNT`。
- 改蓄能时长与局长：修改 `MIN_CHARGE_MS`、`TARGET_PULSES`。
- 改颜色和触须：修改 `src/style.css` 的自定义变量与 `.tentacle`。
- 改音色：修改 `tone()` 的波形、频率与 gain。
