<template>
  <div class="game-root">
    <!-- 右上角设置按钮 — PRD §5.4, position: fixed, top:16px right:16px -->
    <button class="settings-gear-btn" @click="showSettings = true" aria-label="设置">⚙️</button>

    <!-- 左 Sidebar -->
    <SideBar
      :currentBlindIndex="currentBlindIndex"
      :currentBlind="currentBlind"
      :blindScore="blindScore"
      :handsLeft="handsLeft"
      :discardsLeft="discardsLeft"
      :gold="gold"
      :round="round"
      :currentHandTypeName="currentHandTypeName"
      :currentChips="currentChips"
      :currentMult="currentMult"
      @restart="initGame"
    />

    <!-- 右主区 -->
    <main class="main-area">
      <!-- 第 1 段: Joker 区 -->
      <section class="joker-section section-row">
        <div class="joker-label">
          <span class="joker-label-text">JOKERS · {{ ownedJokers.length }}/5</span>
        </div>
        <div class="joker-row">
          <!-- 已持有 Joker -->
          <JokerCard
            v-for="(joker, idx) in ownedJokers"
            :key="joker.id"
            :joker="joker"
            :triggered="jokerTriggered[idx] === true"
            :ref="(el) => setJokerRef(el as HTMLElement | null, idx)"
          />
          <!-- 空槽 -->
          <div
            v-for="n in (5 - ownedJokers.length)"
            :key="'empty-' + n"
            class="joker-empty-slot"
          >
            <span class="empty-plus">+</span>
            <span class="empty-label">空槽</span>
          </div>
        </div>
      </section>

      <!-- 第 2 段: 出牌区（含牌堆 absolute） -->
      <section class="play-section section-row">
        <!-- 商店覆盖层（shop 状态） -->
        <Shop
          v-if="gameState === 'shop'"
          :shopJokers="shopJokers"
          :gold="gold"
          :ownedJokersCount="ownedJokers.length"
          :aiSuggestedIdx="aiSuggestedJokerIdx"
          @buy="buyJoker"
          @skip="skipShop"
          @ai-suggest="aiShopSuggest"
        />

        <!-- 结束界面覆盖层 -->
        <EndScreen
          v-else-if="gameState === 'won' || gameState === 'lost'"
          :gameState="gameState"
          :gold="gold"
          :ownedJokers="ownedJokers"
          @restart="initGame"
        />

        <!-- 正常出牌区（playing 状态） -->
        <PlayArea
          v-else
          ref="playAreaComp"
          :showPlayedArea="showPlayedArea"
          :playedCards="playedCards"
          :currentHandTypeName="currentHandTypeName"
          :showFormula="showFormula"
          :formulaChips="formulaChips"
          :formulaMult="formulaMult"
          :formulaScore="formulaScore"
          :deckCount="deck.length"
          :showFormulaPreview="settings.showFormulaPreview"
          :previewChips="previewChips"
          :previewMult="previewMult"
        />
      </section>

      <!-- 第 3 段: 手牌 + 操作 -->
      <section
        class="hand-section section-row"
        v-if="gameState === 'playing'"
      >
        <HandArea
          :handCards="handCards"
          :selectedCount="selectedCards.length"
          :discardsLeft="discardsLeft"
          :animating="animating"
          :aiThinking="aiThinking"
          @toggle-select="toggleSelect"
          @play="onPlay"
          @discard="discard"
          @sort-rank="sortByRankAction"
          @sort-suit="sortBySuitAction"
          @ai-play="onAiPlay"
        />
      </section>

      <!-- 商店/结束时第 3 段占位（维持 grid 结构） -->
      <section
        v-else
        class="hand-section section-row hand-section-placeholder"
      ></section>
    </main>

    <!-- 设置 Modal -->
    <SettingsModal v-if="showSettings" @close="showSettings = false" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import SideBar from './components/SideBar.vue'
import JokerCard from './components/JokerCard.vue'
import PlayArea from './components/PlayArea.vue'
import HandArea from './components/HandArea.vue'
import Shop from './components/Shop.vue'
import EndScreen from './components/EndScreen.vue'
import SettingsModal from './components/SettingsModal.vue'
import { useGame } from './composables/useGame'
import { settings } from './composables/useSettings'
import { identifyHand } from './utils/cards'

const {
  gameState,
  currentBlindIndex,
  currentBlind,
  blindScore,
  handsLeft,
  discardsLeft,
  gold,
  round,
  deck,
  handCards,
  ownedJokers,
  playedCards,
  showPlayedArea,
  currentHandTypeName,
  currentChips,
  currentMult,
  animating,
  shopJokers,
  aiThinking,
  aiSuggestedJokerIdx,
  showFormula,
  formulaChips,
  formulaMult,
  formulaScore,
  jokerTriggered,
  selectedCards,
  initGame,
  toggleSelect,
  discard,
  sortByRankAction,
  sortBySuitAction,
  handlePlay,
  buyJoker,
  skipShop,
  aiPlay,
  aiShopSuggest,
} = useGame()

const showSettings = ref(false)

// PlayArea 组件引用（用于获取牌堆位置）
const playAreaComp = ref<InstanceType<typeof PlayArea> | null>(null)

// Joker 元素引用（用于触发动画）
const jokerElRefs = ref<(HTMLElement | null)[]>([])
function setJokerRef(el: HTMLElement | null, idx: number) {
  jokerElRefs.value[idx] = el
}

// 公式预览：根据当前选中牌计算
const previewChips = computed(() => {
  if (selectedCards.value.length === 0) return 0
  const ht = identifyHand(selectedCards.value)
  let chips = ht.chips
  for (const c of selectedCards.value) {
    const v = c.rank === 'A' ? 11 : (c.rank === 'J' || c.rank === 'Q' || c.rank === 'K') ? 10 : parseInt(c.rank, 10)
    chips += v
  }
  return chips
})

const previewMult = computed(() => {
  if (selectedCards.value.length === 0) return 0
  return identifyHand(selectedCards.value).mult
})

async function onPlay() {
  const deckEl = playAreaComp.value?.deckRef ?? null
  const jokerEls = jokerElRefs.value.filter(Boolean) as HTMLElement[]
  await handlePlay(deckEl, jokerEls)
}

async function onAiPlay() {
  const deckEl = playAreaComp.value?.deckRef ?? null
  const jokerEls = jokerElRefs.value.filter(Boolean) as HTMLElement[]
  await aiPlay(deckEl, jokerEls)
}

onMounted(() => {
  initGame()
})
</script>

<style>
/* ===== 全局基础样式 ===== */
:root {
  --bg-deep:    #0a1438;
  --bg-water:   #1a2858;
  --bg-glow:    #2d4080;
  --sb-blue:    #4a6bff;
  --gold:       #ffc857;
  --money:      #ffb030;
  --muted:      #8a9bbf;
  --text:       #ffffff;
  --text-dim:   #c9d2e8;
}

* { box-sizing: border-box; margin: 0; padding: 0; }

html, body {
  width: 100%;
  height: 100%;
  overflow: hidden;
}

body {
  color: var(--text);
  font-family: 'Inter', system-ui, 'PingFang SC', 'Microsoft YaHei', sans-serif;
  /* 背景深蓝渐变 — 锁定：PRD §10.3 */
  background:
    radial-gradient(ellipse 80% 60% at 50% 40%, rgba(45,64,128,.6), transparent 70%),
    radial-gradient(ellipse 120% 80% at 30% 70%, rgba(74,107,255,.15), transparent 60%),
    repeating-linear-gradient(45deg, rgba(255,255,255,.012) 0 2px, transparent 2px 4px),
    linear-gradient(135deg, #0a1438 0%, #1a2858 50%, #0a1438 100%);
  background-attachment: fixed;
}
</style>

<style scoped>
/* ===== 根布局 ===== */
.game-root {
  display: flex;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  position: relative;
}

/* 设置齿轮按钮 — 固定右上角 */
.settings-gear-btn {
  position: fixed;
  top: 16px;
  right: 16px;
  z-index: 100;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: linear-gradient(180deg, #fbbf24 0%, #f59e0b 50%, #d97706 100%);
  box-shadow: 0 4px 0 #92400e, 0 6px 12px rgba(245,158,11,.35), inset 0 1px 0 rgba(255,255,255,.3);
  border: 2px solid rgba(0,0,0,.35);
  color: #fff;
  font-size: 22px;
  cursor: pointer;
  display: grid;
  place-items: center;
  transition: all 0.15s;
}

.settings-gear-btn:hover {
  transform: translateY(-2px);
  filter: brightness(1.1);
}

.settings-gear-btn:active {
  transform: translateY(2px);
  filter: brightness(0.9);
}

/* 右主区 — grid 三段：230px / 1fr / 280px — 锁定：PRD §10.1 */
.main-area {
  flex: 1;
  display: grid;
  grid-template-rows: 230px 1fr 280px;
  overflow: hidden;
  min-width: 0;
  position: relative;
  /* 不加 padding-right — PRD §10.1 第2条 */
}

.section-row {
  overflow: hidden;
  position: relative;
}

/* 第 1 段: Joker 区 */
.joker-section {
  background: rgba(10,20,56,.6);
  border-bottom: 1px solid rgba(74,107,255,.2);
  padding: 10px 14px 8px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.joker-label {
  flex-shrink: 0;
}

.joker-label-text {
  font-family: 'Press Start 2P', monospace;
  font-size: 13px;
  color: var(--gold);
  text-shadow: 2px 2px 0 #000, -1px -1px 0 #000;
  letter-spacing: 1px;
}

/* Joker 横排 — align-items: flex-start 贴顶部 */
.joker-row {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  flex-wrap: nowrap;
  overflow-x: auto;
}

.joker-row::-webkit-scrollbar { display: none; }

/* 空槽 — 同 140×200 */
.joker-empty-slot {
  width: 140px;
  height: 200px;
  border: 2px dashed rgba(79,70,229,.4);
  border-radius: 10px;
  background: rgba(74,107,255,.05);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  flex-shrink: 0;
}

.empty-plus {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 24px;
  color: #8a9bbf;
  line-height: 1;
}

.empty-label {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 12px;
  color: #8a9bbf;
}

/* 第 2 段: 出牌区 — flex 充满 */
.play-section {
  background: rgba(5,8,24,.5);
  display: flex;
  flex-direction: column;
  position: relative;
  min-height: 0;
}

/* 第 3 段: 手牌 */
.hand-section {
  background: rgba(10,20,56,.4);
  min-height: 0;
}

.hand-section-placeholder {
  background: rgba(5,8,24,.3);
}
</style>
