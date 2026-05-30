<template>
  <aside class="sidebar">
    <!-- 1. Logo -->
    <div class="logo-panel">
      <span class="logo-text">🃏 小丑牌</span>
    </div>

    <!-- 2. 盲注面板 -->
    <div class="panel blind-panel">
      <div class="panel-label">盲注 {{ currentBlindIndex + 1 }}/3</div>
      <div class="blind-header">
        <span class="blind-icon">{{ currentBlind.icon }}</span>
        <span class="blind-name">{{ currentBlind.name }}</span>
      </div>
      <div class="inset-box">
        <div class="inset-label">目标分</div>
        <div class="inset-big-num gold">{{ currentBlind.target }}</div>
        <div class="inset-reward">奖励 ${{ rewardEstimate }}</div>
      </div>
    </div>

    <!-- 3. Round Score -->
    <div class="panel score-panel">
      <div class="panel-label">当前分</div>
      <div class="inset-box">
        <div class="round-score-num">{{ blindScore }}</div>
      </div>
      <div class="progress-bar-wrap">
        <div class="progress-bar-fill" :style="{ width: progressPct + '%' }"></div>
      </div>
    </div>

    <!-- 4. HAND 计分块 -->
    <div class="panel hand-panel">
      <div class="hand-type-name" :class="{ empty: !currentHandTypeName }">
        {{ currentHandTypeName || '— 选牌出牌 —' }}
      </div>
      <div class="chips-mult-row">
        <div class="chips-block">
          <span class="score-big-num">{{ currentChips }}</span>
          <span class="score-unit">筹码</span>
        </div>
        <span class="score-x">×</span>
        <div class="mult-block">
          <span class="score-big-num">{{ currentMult }}</span>
          <span class="score-unit">倍率</span>
        </div>
      </div>
    </div>

    <!-- 5. Hands / Discards -->
    <div class="panel hd-panel">
      <div class="hd-item">
        <div class="hd-label">剩余手数</div>
        <div class="hd-num green">{{ handsLeft }}</div>
      </div>
      <div class="hd-item">
        <div class="hd-label">剩余弃牌</div>
        <div class="hd-num red">{{ discardsLeft }}</div>
      </div>
    </div>

    <!-- 6. 金币 -->
    <div class="panel money-panel">
      <div class="money-label">金币</div>
      <div class="money-display">
        <span class="money-sign">$</span>
        <span class="money-num">{{ gold }}</span>
      </div>
    </div>

    <!-- 7. Ante / Round -->
    <div class="panel ante-panel">
      <span class="ante-text">Ante 1/3</span>
      <span class="sep">·</span>
      <span class="round-text">Round {{ round }}</span>
    </div>

    <!-- 8. 重新开始 -->
    <div class="panel restart-panel">
      <button class="px-btn btn-red restart-btn" @click="$emit('restart')">重新开始</button>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { HandTypeName } from '../utils/cards'

const props = defineProps<{
  currentBlindIndex: number
  currentBlind: { name: string; target: number; icon: string; reward: number }
  blindScore: number
  handsLeft: number
  discardsLeft: number
  gold: number
  round: number
  currentHandTypeName: HandTypeName | ''
  currentChips: number
  currentMult: number
}>()

defineEmits<{
  restart: []
}>()

const progressPct = computed(() => {
  const pct = (props.blindScore / props.currentBlind.target) * 100
  return Math.min(pct, 100)
})

const rewardEstimate = computed(() => {
  return 5 + props.handsLeft * 1
})
</script>

<style scoped>
.sidebar {
  width: min(28vw, 480px);
  min-width: 280px;
  height: 100vh;
  background: linear-gradient(180deg, #1a2a5a, #111e44);
  border-right: 2px solid rgba(74,107,255,.4);
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 8px 10px;
  overflow: hidden;
  flex-shrink: 0;
}

/* Logo */
.logo-panel {
  padding: 8px 6px 4px;
  text-align: center;
}

.logo-text {
  font-family: 'Press Start 2P', monospace;
  font-size: 16px;
  color: #ffc857;
  text-shadow: 2px 2px 0 #000, -1px -1px 0 #000;
  letter-spacing: 1px;
}

/* 通用面板 */
.panel {
  background: linear-gradient(180deg, #1e3068, #152050);
  border: 2px solid rgba(74,107,255,.5);
  border-radius: 10px;
  padding: 7px 10px;
  flex-shrink: 0;
}

.panel-label {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 11px;
  font-weight: 600;
  color: #8a9bbf;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 4px;
}

/* 盲注面板 */
.blind-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 5px;
}

.blind-icon {
  font-size: 20px;
}

.blind-name {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 16px;
  font-weight: 800;
  color: #fff;
}

.inset-box {
  background: #050818;
  border-radius: 8px;
  padding: 5px 8px;
  border: 1px solid rgba(74,107,255,.3);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1px;
}

.inset-label {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 10px;
  color: #8a9bbf;
  letter-spacing: 1px;
}

.inset-big-num {
  font-family: 'VT323', monospace;
  font-size: 28px;
  line-height: 1;
}

.inset-big-num.gold { color: #ffc857; }

.inset-reward {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 11px;
  font-weight: 700;
  color: #ffc857;
}

/* Round Score */
.round-score-num {
  font-family: 'VT323', monospace;
  font-size: 44px;
  color: #ff5566;
  line-height: 1;
}

.progress-bar-wrap {
  height: 8px;
  background: rgba(0,0,0,.4);
  border: 1px solid rgba(74,107,255,.3);
  border-radius: 4px;
  overflow: hidden;
  margin-top: 5px;
}

.progress-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #4dd6ff, #2196f3);
  transition: width 0.4s ease;
  border-radius: 4px;
}

/* HAND 计分块 */
.hand-type-name {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 14px;
  font-weight: 800;
  color: #4dd6ff;
  text-align: center;
  margin-bottom: 6px;
  min-height: 20px;
}

.hand-type-name.empty {
  color: #8a9bbf;
  font-weight: 600;
  font-size: 12px;
}

.chips-mult-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.chips-block {
  flex: 1;
  background: linear-gradient(135deg, #4dd6ff, #2196f3);
  border-radius: 10px;
  padding: 10px 6px 6px;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.3), 0 4px 0 #0d4a80, 0 6px 12px rgba(33,150,243,.3);
  border: 2px solid #1a7bd4;
}

.mult-block {
  flex: 1;
  background: linear-gradient(135deg, #ff8844, #ff3344);
  border-radius: 10px;
  padding: 10px 6px 6px;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.25), 0 4px 0 #8b1a1a, 0 6px 12px rgba(255,51,68,.3);
  border: 2px solid #cc2233;
}

.score-big-num {
  font-family: 'Press Start 2P', monospace;
  font-size: 24px;
  font-weight: 900;
  color: rgba(0,5,20,.9);
  line-height: 1;
}

.score-unit {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 9px;
  color: rgba(0,0,0,.55);
  margin-top: 3px;
}

.score-x {
  font-family: 'Press Start 2P', monospace;
  font-size: 14px;
  color: #c9d2e8;
  flex-shrink: 0;
}

/* Hands / Discards */
.hd-panel {
  display: flex;
  gap: 8px;
}

.hd-item {
  flex: 1;
  text-align: center;
}

.hd-label {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 10px;
  color: #8a9bbf;
  margin-bottom: 2px;
}

.hd-num {
  font-family: 'VT323', monospace;
  font-size: 34px;
  line-height: 1;
  font-weight: 900;
}

.hd-num.green { color: #62d18b; }
.hd-num.red   { color: #ff5544; }

/* 金币 */
.money-panel {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.money-label {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 11px;
  color: #8a9bbf;
}

.money-display {
  display: flex;
  align-items: baseline;
  gap: 3px;
  background: #050818;
  border-radius: 8px;
  padding: 4px 10px;
  border: 1px solid rgba(74,107,255,.3);
}

.money-sign {
  font-family: 'Press Start 2P', monospace;
  font-size: 14px;
  color: #ffc857;
}

.money-num {
  font-family: 'VT323', monospace;
  font-size: 44px;
  color: #ffb030;
  line-height: 1;
}

/* Ante / Round */
.ante-panel {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 5px 10px;
}

.ante-text {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 12px;
  font-weight: 600;
  color: #ffc857;
}

.sep {
  color: #8a9bbf;
}

.round-text {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 12px;
  font-weight: 600;
  color: #4dd6ff;
}

/* 重新开始 */
.restart-panel {
  padding: 4px 0;
  flex-shrink: 0;
}

.restart-btn {
  width: 100%;
  font-size: 14px;
}

/* 按钮通用 — PRD §4.6 */
.px-btn {
  min-height: 44px;
  padding: 10px 20px;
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
  display: inline-flex;
  align-items: center;
  justify-content: center;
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

.btn-red {
  background: linear-gradient(180deg, #fb7185 0%, #ef4444 50%, #dc2626 100%);
  box-shadow: 0 5px 0 #991b1b, 0 8px 18px rgba(239,68,68,.3), inset 0 1px 0 rgba(255,255,255,.3);
}
</style>
