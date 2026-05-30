<template>
  <div
    class="joker-card"
    :class="{ 'triggered': triggered }"
    :style="cardStyle"
  >
    <div class="rarity-border" :style="{ borderColor: rarityColor }"></div>
    <div class="joker-art">{{ joker.art }}</div>
    <div class="joker-name">{{ joker.name }}</div>
    <div class="joker-desc">{{ joker.description }}</div>
    <div class="joker-rarity" :style="{ color: rarityColor }">{{ joker.rarity }}</div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { JokerDef } from '../utils/jokers'
import { RARITY_COLORS } from '../utils/jokers'

const props = defineProps<{
  joker: JokerDef
  triggered?: boolean
}>()

const rarityColor = computed(() => RARITY_COLORS[props.joker.rarity])

const cardStyle = computed(() => ({
  '--rarity-color': rarityColor.value,
}))
</script>

<style scoped>
.joker-card {
  width: 140px;
  height: 200px;
  background: linear-gradient(180deg, #fff8e1, #f7e9c4);
  border: 2px solid #1a0f24;
  border-radius: 10px;
  flex-shrink: 0;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  box-shadow: 0 4px 8px rgba(0,0,0,.5);
  padding: 8px;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  cursor: default;
}

/* 四角内描边 — 稀有度颜色 */
.rarity-border {
  position: absolute;
  inset: 4px;
  border: 3px solid var(--rarity-color, #6cb4d3);
  border-radius: 7px;
  pointer-events: none;
  opacity: 0.7;
}

.joker-art {
  font-size: 42px;
  line-height: 1;
  filter: drop-shadow(0 2px 4px rgba(0,0,0,.3));
}

.joker-name {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 13px;
  font-weight: 800;
  color: #1a0f24;
  text-align: center;
  line-height: 1.2;
}

.joker-desc {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 10px;
  color: #4a3a0a;
  text-align: center;
  line-height: 1.3;
  padding: 0 4px;
}

.joker-rarity {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 10px;
  font-weight: 700;
}

/* Joker 触发动画 — PRD §5.3 */
.joker-card.triggered {
  animation: joker-trigger 0.8s ease-out forwards;
}

@keyframes joker-trigger {
  0% {
    transform: translateY(0) scale(1);
    box-shadow: 0 4px 8px rgba(0,0,0,.5);
  }
  30% {
    transform: translateY(-18px) scale(1.15);
    box-shadow: 0 8px 24px rgba(255,200,87,.8), 0 0 16px rgba(255,200,87,.6);
  }
  100% {
    transform: translateY(0) scale(1);
    box-shadow: 0 4px 8px rgba(0,0,0,.5);
  }
}
</style>
