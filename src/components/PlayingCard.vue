<template>
  <div
    class="playing-card"
    :class="{
      'selected': card.selected,
      'dealing': card.dealing,
      'red-suit': card.suit === '♥' || card.suit === '♦',
    }"
    :style="dealStyle"
    @click="$emit('click', card.id)"
  >
    <div class="card-inner">
      <!-- 左上角 -->
      <div class="card-corner top-left">
        <span class="card-rank">{{ card.rank }}</span>
        <span class="card-suit">{{ card.suit }}</span>
      </div>
      <!-- 中央花色 -->
      <div class="card-center">{{ card.suit }}</div>
      <!-- 右下角（倒置） -->
      <div class="card-corner bottom-right">
        <span class="card-rank">{{ card.rank }}</span>
        <span class="card-suit">{{ card.suit }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Card } from '../utils/cards'

const props = defineProps<{
  card: Card
}>()

defineEmits<{
  click: [id: string]
}>()

const dealStyle = props.card.dealing
  ? { '--deal-delay': `${props.card.dealDelay ?? 0}ms` }
  : {}
</script>

<style scoped>
.playing-card {
  width: 100px;
  height: 145px;
  background: linear-gradient(180deg, #fff8e1, #f7e9c4);
  border: 2px solid #1a0f24;
  border-radius: 8px;
  cursor: pointer;
  flex-shrink: 0;
  position: relative;
  box-shadow: 0 3px 6px rgba(0,0,0,.5), 0 1px 0 rgba(255,255,255,.2) inset;
  transition: transform 0.18s ease, box-shadow 0.18s ease;
  user-select: none;
}

.playing-card.dealing {
  animation: deal-in 0.4s ease both;
  animation-delay: var(--deal-delay, 0ms);
}

@keyframes deal-in {
  from {
    opacity: 0;
    transform: translate(200px, -80px) scale(0.7);
  }
  to {
    opacity: 1;
    transform: translate(0, 0) scale(1);
  }
}

.playing-card.selected {
  transform: translateY(-24px);
  box-shadow: 0 8px 16px rgba(74,107,255,.5), 0 3px 0 rgba(0,0,0,.4);
}

.playing-card:hover:not(.selected) {
  transform: translateY(-6px);
  box-shadow: 0 6px 12px rgba(0,0,0,.4);
}

.card-inner {
  width: 100%;
  height: 100%;
  position: relative;
}

.card-corner {
  position: absolute;
  display: flex;
  flex-direction: column;
  align-items: center;
  line-height: 1;
  gap: 1px;
}

.card-corner.top-left {
  top: 5px;
  left: 6px;
}

.card-corner.bottom-right {
  bottom: 5px;
  right: 6px;
  transform: rotate(180deg);
}

.card-rank {
  font-family: 'Inter', 'PingFang SC', sans-serif;
  font-size: 15px;
  font-weight: 900;
  line-height: 1;
  color: #1a0f24;
}

.red-suit .card-rank,
.red-suit .card-suit {
  color: #cc1122;
}

.card-suit {
  font-size: 12px;
  line-height: 1;
  color: #1a0f24;
}

.red-suit .card-center {
  color: #cc1122;
}

.card-center {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 32px;
  line-height: 1;
  color: #1a0f24;
}
</style>
