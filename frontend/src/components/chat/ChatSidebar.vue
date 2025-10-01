<script setup lang="ts">
import type { ChatSession } from '/@/types/chat'
import Icon from '/@/components/common/Icon.vue'

defineProps<{
  sessions: ChatSession[]
  activeId?: string | null
}>()
const emit = defineEmits<{
  (e: 'new'): void
  (e: 'open', id: string): void
}>()
</script>

<template>
  <aside class="w-60 shrink-0 h-full flex flex-col border-r border-gray-200 bg-white/80 backdrop-blur">
    <div class="p-4 border-b border-gray-100">
      <button @click="emit('new')" class="w-full px-3 py-2 rounded-md bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-500 transition flex items-center gap-2 justify-center">
        <Icon name="plus" class="w-4 h-4" /> 新建会话
      </button>
    </div>
    <div class="flex-1 overflow-y-auto p-2 space-y-1">
      <div v-if="!sessions.length" class="text-center text-xs text-gray-400 py-6">暂无会话</div>
      <button v-for="s in sessions" :key="s.id" @click="emit('open', s.id)"
              class="w-full text-left px-3 py-2 rounded-lg text-xs flex items-start gap-2 hover:bg-gray-100 group"
              :class="s.id === activeId ? 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-100' : 'text-gray-700'">
        <Icon name="chat" class="w-4 h-4 mt-0.5 text-gray-400 group-hover:text-gray-500" />
        <span class="line-clamp-2 leading-snug">{{ s.title || '未命名会话' }}</span>
      </button>
    </div>
  </aside>
</template>

<style scoped>
</style>