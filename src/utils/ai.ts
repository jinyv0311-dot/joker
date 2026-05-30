// AI 出牌：本地启发式枚举 — PRD §5.5

import type { Card } from './cards'
import type { JokerDef } from './jokers'
import { identifyHand, cardValue } from './cards'

// 生成所有 k 选 r 的子集索引
function combinations(n: number, r: number): number[][] {
  const result: number[][] = []
  const combo: number[] = []

  function recurse(start: number, depth: number) {
    if (depth === r) {
      result.push([...combo])
      return
    }
    for (let i = start; i < n - (r - depth - 1); i++) {
      combo.push(i)
      recurse(i + 1, depth + 1)
    }
  }

  recurse(0, 0)
  return result
}

// 模拟一组牌的最终得分（不含动画副作用）
function simulateScore(subset: Card[], ownedJokers: JokerDef[]): number {
  const handType = identifyHand(subset)
  let chips = handType.chips
  let mult = handType.mult

  for (const c of subset) chips += cardValue(c.rank)

  for (const joker of ownedJokers) {
    const [nc, nm] = joker.effect(chips, mult, subset, handType.name)
    chips = nc
    mult = nm
  }

  return chips * mult
}

// 枚举 C(n,1..5) 所有子集，返回得分最高的那组
export function findBestPlay(handCards: Card[], ownedJokers: JokerDef[]): Card[] {
  // 手牌 ≤5 张时直接全选 — PRD §5.5 降级策略
  if (handCards.length <= 5) return handCards

  let bestCards: Card[] = handCards.slice(0, 1)
  let bestScore = -Infinity

  for (let r = 1; r <= 5; r++) {
    const combos = combinations(handCards.length, r)
    for (const indices of combos) {
      const subset = indices.map(i => handCards[i])
      const score = simulateScore(subset, ownedJokers)
      if (score > bestScore) {
        bestScore = score
        bestCards = subset
      }
    }
  }

  return bestCards
}

// AI 商店建议：返回性价比最高的 Joker 索引（每 $1 单位增益最高）
export function findBestShopJoker(
  shopJokers: JokerDef[],
  _ownedJokers: JokerDef[],
  gold: number
): number {
  // 用一组测试牌估算每个 Joker 的增益（简单基准：5张随机高牌）
  let bestIdx = -1
  let bestRatio = -Infinity

  for (let i = 0; i < shopJokers.length; i++) {
    const joker = shopJokers[i]
    if (joker.price > gold) continue

    // 估算加上此 Joker 后的期望增益：以 +mult 估算（简化）
    // 直接用 effect 在基准场景下求增益
    const baseChips = 50
    const baseMult = 2
    const testCards: Card[] = [
      { id: 'A♥', suit: '♥', rank: 'A', selected: false },
      { id: 'K♠', suit: '♠', rank: 'K', selected: false },
      { id: '♣5', suit: '♣', rank: '5', selected: false },
      { id: '♦7', suit: '♦', rank: '7', selected: false },
    ]
    const [newC, newM] = joker.effect(baseChips, baseMult, testCards, '高牌')
    const baseScore = baseChips * baseMult
    const newScore = newC * newM
    const gain = (newScore - baseScore) / joker.price
    if (gain > bestRatio) {
      bestRatio = gain
      bestIdx = i
    }
  }

  // 如果都买不起，返回 -1
  return bestIdx
}
