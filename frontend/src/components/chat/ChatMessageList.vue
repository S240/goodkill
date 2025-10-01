<script setup lang="ts">
import { onUpdated, ref, watch, nextTick } from 'vue'
import type { ChatMessage } from '/@/types/chat'

const props = defineProps<{
  messages: ChatMessage[]
  loading?: boolean
}>()

const listRef = ref<HTMLDivElement | null>(null)

function scrollToBottom(smooth = true) {
  if (!listRef.value) return
  const el = listRef.value
  if (smooth) {
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  } else {
    el.scrollTop = el.scrollHeight
  }
}

watch(() => props.messages.length, () => nextTick(() => scrollToBottom()))
onUpdated(() => scrollToBottom(false))
</script>

<template>
  <div ref="listRef" class="flex-1 overflow-y-auto space-y-4 pr-2">
    <div v-for="m in messages" :key="m.id" class="flex items-start gap-3 group"
         :class="m.role === 'user' ? 'flex-row' : 'flex-row-reverse'">
      <div class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium select-none"
           :class="m.role === 'user' ? 'bg-indigo-500 text-white' : 'bg-gray-200 text-gray-700'">
        {{ m.role === 'user' ? '我' : 'AI' }}
      </div>
      <div class="max-w-[70%] rounded-xl px-4 py-2 text-sm leading-relaxed break-words"
           :class="m.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-800'">
        <div v-if="m.error" class="text-red-500 mb-1 text-xs font-medium">{{ m.error }}</div>
        <template v-if="m.audioUrl">
          <div class="flex flex-col gap-1">
            <audio :src="m.audioUrl" controls class="w-56" />
            <div class="text-[11px] opacity-80">语音消息 ({{ m.audioDuration ? m.audioDuration + 's' : '未知时长' }})</div>
            <div v-if="m.content" class="text-[11px] opacity-70 mt-1 whitespace-pre-wrap">{{ m.content }}</div>
          </div>
        </template>
        <template v-else>
          <div class="whitespace-pre-wrap">{{ m.content }}</div>
        </template>
      </div>
    </div>

    <div v-if="loading" class="flex gap-2 items-center text-xs text-gray-500">
      <span class="w-2 h-2 rounded-full bg-gray-400 animate-pulse"></span>
      <span>AI 正在思考...</span>
    </div>
  </div>
</template>

<style scoped>
</style>