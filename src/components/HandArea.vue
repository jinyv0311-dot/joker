<template>
  <div class="hand-area">
    <!-- 手牌区标题 -->
    <div class="hand-header">
      <span class="hand-title">手牌</span>
      <span class="hand-count">已选 {{ selectedCount }} / 5 张</span>
    </div>

    <!-- 手牌横排 -->
    <div class="hand-cards">
      <PlayingCard
        v-for="card in handCards"
        :key="card.id"
        :card="card"
        @click="$emit('toggle-select', $event)"
      />
    </div>

    <!-- 操作按钮行 -->
    <div class="action-row">
      <!-- 出牌 -->
      <button
        class="px-btn btn-green"
        :disabled="selectedCount === 0 || animating"
        @click="$emit('play')"
      >
        出牌 ({{ selectedCount }})
      </button>

      <!-- 弃牌 -->
      <button
        class="px-btn btn-red"
        :disabled="selectedCount === 0 || discardsLeft === 0 || animating"
        @click="$emit('discard')"
      >
        弃牌 ({{ discardsLeft }})
      </button>

      <!-- 按点排序 -->
      <button
        class="px-btn btn-sort"
        :disabled="animating"
        @click="$emit('sort-rank')"
      >
        按点排序
      </button>

      <!-- 按花排序 -->
      <button
        class="px-btn btn-sort"
        :disabled="animating"
        @click="$emit('sort-suit')"
      >
        按花排序
      </button>

      <!-- AI 出牌 -->
      <button
        class="px-btn btn-ai"
        :class="{ 'ai-thinking': aiThinking }"
        :disabled="animating || aiThinking"
        @click="$emit('ai-play')"
      >
        {{ aiThinking ? '🤔 AI 思考中…' : '🤖 AI 出牌' }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import PlayingCard from './PlayingCard.vue'
import type { Card } from '../utils/cards'

defineProps<{
  handCards: Card[]
  selectedCount: number
  discardsLeft: number
  animating: boolean
  aiThinking: boolean
}>()

defineEmits<{
  'toggle-select': [id: string]
  play: []
  discard: []
  'sort-rank': []
  'sort-suit': []
  'ai-play': []
}>()
</script>

<style scoped>
.hand-area {
  display: flex;
  flex-direction: column;
  padding: 8px 12px 8px;
  background: rgba(10,20,56,.4);
  overflow: hidden;
  min-height: 0;
}

.hand-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
  flex-shrink: 0;
}

.hand-title {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 14px;
  font-weight: 800;
  color: #ffc857;
}

.hand-count {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 13px;
  font-weight: 700;
  color: #8a9bbf;
}

/* 手牌横排 — PRD §4.3: padding-top ≥ 36px 给选中态腾空间 */
.hand-cards {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 8px;
  padding-top: 36px;
  flex-wrap: nowrap;
  overflow-x: auto;
  flex-shrink: 0;
  padding-bottom: 4px;
}

.hand-cards::-webkit-scrollbar { display: none; }

/* 操作按钮行 — PRD §4.3: padding-right ≥ 130px 给牌堆腾位置 */
.action-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
  padding-top: 8px;
  padding-right: 130px;
  flex-wrap: nowrap;
}

/* 通用按钮基础 — PRD §4.6 */
.px-btn {
  min-height: 52px;
  padding: 10px 18px;
  border-radius: 12px;
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 15px;
  font-weight: 800;
  letter-spacing: 1px;
  text-shadow: 0 1px 2px rgba(0,0,0,.45);
  border: 2px solid rgba(0,0,0,.35);
  transition: all 0.15s ease;
  cursor: pointer;
  color: #fff;
  white-space: nowrap;
  flex-shrink: 0;
}

.px-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  filter: brightness(1.1) saturate(1.15);
}

.px-btn:active:not(:disabled) {
  transform: translateY(2px);
  filter: brightness(0.92);
}

.px-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
  filter: grayscale(0.3);
}

/* 出牌 — 翠绿 */
.btn-green {
  background: linear-gradient(180deg, #34d399 0%, #10b981 50%, #059669 100%);
  box-shadow: 0 5px 0 #047857, 0 8px 18px rgba(16,185,129,.3), inset 0 1px 0 rgba(255,255,255,.3);
  font-size: 16px;
}

/* 弃牌 — 朱红 */
.btn-red {
  background: linear-gradient(180deg, #fb7185 0%, #ef4444 50%, #dc2626 100%);
  box-shadow: 0 5px 0 #991b1b, 0 8px 18px rgba(239,68,68,.3), inset 0 1px 0 rgba(255,255,255,.3);
  font-size: 16px;
}

/* 排序 — ghost 紫蓝 */
.btn-sort {
  background: linear-gradient(180deg, rgba(99,102,241,.28) 0%, rgba(67,56,202,.20) 100%);
  box-shadow: 0 3px 0 rgba(67,56,202,.4), inset 0 1px 0 rgba(255,255,255,.1);
  border: 2px solid rgba(99,102,241,.5);
  color: #c9d2e8;
  font-size: 14px;
}

/* AI 出牌 — 紫色霓虹 */
.btn-ai {
  background: linear-gradient(180deg, #c084fc 0%, #a855f7 50%, #7e22ce 100%);
  box-shadow: 0 5px 0 #581c87, 0 8px 18px rgba(168,85,247,.4), inset 0 1px 0 rgba(255,255,255,.3);
  font-size: 15px;
  margin-left: auto;
}

.btn-ai.ai-thinking {
  animation: ai-pulse 0.8s ease-in-out infinite;
}

@keyframes ai-pulse {
  0%, 100% { transform: scale(1); box-shadow: 0 5px 0 #581c87, 0 8px 18px rgba(168,85,247,.4), inset 0 1px 0 rgba(255,255,255,.3); }
  50% { transform: scale(1.05); box-shadow: 0 5px 0 #581c87, 0 12px 28px rgba(168,85,247,.7), inset 0 1px 0 rgba(255,255,255,.3); }
}
</style>
