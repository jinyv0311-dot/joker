<template>
  <div class="end-overlay">
    <div class="end-container">
      <!-- 标题 -->
      <h2 class="end-title" :class="gameState === 'won' ? 'won' : 'lost'">
        {{ gameState === 'won' ? '🎉 通关全部' : '💀 失败' }}
      </h2>

      <!-- 最终金币 -->
      <div class="end-gold">
        <span class="end-gold-label">最终金币</span>
        <span class="end-gold-num">${{ gold }}</span>
      </div>

      <!-- 持有 Joker 列表 -->
      <div class="end-jokers">
        <div class="end-jokers-label">持有的 Joker</div>
        <div v-if="ownedJokers.length > 0" class="end-jokers-list">
          <div v-for="joker in ownedJokers" :key="joker.id" class="end-joker-item">
            <span class="end-joker-art">{{ joker.art }}</span>
            <span class="end-joker-name">{{ joker.name }}</span>
          </div>
        </div>
        <div v-else class="end-no-jokers">无</div>
      </div>

      <!-- 重新开始按钮 -->
      <button class="px-btn btn-red restart-btn" @click="$emit('restart')">
        重新开始
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { JokerDef } from '../utils/jokers'
import type { GameState } from '../composables/useGame'

defineProps<{
  gameState: GameState
  gold: number
  ownedJokers: JokerDef[]
}>()

defineEmits<{
  restart: []
}>()
</script>

<style scoped>
.end-overlay {
  position: absolute;
  inset: 0;
  background: rgba(5,8,24,.92);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 20;
}

.end-container {
  background: linear-gradient(180deg, #1e3068, #0a1438);
  border: 2px solid #4a6bff;
  border-radius: 18px;
  padding: 32px 40px;
  max-width: 480px;
  width: 90%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  box-shadow: 0 16px 40px rgba(0,0,0,.7);
}

.end-title {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 32px;
  font-weight: 900;
  margin: 0;
  text-align: center;
}

.end-title.won { color: #ffc857; }
.end-title.lost { color: #ef4444; }

.end-gold {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #050818;
  border: 1px solid rgba(74,107,255,.3);
  border-radius: 10px;
  padding: 8px 18px;
}

.end-gold-label {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 14px;
  color: #8a9bbf;
}

.end-gold-num {
  font-family: 'VT323', monospace;
  font-size: 36px;
  color: #ffb030;
  line-height: 1;
}

.end-jokers {
  width: 100%;
  text-align: center;
}

.end-jokers-label {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 13px;
  color: #8a9bbf;
  margin-bottom: 10px;
}

.end-jokers-list {
  display: flex;
  gap: 10px;
  justify-content: center;
  flex-wrap: wrap;
}

.end-joker-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  background: linear-gradient(180deg, #fff8e1, #f7e9c4);
  border: 2px solid #1a0f24;
  border-radius: 8px;
  padding: 8px 12px;
  gap: 4px;
}

.end-joker-art {
  font-size: 28px;
  line-height: 1;
}

.end-joker-name {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 11px;
  font-weight: 700;
  color: #1a0f24;
  text-align: center;
}

.end-no-jokers {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 13px;
  color: #8a9bbf;
}

.px-btn {
  min-height: 52px;
  padding: 14px 32px;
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
}

.px-btn:hover {
  transform: translateY(-2px);
  filter: brightness(1.1) saturate(1.15);
}

.px-btn:active {
  transform: translateY(2px);
  filter: brightness(0.92);
}

.btn-red {
  background: linear-gradient(180deg, #fb7185 0%, #ef4444 50%, #dc2626 100%);
  box-shadow: 0 5px 0 #991b1b, 0 8px 18px rgba(239,68,68,.3), inset 0 1px 0 rgba(255,255,255,.3);
}
</style>
