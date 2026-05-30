// 设置面板状态，持久化到 localStorage — PRD §5.4

import { reactive, watch } from 'vue'

export type AnimSpeed = 'slow' | 'normal' | 'fast'

export interface Settings {
  bgmVolume: number      // 0-100, 默认50
  sfxVolume: number      // 0-100, 默认70
  animSpeed: AnimSpeed   // 慢/普通/快, 默认普通
  showFormulaPreview: boolean  // 显示出牌公式预览, 默认true
}

const LS_KEY = 'balatro.settings'

function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(LS_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<Settings>
      return {
        bgmVolume: parsed.bgmVolume ?? 50,
        sfxVolume: parsed.sfxVolume ?? 70,
        animSpeed: parsed.animSpeed ?? 'normal',
        showFormulaPreview: parsed.showFormulaPreview ?? true,
      }
    }
  } catch {
    // 读取失败时使用默认值
  }
  return { bgmVolume: 50, sfxVolume: 70, animSpeed: 'normal', showFormulaPreview: true }
}

export const settings = reactive<Settings>(loadSettings())

// 监听变化自动存储
watch(
  () => ({ ...settings }),
  (val) => {
    localStorage.setItem(LS_KEY, JSON.stringify(val))
  },
  { deep: true }
)

// 动画速度倍率 — PRD §5.4 锁定
export function animMultiplier(): number {
  if (settings.animSpeed === 'slow') return 1.5
  if (settings.animSpeed === 'fast') return 0.6
  return 1.0
}
