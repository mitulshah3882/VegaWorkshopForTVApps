<script setup>
defineProps({
  before: { type: String, required: true },
  after: { type: String, required: true },
  beforeLabel: { type: String, default: 'Before' },
  afterLabel: { type: String, default: 'After' }
})
</script>

<template>
  <div class="ba-container">
    <div class="ba-panel before">
      <div class="ba-label">{{ beforeLabel }}</div>
      <div class="ba-content" v-html="before"></div>
    </div>
    <div class="ba-arrow">→</div>
    <div class="ba-panel after" v-click>
      <div class="ba-label">{{ afterLabel }}</div>
      <div class="ba-content" v-html="after"></div>
    </div>
  </div>
</template>

<style scoped>
.ba-container {
  display: flex;
  align-items: stretch;
  gap: 16px;
  margin-top: 16px;
}
.ba-panel {
  flex: 1;
  background: #1a2332;
  border-radius: 12px;
  padding: 16px;
  border: 1px solid #374151;
}
.ba-panel.before { border-left: 3px solid #ef4444; }
.ba-panel.after { border-left: 3px solid #22c55e; }
.ba-label {
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  margin-bottom: 8px;
  font-weight: 700;
}
.before .ba-label { color: #ef4444; }
.after .ba-label { color: #22c55e; }
.ba-content { font-size: 13px; line-height: 1.6; color: #d1d5db; }
.ba-arrow {
  display: flex;
  align-items: center;
  font-size: 28px;
  color: #FC4C02;
  flex-shrink: 0;
}
</style>
