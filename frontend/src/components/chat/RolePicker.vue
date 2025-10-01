<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { ChatRole } from '/@/types/chat'
import Icon from '/@/components/common/Icon.vue'

const props = defineProps<{ roles: ChatRole[]; modelValue?: string | null }>()
const emit = defineEmits<{ (e: 'update:modelValue', v: string | null): void }>()

const keyword = ref('')

const filtered = computed(() => {
  if (!keyword.value.trim()) return props.roles
  const k = keyword.value.trim().toLowerCase()
  return props.roles.filter(r => r.name.toLowerCase().includes(k) || r.description.toLowerCase().includes(k))
})

function pick(id: string) { emit('update:modelValue', id) }
function clear() { emit('update:modelValue', null) }

const activeId = computed(() => props.modelValue || null)

watch(() => props.modelValue, () => {/* reactive passthrough */})
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center gap-3">
      <div class="relative flex-1">
        <input v-model="keyword" type="text" placeholder="搜索角色 (名称/描述)" class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40" />
        <Icon name="search" class="w-3.5 h-3.5 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" />
      </div>
      <button v-if="activeId" @click="clear" class="px-3 py-2 text-xs rounded-md bg-gray-100 hover:bg-gray-200 text-gray-600">清除</button>
    </div>
    <div class="grid sm:grid-cols-2 md:grid-cols-3 gap-4 max-h-72 overflow-y-auto pr-1">
      <button v-for="r in filtered" :key="r.id" @click="pick(r.id)"
              class="text-left rounded-lg border p-4 group relative transition text-xs leading-relaxed hover:border-indigo-400"
              :class="r.id === activeId ? 'border-indigo-500 bg-indigo-50 shadow-sm' : 'border-gray-200 bg-white'">
        <div class="flex items-center gap-2 mb-1 font-medium text-gray-700 text-[13px]">
          <span class="text-base">{{ r.emoji }}</span>
          <span>{{ r.name }}</span>
        </div>
        <p class="text-[11px] text-gray-500 line-clamp-3">{{ r.description }}</p>
        <Icon v-if="r.id === activeId" name="check" class="w-4 h-4 text-indigo-600 absolute top-2 right-2" />
      </button>
      <div v-if="!filtered.length" class="col-span-full text-center py-6 text-[11px] text-gray-400">未找到匹配角色</div>
    </div>
  </div>
</template>

<style scoped>
.line-clamp-3 { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; line-clamp:3; }
</style>