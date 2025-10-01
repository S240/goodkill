<script setup lang="ts">
import { ref, onBeforeUnmount } from 'vue'
import Icon from '/@/components/common/Icon.vue'

const props = defineProps<{ sending: boolean }>()
const emit = defineEmits<{
  (e: 'send', text: string): void
  (e: 'send-audio', payload: { dataUrl: string; duration: number }): void
}>()

// 文本输入仍保留（可与语音消息混合）
const text = ref('')

// 录音相关
const audioSupported = ref<boolean>(!!navigator.mediaDevices?.getUserMedia)
const recording = ref(false)
const errorMsg = ref('')
const devLog = ref<string[]>([])
let mediaStream: MediaStream | null = null
let mediaRecorder: MediaRecorder | null = null
let chunks: BlobPart[] = []
let startTime = 0

function log(msg: string) {
  devLog.value.push(`${new Date().toLocaleTimeString()} ${msg}`)
  if (devLog.value.length > 80) devLog.value.shift()
  // eslint-disable-next-line no-console
  console.debug('[Audio]', msg)
}

function sendText() {
  if (!text.value.trim() || props.sending) return
  emit('send', text.value.trim())
  text.value = ''
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    sendText()
  }
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const fr = new FileReader()
    fr.onload = () => resolve(fr.result as string)
    fr.onerror = reject
    fr.readAsDataURL(blob)
  })
}

async function startRecord() {
  if (recording.value) return
  errorMsg.value = ''
  try {
    mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true })
    const mime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus' : 'audio/webm'
    mediaRecorder = new MediaRecorder(mediaStream, { mimeType: mime })
    chunks = []
    mediaRecorder.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data) }
    mediaRecorder.onstop = async () => {
      try {
        const blob = new Blob(chunks, { type: mediaRecorder?.mimeType || 'audio/webm' })
        const duration = (Date.now() - startTime) / 1000
        const dataUrl = await blobToDataUrl(blob)
        emit('send-audio', { dataUrl, duration: parseFloat(duration.toFixed(2)) })
        log(`audio emitted size=${blob.size}`)
      } catch (e:any) {
        errorMsg.value = e?.message || '音频处理失败'
      } finally {
        cleanupStream()
      }
    }
    mediaRecorder.start()
    startTime = Date.now()
    recording.value = true
    log('record start')
  } catch (e:any) {
    errorMsg.value = e?.message || '无法访问麦克风'
    cleanupStream()
  }
}

function stopRecord() {
  if (!recording.value) return
  try { mediaRecorder?.stop() } catch {}
  recording.value = false
  log('record stop')
}

function toggleRecord() {
  if (!audioSupported.value) return
  if (recording.value) {
    stopRecord()
  } else {
    startRecord()
  }
}

function cleanupStream() {
  mediaRecorder = null
  if (mediaStream) {
    mediaStream.getTracks().forEach(t => t.stop())
    mediaStream = null
  }
}

onBeforeUnmount(() => { if (recording.value) stopRecord(); cleanupStream() })
</script>

<template>
  <div class="border-t border-gray-200 pt-4">
    <div class="flex gap-3 items-end">
      <div class="flex-1 flex flex-col gap-1">
        <textarea v-model="text" @keydown="onKey" rows="1"
                  placeholder="输入文字或直接用左侧按钮录音发送，Enter 发送文字，Shift+Enter 换行"
                  class="flex-1 resize-none rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 px-3 py-2 text-sm leading-relaxed"/>
        <div class="flex items-center gap-3 min-h-[18px]">
          <div v-if="errorMsg" class="text-[11px] text-red-500 px-1">{{ errorMsg }}</div>
        </div>
        <div class="flex items-center gap-2 mt-1 text-[11px] text-gray-500">
          <span class="flex items-center gap-1" v-if="audioSupported">
            <Icon name="microphone" class="w-3 h-3" /> 浏览器支持音频录制
          </span>
          <span v-else class="text-gray-400">浏览器不支持音频录制</span>
          <span v-if="recording" class="text-red-500 animate-pulse">录音中...</span>
        </div>
      </div>
      <div class="flex flex-col gap-2 w-14">
  <button @click="toggleRecord" :disabled="!audioSupported"
    class="w-12 h-10 rounded-lg border flex items-center justify-center text-gray-600 hover:bg-gray-50 transition disabled:opacity-40"
    :class="recording ? 'border-red-300 bg-red-50 text-red-600 animate-pulse' : 'border-gray-300'"
    aria-label="录音发送">
    <Icon :name="recording ? 'stop' : 'microphone'" class="w-5 h-5" />
  </button>
  <button @click="sendText" :disabled="sending || !text.trim()"
    class="w-12 h-10 rounded-lg bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium hover:bg-indigo-500 transition flex items-center justify-center"
    aria-label="发送">
    <Icon name="send" class="w-5 h-5" />
  </button>
      </div>
    </div>
    <details class="mt-2 text-[11px] text-gray-400 select-text" v-if="devLog.length">
      <summary class="cursor-pointer hover:text-gray-500">音频调试日志 ({{ devLog.length }})</summary>
      <ul class="mt-1 space-y-0.5 max-h-32 overflow-y-auto pr-1">
        <li v-for="(l,i) in devLog" :key="i" class="font-mono truncate">{{ l }}</li>
      </ul>
    </details>
  </div>
</template>

<style scoped>
textarea { min-height: 44px; max-height: 160px; }
</style>