# 视觉与交互 QA

验证日期：2026-07-25

## 结果

- `390 × 844`：通过。幽灵手指调用真实蓄能入口，`charge=0.334–0.366`；自动释放后 `pulseCount=1`。
- `320 × 568`：通过。22 圈主体、标题、三节点 HUD、弧形触须和结算均在安全区，无横向溢出。
- 两种尺寸均完成 3 次有效释放，`complete=true`、`charge=0`、临时 shockwave 节点清理为 `0`。
- `?baseline=1`：通过。严格生成 17 圈，背景为纯黑，首圈基线边框为 `rgb(82, 82, 82)`，产品 HUD、触须和粒子隐藏。
- 两种产品尺寸和基线均无脚本错误。
- 构建产物不包含根绝对资源路径，原 CodePen 的 Tailwind CDN 与未使用 GSAP 插件均未带入。

## 证据

- `_qa/ui/ghost-390x844.png`
- `_qa/ui/charge-390x844.png`
- `_qa/ui/pulse-390x844.png`
- `_qa/ui/result-390x844.png`
- `_qa/ui/ghost-320x568.png`
- `_qa/ui/charge-320x568.png`
- `_qa/ui/pulse-320x568.png`
- `_qa/ui/result-320x568.png`
- `_qa/ui/baseline-390x844.png`
- `_qa/ui/state.json`

## 技能边界

本作来源是 DOM/CSS/GSAP 同心圆动画，不是 TSL/WebGPU 程序化生物。因此它没有冒充 Verlet 触须、透射材质或 GPU compute 水母；`procedural-jellyfish` 技能用于确认这条边界，产品名称与技术文档均明确写为“环形水母视觉玩具”。
