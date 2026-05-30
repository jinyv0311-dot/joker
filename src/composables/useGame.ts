// 游戏核心状态机 — PRD §3 + §4

import { reactive, ref, computed } from 'vue'
import { createDeck, shuffle, identifyHand, sortByRank, sortBySuit } from '../utils/cards'
import type { Card, HandTypeName } from '../utils/cards'
import { JOKER_LIBRARY, getCardChipsValues, getJokerFlyText } from '../utils/jokers'
import type { JokerDef } from '../utils/jokers'
import { findBestPlay } from '../utils/ai'
import { animMultiplier } from './useSettings'

// 盲注配置 — 锁定：PRD §3.1
export const BLINDS = [
  { name: '小盲注', target: 300, icon: '🔵', reward: 5 },
  { name: '中盲注', target: 500, icon: '🟡', reward: 5 },
  { name: '大盲注', target: 800, icon: '🔴', reward: 5 },
]

export type GameState = 'playing' | 'shop' | 'won' | 'lost'

// 飞字动画数据
export interface FlyText {
  id: string
  text: string
  x: number
  y: number
  color: string
  visible: boolean
}

// 出牌区显示的牌
export interface PlayedCardDisplay {
  card: Card
  highlighted: boolean
}

// 商店中每张 Joker 的状态
export interface ShopJokerState {
  joker: JokerDef
  sold: boolean
}

export function useGame() {
  const gameState = ref<GameState>('playing')
  const currentBlindIndex = ref(0)
  const blindScore = ref(0)
  const handsLeft = ref(4)
  const discardsLeft = ref(3)
  const gold = ref(0)
  const round = ref(1)

  const deck = ref<Card[]>([])
  const handCards = ref<Card[]>([])
  const ownedJokers = ref<JokerDef[]>([])

  // 出牌区显示
  const playedCards = ref<PlayedCardDisplay[]>([])
  const showPlayedArea = ref(false)
  const currentHandTypeName = ref<HandTypeName | ''>('')
  const currentChips = ref(0)
  const currentMult = ref(0)

  // 飞字
  const flyTexts = reactive<FlyText[]>([])
  let flyTextId = 0

  // 动画锁（出牌动画期间禁止操作）
  const animating = ref(false)

  // 商店状态
  const shopJokers = ref<ShopJokerState[]>([])
  const aiThinking = ref(false)
  const aiSuggestedJokerIdx = ref(-1)

  // 公式显示（出牌完毕后短暂显示）
  const showFormula = ref(false)
  const formulaChips = ref(0)
  const formulaMult = ref(0)
  const formulaScore = ref(0)

  const currentBlind = computed(() => BLINDS[currentBlindIndex.value])
  const selectedCards = computed(() => handCards.value.filter(c => c.selected))

  function genId() {
    return `ft-${flyTextId++}-${Date.now()}`
  }

  // 初始化/重新开始
  function initGame() {
    gameState.value = 'playing'
    currentBlindIndex.value = 0
    blindScore.value = 0
    handsLeft.value = 4
    discardsLeft.value = 3
    gold.value = 0
    round.value = 1
    ownedJokers.value = []
    playedCards.value = []
    showPlayedArea.value = false
    currentHandTypeName.value = ''
    currentChips.value = 0
    currentMult.value = 0
    showFormula.value = false
    animating.value = false
    aiSuggestedJokerIdx.value = -1

    const newDeck = shuffle(createDeck())
    deck.value = newDeck.slice(8)
    handCards.value = newDeck.slice(0, 8).map((c, i) => ({
      ...c,
      selected: false,
      dealing: true,
      dealDelay: i * 60,
    }))

    // 发牌动画结束后清除 dealing 标记
    setTimeout(() => {
      handCards.value = handCards.value.map(c => ({ ...c, dealing: false }))
    }, 8 * 60 + 400 + 50)
  }

  // 切换选中
  function toggleSelect(cardId: string) {
    if (animating.value) return
    const card = handCards.value.find(c => c.id === cardId)
    if (!card) return
    if (!card.selected && selectedCards.value.length >= 5) return // 已选 5 张不响应
    card.selected = !card.selected
  }

  // 弃牌
  function discard() {
    if (animating.value) return
    if (selectedCards.value.length === 0 || discardsLeft.value === 0) return
    const discardIds = new Set(selectedCards.value.map(c => c.id))
    handCards.value = handCards.value.filter(c => !discardIds.has(c.id))
    discardsLeft.value--
    drawCards(discardIds.size)
  }

  // 抽牌补满
  function drawCards(count: number) {
    const toDraw = Math.min(count, deck.value.length)
    if (toDraw === 0) return

    const newCards: Card[] = deck.value.slice(0, toDraw).map((c, i) => ({
      ...c,
      selected: false,
      dealing: true,
      dealDelay: i * 60,
    }))
    deck.value = deck.value.slice(toDraw)
    handCards.value = [...handCards.value, ...newCards]

    setTimeout(() => {
      handCards.value = handCards.value.map(c =>
        c.dealing ? { ...c, dealing: false } : c
      )
    }, toDraw * 60 + 400 + 50)
  }

  // 按点数排序
  function sortByRankAction() {
    if (animating.value) return
    const sorted = sortByRank(handCards.value)
    handCards.value = sorted
  }

  // 按花色排序
  function sortBySuitAction() {
    if (animating.value) return
    const sorted = sortBySuit(handCards.value)
    handCards.value = sorted
  }

  // 出牌主流程（完整 §5.1 时间线）
  async function handlePlay(_deckEl: HTMLElement | null, jokerEls: HTMLElement[]) {
    if (animating.value) return
    const selected = selectedCards.value
    if (selected.length === 0) return

    animating.value = true
    showFormula.value = false

    const handType = identifyHand(selected)
    const cardVals = getCardChipsValues(selected)

    // --- 步骤 1: 选中牌飞向出牌区（视觉上通过 CSS transition 实现）
    // 先把选中牌移到 playedCards 区域展示
    const playDisplayCards: PlayedCardDisplay[] = selected.map(c => ({
      card: { ...c, selected: false },
      highlighted: false,
    }))
    showPlayedArea.value = true
    playedCards.value = playDisplayCards

    // 从手牌中移除选中的牌
    const selectedIds = new Set(selected.map(c => c.id))
    handCards.value = handCards.value.filter(c => !selectedIds.has(c.id))

    const spd = animMultiplier()
    const delay = (ms: number) => new Promise<void>(r => setTimeout(r, ms * spd))

    // --- 步骤 2: 350ms 后显示牌型名 + 初始 chips/mult
    await delay(350)
    currentHandTypeName.value = handType.name
    currentChips.value = handType.chips
    currentMult.value = handType.mult

    // --- 步骤 3: 逐张高亮 + chips 飞字（每张 150ms）
    await delay(200)
    let runningChips = handType.chips
    for (let i = 0; i < playDisplayCards.length; i++) {
      await delay(150)
      playedCards.value[i].highlighted = true
      runningChips += cardVals[i]
      currentChips.value = runningChips

      // 飞字效果（简化：直接在页面上短暂显示）
      spawnFlyText(`+${cardVals[i]}`, '#4dd6ff')
    }

    // --- 步骤 4: 按 ownedJokers 顺序触发 Joker
    let chips = runningChips
    let mult = handType.mult
    const jokerTriggerFlags: boolean[] = []

    for (let j = 0; j < ownedJokers.value.length; j++) {
      const joker = ownedJokers.value[j]
      const prevChips = chips
      const prevMult = mult
      const [nc, nm] = joker.effect(chips, mult, selected, handType.name)
      const triggered = nc !== chips || nm !== mult

      jokerTriggerFlags.push(triggered)

      if (triggered) {
        await delay(300)
        chips = nc
        mult = nm
        currentChips.value = chips
        currentMult.value = mult

        // 飞字
        const flyInfo = getJokerFlyText(joker, selected, handType.name, prevChips, prevMult)
        if (flyInfo) {
          spawnFlyText(flyInfo.text, flyInfo.isChips ? '#4dd6ff' : '#ff8844')
        }

        // 通知外部 Joker 触发（通过 reactive 标记）
        jokerEls[j]?.classList.add('joker-triggered')
        setTimeout(() => jokerEls[j]?.classList.remove('joker-triggered'), 800 * spd)
      }
    }

    jokerTriggered.value = jokerTriggerFlags

    // --- 步骤 5: 公式爆出（停留 800ms）
    await delay(300)
    const finalScore = chips * mult
    formulaChips.value = chips
    formulaMult.value = mult
    formulaScore.value = finalScore
    showFormula.value = true

    // --- 步骤 6: blindScore 累加（RAF 数字插值 ≈600ms）
    await delay(200)
    const startScore = blindScore.value
    const targetScore = startScore + finalScore
    const duration = 600 * spd
    const startTime = performance.now()

    await new Promise<void>(resolve => {
      function tick(now: number) {
        const elapsed = now - startTime
        const t = Math.min(elapsed / duration, 1)
        blindScore.value = Math.round(startScore + (targetScore - startScore) * t)
        if (t < 1) {
          requestAnimationFrame(tick)
        } else {
          blindScore.value = targetScore
          resolve()
        }
      }
      requestAnimationFrame(tick)
    })

    handsLeft.value--

    // --- 步骤 7: 淡出出牌区，补牌
    await delay(800)
    showFormula.value = false
    showPlayedArea.value = false
    playedCards.value = []
    currentHandTypeName.value = ''
    currentChips.value = 0
    currentMult.value = 0
    jokerTriggered.value = []

    // 补牌（从牌堆飞入）
    drawCards(selected.length)
    await delay(selected.length * 60 + 400)

    // --- 判断通关 / 失败
    animating.value = false

    if (blindScore.value >= currentBlind.value.target) {
      // 通关奖励：$5 + 剩余手数 × $1
      const reward = 5 + handsLeft.value * 1
      gold.value += reward

      // §10.2 第5条：大盲注通关 → won，不进商店
      if (currentBlindIndex.value >= BLINDS.length - 1) {
        gameState.value = 'won'
      } else {
        enterShop()
      }
    } else if (handsLeft.value === 0) {
      gameState.value = 'lost'
    }
  }

  // Joker 触发状态（用于高亮动画）
  const jokerTriggered = ref<boolean[]>([])

  // 进入商店
  function enterShop() {
    gameState.value = 'shop'
    aiSuggestedJokerIdx.value = -1

    // 从 6 张候选库随机抽 3 张不重复
    const available = JOKER_LIBRARY.filter(
      j => !ownedJokers.value.find(o => o.id === j.id)
    )
    const shuffled = shuffle(available)
    shopJokers.value = shuffled.slice(0, 3).map(j => ({ joker: j, sold: false }))
  }

  // 商店购买
  function buyJoker(idx: number) {
    const item = shopJokers.value[idx]
    if (!item || item.sold) return
    if (gold.value < item.joker.price) return
    if (ownedJokers.value.length >= 5) return
    gold.value -= item.joker.price
    ownedJokers.value.push(item.joker)
    item.sold = true
  }

  // 商店跳过 / 进入下一关
  function skipShop() {
    currentBlindIndex.value++
    round.value++
    blindScore.value = 0
    handsLeft.value = 4
    discardsLeft.value = 3
    gameState.value = 'playing'
    aiSuggestedJokerIdx.value = -1

    // 发新手牌（牌堆重置）
    const newDeck = shuffle(createDeck())
    deck.value = newDeck.slice(8)
    handCards.value = newDeck.slice(0, 8).map((c, i) => ({
      ...c,
      selected: false,
      dealing: true,
      dealDelay: i * 60,
    }))
    setTimeout(() => {
      handCards.value = handCards.value.map(c => ({ ...c, dealing: false }))
    }, 8 * 60 + 400 + 50)
  }

  // AI 出牌
  async function aiPlay(deckEl: HTMLElement | null, jokerEls: HTMLElement[]) {
    if (animating.value || aiThinking.value) return
    aiThinking.value = true

    const spd = animMultiplier()
    await new Promise<void>(r => setTimeout(r, 800 * spd))

    const best = findBestPlay(handCards.value, ownedJokers.value)
    const bestIds = new Set(best.map(c => c.id))

    // 清除旧选中，设置新选中
    handCards.value = handCards.value.map(c => ({
      ...c,
      selected: bestIds.has(c.id),
    }))

    aiThinking.value = false

    await new Promise<void>(r => setTimeout(r, 200))
    await handlePlay(deckEl, jokerEls)
  }

  // AI 商店建议
  function aiShopSuggest() {
    const available = shopJokers.value
      .map((s, i) => ({ ...s, idx: i }))
      .filter(s => !s.sold && s.joker.price <= gold.value)

    if (available.length === 0) {
      aiSuggestedJokerIdx.value = -1
      return
    }

    // 按性价比：估算每 $1 增益
    let best = available[0]
    let bestRatio = 0

    for (const item of available) {
      const baseChips = 50
      const baseMult = 2
      const testCards = [
        { id: 'A♥', suit: '♥' as const, rank: 'A' as const, selected: false },
      ]
      const [nc, nm] = item.joker.effect(baseChips, baseMult, testCards, '高牌')
      const gain = (nc * nm - baseChips * baseMult) / item.joker.price
      if (gain > bestRatio) {
        bestRatio = gain
        best = item
      }
    }

    aiSuggestedJokerIdx.value = best.idx
  }

  // 飞字辅助
  function spawnFlyText(text: string, color: string) {
    const id = genId()
    flyTexts.push({ id, text, x: 50, y: 50, color, visible: true })
    setTimeout(() => {
      const idx = flyTexts.findIndex(f => f.id === id)
      if (idx !== -1) flyTexts.splice(idx, 1)
    }, 800)
  }

  return {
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
    flyTexts,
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
    BLINDS,
    initGame,
    toggleSelect,
    discard,
    sortByRankAction,
    sortBySuitAction,
    handlePlay,
    enterShop,
    buyJoker,
    skipShop,
    aiPlay,
    aiShopSuggest,
  }
}
