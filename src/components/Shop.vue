<template>
  <div class="shop-overlay">
    <div class="shop-container">
      <!-- 标题 -->
      <h2 class="shop-title">商店</h2>
      <p class="shop-subtitle">
        通关奖励到账！金币 ${{ gold }} · Joker 槽 {{ ownedJokersCount }}/5
      </p>

      <!-- 3 张候选 Joker -->
      <div class="shop-cards">
        <div
          v-for="(item, idx) in shopJokers"
          :key="item.joker.id"
          class="shop-item"
          :class="{ 'sold': item.sold, 'ai-suggested': idx === aiSuggestedIdx }"
        >
          <JokerCard :joker="item.joker" />
          <button
            class="buy-btn"
            :class="buyBtnClass(item, idx)"
            :disabled="item.sold || gold < item.joker.price || ownedJokersCount >= 5"
            @click="$emit('buy', idx)"
          >
            {{ buyBtnText(item) }}
          </button>
        </div>
      </div>

      <!-- 底部操作 -->
      <div class="shop-footer">
        <!-- AI 建议按钮 -->
        <button class="px-btn btn-ai" @click="$emit('ai-suggest')">
          🤖 AI 建议
        </button>

        <!-- 跳过 -->
        <button class="px-btn btn-skip" @click="$emit('skip')">
          跳过 →
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import JokerCard from './JokerCard.vue'
import type { ShopJokerState } from '../composables/useGame'

const props = defineProps<{
  shopJokers: ShopJokerState[]
  gold: number
  ownedJokersCount: number
  aiSuggestedIdx: number
}>()

defineEmits<{
  buy: [idx: number]
  skip: []
  'ai-suggest': []
}>()

function buyBtnText(item: ShopJokerState): string {
  if (item.sold) return '已售出'
  if (props.ownedJokersCount >= 5) return '槽满了'
  if (props.gold < item.joker.price) return '钱不够'
  return `购买 $${item.joker.price}`
}

function buyBtnClass(item: ShopJokerState, _idx: number): Record<string, boolean> {
  return {
    'btn-buy': !item.sold && props.gold >= item.joker.price && props.ownedJokersCount < 5,
    'btn-disabled': item.sold || props.gold < item.joker.price || props.ownedJokersCount >= 5,
  }
}
</script>

<style scoped>
.shop-overlay {
  position: absolute;
  inset: 0;
  background: rgba(5,8,24,.92);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 20;
}

.shop-container {
  background: linear-gradient(180deg, #1e3068, #0a1438);
  border: 2px solid #4a6bff;
  border-radius: 18px;
  padding: 28px 32px;
  max-width: 680px;
  width: 95%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
  box-shadow: 0 16px 40px rgba(0,0,0,.7);
}

.shop-title {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 28px;
  font-weight: 900;
  color: #ffc857;
  margin: 0;
}

.shop-subtitle {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 14px;
  color: #8a9bbf;
  margin: 0;
  text-align: center;
}

.shop-cards {
  display: flex;
  gap: 20px;
  justify-content: center;
  flex-wrap: wrap;
}

.shop-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  transition: opacity 0.2s;
}

.shop-item.sold {
  opacity: 0.5;
}

.shop-item.ai-suggested {
  filter: drop-shadow(0 0 12px #a855f7);
}

/* 购买按钮 */
.buy-btn {
  width: 140px;
  min-height: 44px;
  padding: 8px 12px;
  border-radius: 10px;
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 14px;
  font-weight: 800;
  letter-spacing: 0.5px;
  border: 2px solid rgba(0,0,0,.35);
  cursor: pointer;
  transition: all 0.15s ease;
  color: #fff;
  text-shadow: 0 1px 2px rgba(0,0,0,.4);
}

.buy-btn.btn-buy {
  background: linear-gradient(180deg, #34d399 0%, #10b981 50%, #059669 100%);
  box-shadow: 0 4px 0 #047857, inset 0 1px 0 rgba(255,255,255,.3);
}

.buy-btn.btn-buy:hover {
  transform: translateY(-2px);
  filter: brightness(1.1);
}

.buy-btn.btn-buy:active {
  transform: translateY(2px);
  filter: brightness(0.9);
}

.buy-btn.btn-disabled {
  background: rgba(50,60,100,.6);
  box-shadow: none;
  border-color: rgba(74,107,255,.2);
  cursor: not-allowed;
  opacity: 0.6;
  color: #8a9bbf;
}

/* 底部按钮 */
.shop-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  width: 100%;
}

.px-btn {
  min-height: 48px;
  padding: 10px 22px;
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

.px-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  filter: brightness(1.1) saturate(1.15);
}

.px-btn:active:not(:disabled) {
  transform: translateY(2px);
  filter: brightness(0.92);
}

/* 商店跳过 — 蓝紫 */
.btn-skip {
  background: linear-gradient(180deg, #818cf8 0%, #6366f1 50%, #4338ca 100%);
  box-shadow: 0 5px 0 #312e81, 0 8px 18px rgba(99,102,241,.3), inset 0 1px 0 rgba(255,255,255,.3);
  min-width: 160px;
}

/* AI 建议 — 紫色 */
.btn-ai {
  background: linear-gradient(180deg, #c084fc 0%, #a855f7 50%, #7e22ce 100%);
  box-shadow: 0 5px 0 #581c87, 0 8px 18px rgba(168,85,247,.3), inset 0 1px 0 rgba(255,255,255,.3);
}
</style>
