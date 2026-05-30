<template>
  <!-- 背景蒙层 -->
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-card">
      <h3 class="modal-title">设置</h3>

      <div class="settings-list">
        <!-- BGM 音量 -->
        <div class="setting-row">
          <label class="setting-label">BGM 音量</label>
          <input
            type="range"
            min="0"
            max="100"
            v-model.number="settings.bgmVolume"
            class="setting-slider"
            style="accent-color: #4dd6ff;"
          />
          <span class="setting-value">{{ settings.bgmVolume }}</span>
        </div>

        <!-- SFX 音量 -->
        <div class="setting-row">
          <label class="setting-label">SFX 音量</label>
          <input
            type="range"
            min="0"
            max="100"
            v-model.number="settings.sfxVolume"
            class="setting-slider"
            style="accent-color: #ff8844;"
          />
          <span class="setting-value">{{ settings.sfxVolume }}</span>
        </div>

        <!-- 动画速度 -->
        <div class="setting-row">
          <label class="setting-label">动画速度</label>
          <div class="radio-group">
            <button
              v-for="opt in speedOptions"
              :key="opt.value"
              class="radio-btn"
              :class="{ active: settings.animSpeed === opt.value }"
              @click="settings.animSpeed = opt.value"
            >
              {{ opt.label }}
            </button>
          </div>
        </div>

        <!-- 显示出牌公式预览 -->
        <div class="setting-row">
          <label class="setting-label">显示出牌公式预览</label>
          <div
            class="toggle"
            :class="{ on: settings.showFormulaPreview }"
            @click="settings.showFormulaPreview = !settings.showFormulaPreview"
          >
            <div class="toggle-knob"></div>
          </div>
        </div>
      </div>

      <!-- 关闭按钮 -->
      <button class="close-btn px-btn" @click="$emit('close')">关闭</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { settings } from '../composables/useSettings'
import type { AnimSpeed } from '../composables/useSettings'

defineEmits<{
  close: []
}>()

const speedOptions: { label: string; value: AnimSpeed }[] = [
  { label: '慢', value: 'slow' },
  { label: '普通', value: 'normal' },
  { label: '快', value: 'fast' },
]
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,.55);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
  backdrop-filter: blur(4px);
}

.modal-card {
  width: 600px;
  max-width: 95vw;
  min-height: 400px;
  background: linear-gradient(180deg, #1e3068 0%, #0a1438 100%);
  border: 2px solid #4a6bff;
  border-radius: 14px;
  padding: 28px 32px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  box-shadow: 0 12px 32px rgba(0,0,0,.6);
}

.modal-title {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 24px;
  font-weight: 800;
  color: #ffc857;
  margin: 0;
  text-align: center;
}

.settings-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
  flex: 1;
}

.setting-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.setting-label {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 14px;
  font-weight: 600;
  color: #c9d2e8;
  flex-shrink: 0;
}

.setting-slider {
  width: 160px;
  cursor: pointer;
}

.setting-value {
  font-family: 'VT323', monospace;
  font-size: 20px;
  color: #ffc857;
  min-width: 30px;
  text-align: right;
}

/* 动画速度 radio */
.radio-group {
  display: flex;
  gap: 6px;
}

.radio-btn {
  padding: 5px 14px;
  border-radius: 6px;
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 13px;
  font-weight: 600;
  background: rgba(74,107,255,.15);
  border: 1px solid rgba(74,107,255,.3);
  color: #8a9bbf;
  cursor: pointer;
  transition: all 0.15s;
}

.radio-btn.active {
  background: #4a6bff;
  color: #fff;
  border-color: #4a6bff;
}

.radio-btn:hover:not(.active) {
  background: rgba(74,107,255,.25);
  color: #c9d2e8;
}

/* Toggle 开关 */
.toggle {
  width: 44px;
  height: 24px;
  background: rgba(74,107,255,.2);
  border: 1px solid rgba(74,107,255,.4);
  border-radius: 12px;
  position: relative;
  cursor: pointer;
  transition: background 0.2s;
  flex-shrink: 0;
}

.toggle.on {
  background: #4a6bff;
  border-color: #4a6bff;
}

.toggle-knob {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 18px;
  height: 18px;
  background: #fff;
  border-radius: 50%;
  transition: transform 0.2s;
}

.toggle.on .toggle-knob {
  transform: translateX(20px);
}

/* 关闭按钮 */
.px-btn {
  min-height: 44px;
  padding: 10px 28px;
  border-radius: 10px;
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 1px;
  text-shadow: 0 1px 2px rgba(0,0,0,.45);
  border: 2px solid rgba(0,0,0,.35);
  transition: all 0.15s ease;
  cursor: pointer;
  color: #fff;
  align-self: center;
}

.px-btn:hover {
  transform: translateY(-2px);
  filter: brightness(1.1) saturate(1.15);
}

.px-btn:active {
  transform: translateY(2px);
  filter: brightness(0.92);
}

.close-btn {
  background: linear-gradient(180deg, #818cf8 0%, #6366f1 50%, #4338ca 100%);
  box-shadow: 0 4px 0 #312e81, inset 0 1px 0 rgba(255,255,255,.3);
}
</style>
