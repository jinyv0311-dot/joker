# 🃏 小丑牌（Balatro 核心循环）

一个 Balatro 风格的「扑克 + 小丑牌组合」单机网页游戏。出 5 张以内的扑克牌型，配合持有的小丑牌（Joker）加成攒分，4 手以内打到盲注目标分即可通关，进商店买卡变强，依次推进 3 个递增盲注关卡。

纯前端实现，无后端、无登录、无 API key。AI 出牌为本地启发式枚举，不联网。

## 技术栈

- **Vue 3**（`<script setup>` + Composition API）
- **Vite 5** 构建
- **TypeScript**（strict 模式）

## 安装

需要 Node.js（建议 v18+）。

```bash
npm install
```

## 使用

```bash
# 本地开发（默认 http://localhost:5173）
npm run dev

# 生产构建（先 vue-tsc 类型检查再 vite build，产物在 dist/）
npm run build

# 预览构建产物
npm run preview
```

部署到 GitHub Pages 时，构建前设置环境变量 `DEPLOY_TARGET=pages`，`vite.config.ts` 会自动把 `base` 切到 `/balatro-core/`：

```bash
DEPLOY_TARGET=pages npm run build
```

## 玩法速览

- **关卡**：小盲注 300 → 中盲注 500 → 大盲注 800，3 关全过即通关。
- **每关**：8 张手牌、4 手出牌机会、3 次弃牌（弃牌不消耗手数）。
- **计分**：`(牌型基础筹码 + 出牌点数之和) × 牌型倍率`，再按持有顺序依次应用每张 Joker 的效果。
- **商店**：通关后从 6 张候选库随机抽 3 张展示，金币足够且槽位未满即可购买（最多 5 张 Joker）。
- **AI 出牌**：本地枚举手牌子集模拟最高得分自动出牌；商店阶段给出性价比最高的购买建议。

游戏完整规则、数值与视觉规范见仓库内的 `01-第1轮-PRD-小丑牌核心循环.html`（产品需求）与 `01-第1轮-DESIGN-小丑牌核心循环.html`（设计规范）。
