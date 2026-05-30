// 牌型定义与识别逻辑

export type Suit = '♠' | '♥' | '♦' | '♣'
export type Rank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K'

export interface Card {
  id: string
  suit: Suit
  rank: Rank
  selected: boolean
  // 发牌动画用：是否正在飞入
  dealing?: boolean
  dealDelay?: number
}

export type HandTypeName =
  | '同花顺'
  | '四条'
  | '葫芦'
  | '同花'
  | '顺子'
  | '三条'
  | '两对'
  | '对子'
  | '高牌'

export interface HandType {
  name: HandTypeName
  chips: number
  mult: number
}

// 数值锁定：PRD §3 表格
export const HAND_TYPES: Record<HandTypeName, HandType> = {
  '同花顺': { name: '同花顺', chips: 100, mult: 8 },
  '四条':   { name: '四条',   chips: 60,  mult: 7 },
  '葫芦':   { name: '葫芦',   chips: 40,  mult: 4 },
  '同花':   { name: '同花',   chips: 35,  mult: 4 },
  '顺子':   { name: '顺子',   chips: 30,  mult: 4 },
  '三条':   { name: '三条',   chips: 30,  mult: 3 },
  '两对':   { name: '两对',   chips: 20,  mult: 2 },
  '对子':   { name: '对子',   chips: 10,  mult: 2 },
  '高牌':   { name: '高牌',   chips: 5,   mult: 1 },
}

// A=11, J/Q/K=10, 其余取数字 — 锁定
export function cardValue(rank: Rank): number {
  if (rank === 'A') return 11
  if (rank === 'J' || rank === 'Q' || rank === 'K') return 10
  return parseInt(rank, 10)
}

// 点数排序用的顺序值
function rankOrder(rank: Rank): number {
  const order: Record<Rank, number> = {
    'A': 14, 'K': 13, 'Q': 12, 'J': 11,
    '10': 10, '9': 9, '8': 8, '7': 7,
    '6': 6, '5': 5, '4': 4, '3': 3, '2': 2,
  }
  return order[rank]
}

// 判断是否为顺子（含 A-2-3-4-5 和 10-J-Q-K-A）
function isStraight(ranks: Rank[]): boolean {
  if (ranks.length !== 5) return false
  const orders = ranks.map(rankOrder).sort((a, b) => a - b)
  // 普通顺子
  const normal = orders[4] - orders[0] === 4 && new Set(orders).size === 5
  if (normal) return true
  // A-2-3-4-5 低顺：orders sorted => [2,3,4,5,14]
  const lowAce = JSON.stringify(orders) === JSON.stringify([2, 3, 4, 5, 14])
  return lowAce
}

export function identifyHand(cards: Card[]): HandType {
  if (cards.length === 0) return HAND_TYPES['高牌']

  const suits = cards.map(c => c.suit)
  const ranks = cards.map(c => c.rank)
  const isFlush = new Set(suits).size === 1

  // 计算每个点数出现次数
  const rankCount: Record<string, number> = {}
  for (const r of ranks) rankCount[r] = (rankCount[r] ?? 0) + 1
  const counts = Object.values(rankCount).sort((a, b) => b - a)

  if (cards.length === 5) {
    if (isFlush && isStraight(ranks)) return HAND_TYPES['同花顺']
    if (counts[0] === 4) return HAND_TYPES['四条']
    if (counts[0] === 3 && counts[1] === 2) return HAND_TYPES['葫芦']
    if (isFlush) return HAND_TYPES['同花']
    if (isStraight(ranks)) return HAND_TYPES['顺子']
  }

  if (counts[0] === 3) return HAND_TYPES['三条']
  if (counts[0] === 2 && counts[1] === 2) return HAND_TYPES['两对']
  if (counts[0] === 2) return HAND_TYPES['对子']
  return HAND_TYPES['高牌']
}

// 生成标准 52 张牌
export function createDeck(): Card[] {
  const suits: Suit[] = ['♠', '♥', '♦', '♣']
  const ranks: Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']
  const deck: Card[] = []
  for (const suit of suits) {
    for (const rank of ranks) {
      deck.push({ id: `${suit}${rank}`, suit, rank, selected: false })
    }
  }
  return deck
}

// 洗牌
export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// 按点数排序（从大到小）
export function sortByRank(cards: Card[]): Card[] {
  return [...cards].sort((a, b) => rankOrder(b.rank) - rankOrder(a.rank))
}

// 按花色排序（♠♥♦♣ 内各自按点数）
export function sortBySuit(cards: Card[]): Card[] {
  const suitOrder: Record<Suit, number> = { '♠': 0, '♥': 1, '♦': 2, '♣': 3 }
  return [...cards].sort((a, b) => {
    const sd = suitOrder[a.suit] - suitOrder[b.suit]
    if (sd !== 0) return sd
    return rankOrder(b.rank) - rankOrder(a.rank)
  })
}
