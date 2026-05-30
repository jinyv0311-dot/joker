// Joker 定义与触发逻辑 — 数值锁定：PRD §2.1

import type { Card } from './cards'
import { cardValue } from './cards'

export type JokerRarity = '普通' | '稀有' | '传说'

export interface JokerDef {
  id: string
  name: string
  rarity: JokerRarity
  price: number
  art: string
  description: string
  // 触发效果：修改 chips 和 mult，返回 [newChips, newMult]
  effect: (chips: number, mult: number, playedCards: Card[], handTypeName: string) => [number, number]
}

// 稀有度对应描边颜色 — 锁定
export const RARITY_COLORS: Record<JokerRarity, string> = {
  '普通': '#6cb4d3',
  '稀有': '#e34b6f',
  '传说': '#b577ff',
}

// 6 张 Joker 候选库 — 字段+数值全部锁定：PRD §2.1
export const JOKER_LIBRARY: JokerDef[] = [
  {
    id: 'jester',
    name: '小丑',
    rarity: '普通',
    price: 3,
    art: '🃏',
    description: '每手 +4 倍率',
    effect: (chips, mult) => [chips, mult + 4],
  },
  {
    id: 'scholar',
    name: '学者',
    rarity: '普通',
    price: 3,
    art: '📖',
    description: '打出的牌每张 A：+4 倍率',
    effect: (chips, mult, playedCards) => {
      const aceCount = playedCards.filter(c => c.rank === 'A').length
      return [chips, mult + aceCount * 4]
    },
  },
  {
    id: 'heart_collector',
    name: '红心收藏家',
    rarity: '稀有',
    price: 5,
    art: '❤️',
    description: '打出的牌里含 ♥ 时，倍率 ×4',
    effect: (chips, mult, playedCards) => {
      const hasHeart = playedCards.some(c => c.suit === '♥')
      return hasHeart ? [chips, mult * 4] : [chips, mult]
    },
  },
  {
    id: 'club_lover',
    name: '梅花爱好者',
    rarity: '稀有',
    price: 5,
    art: '♣',
    description: '打出的牌里含 ♣ 时，倍率 ×4',
    effect: (chips, mult, playedCards) => {
      const hasClub = playedCards.some(c => c.suit === '♣')
      return hasClub ? [chips, mult * 4] : [chips, mult]
    },
  },
  {
    id: 'royal_headliner',
    name: '皇家头牌',
    rarity: '稀有',
    price: 5,
    art: '👑',
    description: '打出的牌里含 J/Q/K 时，倍率 ×10',
    effect: (chips, mult, playedCards) => {
      const hasFaceCard = playedCards.some(c => c.rank === 'J' || c.rank === 'Q' || c.rank === 'K')
      return hasFaceCard ? [chips, mult * 10] : [chips, mult]
    },
  },
  {
    id: 'straight_flush_master',
    name: '同花顺大师',
    rarity: '传说',
    price: 8,
    art: '🔥',
    description: '打出同花顺时 +50 倍率',
    effect: (chips, mult, _playedCards, handTypeName) => {
      return handTypeName === '同花顺' ? [chips, mult + 50] : [chips, mult]
    },
  },
]

// 计算出牌最终得分（含 Joker 依次触发）
export function calcScore(
  handChips: number,
  handMult: number,
  playedCards: Card[],
  handTypeName: string,
  ownedJokers: JokerDef[]
): { finalChips: number; finalMult: number; score: number; jokerTriggers: boolean[] } {
  let chips = handChips
  let mult = handMult

  // 加每张牌的点数到 chips
  for (const c of playedCards) {
    chips += cardValue(c.rank)
  }

  const jokerTriggers: boolean[] = []

  // 按 ownedJokers 顺序依次触发
  for (const joker of ownedJokers) {
    const [newChips, newMult] = joker.effect(chips, mult, playedCards, handTypeName)
    const triggered = newChips !== chips || newMult !== mult
    jokerTriggers.push(triggered)
    chips = newChips
    mult = newMult
  }

  return { finalChips: chips, finalMult: mult, score: chips * mult, jokerTriggers }
}

// 生成每张牌的 chips 飞字数值
export function getCardChipsValues(playedCards: Card[]): number[] {
  return playedCards.map(c => cardValue(c.rank))
}

// 生成每个 Joker 的飞字描述（用于动画）
export function getJokerFlyText(
  joker: JokerDef,
  playedCards: Card[],
  handTypeName: string,
  chipsBeforeTrigger: number,
  multBeforeTrigger: number
): { text: string; isChips: boolean } | null {
  const [newChips, newMult] = joker.effect(chipsBeforeTrigger, multBeforeTrigger, playedCards, handTypeName)
  if (newChips !== chipsBeforeTrigger) {
    return { text: `+${newChips - chipsBeforeTrigger}`, isChips: true }
  }
  if (newMult !== multBeforeTrigger) {
    if (joker.id === 'heart_collector' || joker.id === 'club_lover' || joker.id === 'royal_headliner') {
      return { text: `×${newMult / multBeforeTrigger}`, isChips: false }
    }
    return { text: `+${newMult - multBeforeTrigger}`, isChips: false }
  }
  return null
}
