# CLAUDE.md

本文件为在此仓库工作的 AI / 开发者提供上下文。

## 项目定位

Balatro 风格的「扑克 + 小丑牌」单机网页游戏，纯前端（Vue 3 + Vite + TypeScript）。无后端、无登录、无 API key，AI 出牌为本地启发式枚举不联网。本仓库当前为「第 1 轮：核心玩法循环」。

需求与设计的唯一真相来源是仓库根目录的两份 HTML 文档：
- `01-第1轮-PRD-小丑牌核心循环.html` — 产品需求（玩法/数值/文案/范围，含「锁定」标记的硬约束）
- `01-第1轮-DESIGN-小丑牌核心循环.html` — 视觉设计规范（配色/字体/尺寸/组件样式/布局）

改玩法、数值、文案、布局前，先核对这两份文档，凡标「锁定」的不得自由发挥。

## 目录约定

```
src/
├── main.ts                # Vue 挂载入口
├── App.vue                # 根组件：整页布局（左 sidebar + 右主区 3 段）+ 状态胶水层
├── components/            # 展示组件
│   ├── SideBar.vue        # 左侧 HUD（盲注/分数/HAND 计分块/手数弃牌/金币）
│   ├── PlayArea.vue       # 第 2 段出牌区 + 右下角 absolute 牌堆
│   ├── HandArea.vue       # 第 3 段手牌 + 操作按钮 + AI 出牌
│   ├── JokerCard.vue      # 140×200 Joker 卡（稀有度描边 + 触发动画）
│   ├── PlayingCard.vue    # 100×145 扑克牌（发牌动画）
│   ├── Shop.vue           # 商店覆盖层
│   ├── EndScreen.vue      # 通关/失败结束界面
│   └── SettingsModal.vue  # 设置 Modal（4 项 + localStorage）
├── composables/
│   ├── useGame.ts         # 状态机（playing/shop/won/lost）+ 出牌计分动画时间线
│   └── useSettings.ts     # 设置持久化（localStorage key = balatro.settings）
└── utils/
    ├── cards.ts           # 52 张牌 / 洗牌 / 牌型识别 / 排序
    ├── jokers.ts          # 6 张 Joker 候选库 + 计分
    └── ai.ts              # AI 出牌本地枚举
```

布局硬约束（PRD §10，改动前务必遵守）：
- 右主区 grid 三段固定 `grid-template-rows: 230px 1fr 280px`，不要等分。
- 牌堆用 `position: absolute` 内嵌出牌区右下角，**不要** `fixed`。
- `.main-area` 不要加 `padding-right`。
- 背景深蓝渐变 `#0a1438 → #1a2858 → #0a1438`，不要偏紫。
- 中文统一 Inter + PingFang SC；Press Start 2P / VT323 仅用于英文与数字，不渲染中文。

## 常用命令

```bash
npm install         # 安装依赖
npm run dev         # 本地开发服务器（http://localhost:5173）
npm run build       # 类型检查 + 生产构建（必须 0 error 0 warning）
npm run preview     # 预览构建产物
```

> 注意：本机 Node 通过 nvm 管理（默认 v20），若 `npm` 不在 PATH，先 `nvm use 20` 或将 `~/.nvm/versions/node/<ver>/bin` 加入 PATH。

## 提交约定

每轮开发产出恰好 1 个 commit（1 轮 = 1 commit）。commit message 格式：`feat: 第 N 轮 - 主题（v1.X.0）`。
