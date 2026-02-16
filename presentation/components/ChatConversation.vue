<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  messages: { type: Array, required: true },
  compact: { type: Boolean, default: false },
  step: { type: Number, default: 999 }
})
</script>

<template>
  <div :class="['chat-container', { compact }]">
    <div
      v-for="(msg, idx) in messages"
      :key="idx"
      v-show="idx < step"
      :class="['chat-row', msg.role]"
    >
      <div :class="['chat-avatar', msg.role]">
        <span v-if="msg.role === 'user'">👤</span>
        <span v-else-if="msg.role === 'tool'">🔧</span>
        <span v-else>🤖</span>
      </div>
      <div :class="['chat-bubble', msg.role]">
        <div v-if="msg.label" class="chat-label">{{ msg.label }}</div>
        <div class="chat-text" v-html="msg.text"></div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.chat-container {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 400px;
  overflow-y: auto;
  padding: 4px 0;
}
.chat-container.compact { gap: 6px; max-height: 340px; }
.chat-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}
.chat-row.user { flex-direction: row-reverse; }
.chat-avatar {
  width: 28px; height: 28px;
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: 14px;
  flex-shrink: 0;
}
.chat-avatar.user { background: #2563eb; }
.chat-avatar.ai { background: #FC4C02; }
.chat-avatar.tool { background: #4F5965; }
.chat-bubble {
  max-width: 75%;
  padding: 8px 12px;
  border-radius: 12px;
  font-size: 12px;
  line-height: 1.45;
}
.compact .chat-bubble { font-size: 11px; padding: 6px 10px; }
.chat-bubble.user {
  background: #1e40af;
  color: #fff;
  border-bottom-right-radius: 4px;
}
.chat-bubble.ai {
  background: #1a2332;
  color: #e5e7eb;
  border-bottom-left-radius: 4px;
  border: 1px solid #374151;
}
.chat-bubble.tool {
  background: #1a2332;
  color: #9ca3af;
  border-bottom-left-radius: 4px;
  border: 1px solid #4F5965;
  font-family: monospace;
  font-size: 10px;
}
.compact .chat-bubble.tool { font-size: 9px; }
.chat-label {
  font-size: 9px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  opacity: 0.6;
  margin-bottom: 2px;
}
</style>
