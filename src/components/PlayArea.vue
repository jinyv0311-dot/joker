<template>
  <div class="play-area" ref="playAreaRef">
    <!-- 出牌区标题 -->
    <div class="play-header">
      <span class="play-title">出牌区</span>
      <span v-if="currentHandTypeName" class="hand-type-hint">{{ currentHandTypeName }}</span>
    </div>

    <!-- 出牌区内容 -->
    <div class="play-content">
      <!-- 有出牌时显示 -->
      <div v-if="showPlayedArea && playedCards.length > 0" class="played-cards-row">
        <div
          v-for="item in playedCards"
          :key="item.card.id"
          class="played-card-wrap"
          :class="{
            'highlighted': item.highlighted,
            'red-suit': item.card.suit === '♥' || item.card.suit === '♦',
          }"
        >
          <div class="card-corner top-left">
            <span class="card-rank">{{ item.card.rank }}</span>
            <span class="card-suit-sm">{{ item.card.suit }}</span>
          </div>
          <div class="card-center-big">{{ item.card.suit }}</div>
          <div class="card-corner bottom-right">
            <span class="card-rank">{{ item.card.rank }}</span>
            <span class="card-suit-sm">{{ item.card.suit }}</span>
          </div>
        </div>
      </div>

      <!-- 空态提示 -->
      <div v-else class="play-empty">
        <template v-if="showFormulaPreview && !showPlayedArea && previewChips > 0">
          <div class="formula-preview">
            <span class="fp-chips">{{ previewChips }}</span>
            <span class="fp-x"> × </span>
            <span class="fp-mult">{{ previewMult }}</span>
            <span class="fp-eq"> = </span>
            <span class="fp-score">{{ previewChips * previewMult }}</span>
          </div>
        </template>
        <template v-else>
          <span class="empty-hint">选择手牌组成牌型（1-5 张）</span>
        </template>
      </div>
    </div>

    <!-- 公式爆出弹窗 -->
    <Transition name="formula-pop">
      <div v-if="showFormula" class="formula-popup">
        <span class="ff-chips">{{ formulaChips }}</span>
        <span class="ff-x"> × </span>
        <span class="ff-mult">{{ formulaMult }}</span>
        <span class="ff-eq"> = </span>
        <span class="ff-score">{{ formulaScore }}</span>
      </div>
    </Transition>

    <!-- 牌堆（absolute 内嵌，不用 fixed） -->
    <div class="deck-pile" ref="deckRef" :style="{ '--card-back': `url(${cardBackUrl})` }">
      <div class="deck-card deck-card-3"></div>
      <div class="deck-card deck-card-2"></div>
      <div class="deck-card deck-card-1"></div>
      <div class="deck-count">{{ deckCount }}/52</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { PlayedCardDisplay } from '../composables/useGame'
import cardBackUrl from '../assets/card-back.jpg'

defineProps<{
  showPlayedArea: boolean
  playedCards: PlayedCardDisplay[]
  currentHandTypeName: string
  showFormula: boolean
  formulaChips: number
  formulaMult: number
  formulaScore: number
  deckCount: number
  showFormulaPreview: boolean
  previewChips: number
  previewMult: number
}>()

const playAreaRef = ref<HTMLElement | null>(null)
const deckRef = ref<HTMLElement | null>(null)

defineExpose({ playAreaRef, deckRef })
</script>

<style scoped>
.play-area {
  position: relative;   /* 让牌堆 absolute 正确锚定 */
  flex: 1;              /* 填满第 2 段，牌堆才能正确锚定到段底 */
  background: rgba(5,8,24,.5);
  display: flex;
  flex-direction: column;
  padding: 8px 12px;
  overflow: hidden;
  min-height: 0;
}

.play-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
  flex-shrink: 0;
}

.play-title {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 12px;
  font-weight: 700;
  color: #8a9bbf;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.hand-type-hint {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 15px;
  font-weight: 800;
  color: #4dd6ff;
}

.play-content {
  flex: 1;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  min-height: 0;
}

/* 已出牌显示 */
.played-cards-row {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  padding-top: 8px;
  flex-wrap: nowrap;
}

.played-card-wrap {
  width: 100px;
  height: 145px;
  background: linear-gradient(180deg, #fff8e1, #f7e9c4);
  border: 2px solid #1a0f24;
  border-radius: 8px;
  flex-shrink: 0;
  position: relative;
  box-shadow: 0 3px 6px rgba(0,0,0,.5);
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.played-card-wrap.highlighted {
  transform: translateY(-18px);
  box-shadow: 0 6px 20px rgba(77,214,255,.6), 0 3px 6px rgba(0,0,0,.4);
}

.card-corner {
  position: absolute;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1px;
}

.card-corner.top-left { top: 5px; left: 6px; }
.card-corner.bottom-right {
  bottom: 5px; right: 6px;
  transform: rotate(180deg);
}

.card-rank {
  font-family: 'Inter', 'PingFang SC', sans-serif;
  font-size: 15px;
  font-weight: 900;
  color: #1a0f24;
  line-height: 1;
}

.card-suit-sm {
  font-size: 12px;
  color: #1a0f24;
  line-height: 1;
}

.red-suit .card-rank,
.red-suit .card-suit-sm,
.red-suit .card-center-big {
  color: #cc1122;
}

.card-center-big {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 32px;
  line-height: 1;
  color: #1a0f24;
}

/* 空态提示 */
.play-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  min-height: 80px;
}

.empty-hint {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 14px;
  color: #8a9bbf;
  opacity: 0.55;
  text-align: center;
}

/* 公式预览 */
.formula-preview {
  display: flex;
  align-items: baseline;
  gap: 4px;
  font-family: 'Press Start 2P', monospace;
  font-size: 14px;
}

.fp-chips { color: #4dd6ff; }
.fp-x { color: #c9d2e8; font-size: 11px; }
.fp-mult { color: #ff8844; }
.fp-eq { color: #c9d2e8; font-size: 11px; }
.fp-score { color: #ffc857; font-size: 18px; }

/* 公式弹出层 */
.formula-popup {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  align-items: baseline;
  gap: 6px;
  background: rgba(0,0,0,.75);
  border: 2px solid #ffc857;
  border-radius: 12px;
  padding: 12px 20px;
  z-index: 10;
  font-family: 'Press Start 2P', monospace;
  white-space: nowrap;
}

.ff-chips { font-size: 28px; color: #4dd6ff; }
.ff-x { font-size: 18px; color: #c9d2e8; }
.ff-mult { font-size: 28px; color: #ff8844; }
.ff-eq { font-size: 18px; color: #c9d2e8; }
.ff-score { font-size: 36px; color: #ffc857; font-weight: 900; }

.formula-pop-enter-active { transition: all 0.25s ease; }
.formula-pop-leave-active { transition: all 0.3s ease; }
.formula-pop-enter-from { opacity: 0; transform: translate(-50%, -50%) scale(0.6); }
.formula-pop-enter-to   { opacity: 1; transform: translate(-50%, -50%) scale(1); }
.formula-pop-leave-from { opacity: 1; transform: translate(-50%, -50%) scale(1); }
.formula-pop-leave-to   { opacity: 0; transform: translate(-50%, -50%) scale(1.1); }

/* 牌堆 — absolute 内嵌出牌区右下角，PRD §4.4 */
.deck-pile {
  position: absolute;
  bottom: 30px;        /* 上抬，给下方 44/52 计数留出空间，避免被段底裁掉 */
  right: 16px;
  width: 90px;
  height: 130px;
  z-index: 2;
  pointer-events: none;
}

.deck-card {
  position: absolute;
  inset: 0;
  border: 2px solid #1a0f24;
  border-radius: 8px;
  /* 卡背：使用 卡背.jpg 图片 */
  background-image: var(--card-back);
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}

.deck-card-3 { transform: translate(-6px, 6px); opacity: 0.55; }
.deck-card-2 { transform: translate(-3px, 3px); opacity: 0.8; }
.deck-card-1 { transform: translate(0, 0); }

.deck-count {
  position: absolute;
  bottom: -20px;
  left: 50%;
  transform: translateX(-50%);
  font-family: 'VT323', monospace;
  font-size: 14px;
  color: #ffc857;
  white-space: nowrap;
}
</style>
