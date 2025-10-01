<script setup lang="ts">
// 通用 SVG 图标组件，替换原 FontAwesome 使用
// name 支持：plus | chat | microphone | stop | send | chevron-left | warning | logout | minus | astronaut | search | check
const props = defineProps<{ name: string; size?: number }>()
const size = props.size || 16
</script>

<template>
  <!-- 每个图标保持 stroke 风格，颜色继承父元素 text-* -->
  <svg v-if="props.name === 'plus'" :width="size" :height="size" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M12 5v14M5 12h14" />
  </svg>
  <svg v-else-if="props.name === 'chat'" :width="size" :height="size" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H8.2a2 2 0 0 0-1.2.4L4 19V5Z" />
  </svg>
  <svg v-else-if="props.name === 'microphone'" :width="size" :height="size" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M12 15a4 4 0 0 0 4-4V8a4 4 0 1 0-8 0v3a4 4 0 0 0 4 4Z" />
    <path d="M5 11v2a7 7 0 0 0 14 0v-2" />
    <path d="M12 22v-3" />
  </svg>
  <svg v-else-if="props.name === 'stop'" :width="size" :height="size" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <rect x="6" y="6" width="12" height="12" rx="2" />
  </svg>
  <svg v-else-if="props.name === 'send'" :width="size" :height="size" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M4 12 20 4 13 20 11 13 4 12Z" />
  </svg>
  <svg v-else-if="props.name === 'chevron-left'" :width="size" :height="size" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M15 6 9 12l6 6" />
  </svg>
  <svg v-else-if="props.name === 'warning'" :width="size" :height="size" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M12 3 21 19H3L12 3Z" />
    <path d="M12 9v4" />
    <path d="M12 17h.01" />
  </svg>
  <svg v-else-if="props.name === 'logout'" :width="size" :height="size" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M4 5h8v14H4z" />
    <path d="M16 12H8" />
    <path d="M16 9V7l5 5-5 5v-2" />
  </svg>
  <svg v-else-if="props.name === 'minus'" :width="size" :height="size" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M5 12h14" />
  </svg>
  <svg v-else-if="props.name === 'astronaut'" :width="size" :height="size" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21a8 8 0 0 1 16 0" />
    <circle cx="5" cy="5" r="2" />
  </svg>
  <svg v-else-if="props.name === 'search'" :width="size" :height="size" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="11" cy="11" r="6" />
    <path d="m17 17 4 4" />
  </svg>
  <svg v-else-if="props.name === 'check'" :width="size" :height="size" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M5 13l4 4L19 7" />
  </svg>
  <svg v-else :width="size" :height="size" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="opacity-40" aria-hidden="true">
    <path d="M12 5v14M5 12h14" />
  </svg>
</template>

<style scoped>
svg { display: inline-block; }
</style>
