<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import ChatMessageList from '/@/components/chat/ChatMessageList.vue'
import ChatInput from '/@/components/chat/ChatInput.vue'
import type { ChatSession, ChatMessage } from '/@/types/chat'
import { fetchRole } from '/@/api/roles'
import type { ChatRole } from '/@/types/chat'
import Icon from '/@/components/common/Icon.vue'

const router = useRouter()
const route = useRoute()

// 简单本地会话状态（可替换为 Pinia/后端持久化）
const sessions = ref<ChatSession[]>([]) // 每个角色只保留一个会话
const activeId = ref<string | null>(null)
const sending = ref(false)

const activeSession = computed(() => sessions.value.find(s => s.id === activeId.value) || null)
const role = ref<ChatRole | null>(null)
const loadingRole = ref(false)
const roleError = ref('')
const showConfirmNew = ref(false)
const pendingInitial = ref<string | undefined>(undefined)

function persistSessions() {
  try {
    if (role.value?.id) {
      localStorage.setItem(`chat_sessions_${role.value.id}`, JSON.stringify(sessions.value))
    }
  } catch {}
}

function loadPersisted(roleId: string) {
  try {
    const raw = localStorage.getItem(`chat_sessions_${roleId}`)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        // 只恢复第一条
        sessions.value = parsed.length ? [parsed[0]] : []
        activeId.value = sessions.value[0]?.id || null
      }
    }
  } catch {}
}

function newSession(initial?: string) {
  let session: ChatSession | null = sessions.value[0] || null
  if (!session) {
    session = {
      id: crypto.randomUUID(),
      title: role.value?.name || '会话',
      createdAt: Date.now(),
      messages: [],
      roleId: role.value?.id
    }
    sessions.value = [session]
  } else {
    // 覆盖旧会话内容
    session.title = role.value?.name || '会话'
    session.createdAt = Date.now()
    session.messages = []
    session.roleId = role.value?.id
  }
  activeId.value = session.id
  if (role.value?.systemPrompt) {
    session.messages.push({
      id: crypto.randomUUID(),
      role: 'assistant',
      content: `（系统已应用角色：${role.value.name}）\n${role.value.systemPrompt}`,
      createdAt: Date.now()
    })
  }
  if (initial) sendMessage(initial)
  persistSessions()
}

function needConfirmBeforeReset() {
  const current = sessions.value[0]
  if (!current) return false
  // 如果除去第一条系统提示后还有用户或助手消息则需要确认
  const msgs = current.messages
  if (!msgs || !msgs.length) return false
  return msgs.some(m => m.role === 'user') || msgs.length > 1
}

function handleClickNew(initial?: string) {
  if (needConfirmBeforeReset()) {
    pendingInitial.value = initial
    showConfirmNew.value = true
  } else {
    newSession(initial)
  }
}

function confirmNewSession() {
  newSession(pendingInitial.value)
  pendingInitial.value = undefined
  showConfirmNew.value = false
}

function cancelNewSession() {
  pendingInitial.value = undefined
  showConfirmNew.value = false
}

function openSession(id: string) { activeId.value = id } // 单会话模式下仍保留接口以兼容 Sidebar

const API_BASE = (import.meta as any)?.env?.VITE_API_BASE || 'http://127.0.0.1:8000'
const useStream = ref(true) // 可切换是否使用流式

async function sendMessage(text: string) {
  if (!text.trim()) return
  if (!activeSession.value) newSession(text)
  const s = activeSession.value!
  const userMsg: ChatMessage = { id: crypto.randomUUID(), role: 'user', content: text, createdAt: Date.now() }
  s.messages.push(userMsg)
  sending.value = true
  persistSessions()

  const assistantMsg: ChatMessage = { id: crypto.randomUUID(), role: 'assistant', content: '', createdAt: Date.now() }
  s.messages.push(assistantMsg)

  const session_id = s.id // 直接用前端会话 id 作为后端的 session
  try {
    if (useStream.value) {
      // 流式模式
      const resp = await fetch(`${API_BASE}/rpagent/rpchat/stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, session_id })
      })
      if (!resp.ok || !resp.body) throw new Error('流式接口请求失败')
      const reader = resp.body.getReader()
      const decoder = new TextDecoder()
      while (true) {
        const { value, done } = await reader.read()
        if (done) break
        if (value) {
          const chunk = decoder.decode(value, { stream: true })
          assistantMsg.content += chunk
          // 即时刷新
          persistSessions()
        }
      }
    } else {
      // 普通一次性模式
      const resp = await fetch(`${API_BASE}/rpagent/rpchat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, session_id })
      })
      if (!resp.ok) throw new Error(`接口错误 ${resp.status}`)
      const data = await resp.json()
      assistantMsg.content = data.message || ''
    }
    if (!s.title || s.title === '会话') s.title = text.slice(0, 20)
  } catch (e:any) {
    assistantMsg.error = e?.message || '发送失败'
  } finally {
    sending.value = false
    assistantMsg.createdAt = Date.now()
    persistSessions()
  }
}

async function sendAudio(payload: { dataUrl: string; duration: number }) {
  if (!activeSession.value) newSession()
  const s = activeSession.value!
  const userMsg: ChatMessage = {
    id: crypto.randomUUID(),
    role: 'user',
    content: '',
    audioUrl: payload.dataUrl,
    audioDuration: payload.duration,
    createdAt: Date.now()
  }
  s.messages.push(userMsg)
  sending.value = true
  try {
    await new Promise(r => setTimeout(r, 600))
    const reply: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'assistant',
      content: `已收到你的语音消息 (约 ${payload.duration}s)。当前示例未做语音转文字。`,
      createdAt: Date.now()
    }
    s.messages.push(reply)
  } catch (e:any) {
    s.messages.push({ id: crypto.randomUUID(), role: 'assistant', content: '', error: e?.message || '处理语音失败', createdAt: Date.now() })
  } finally { sending.value = false }
  persistSessions()
}

function goHome() { router.push('/') }

async function ensureRole() {
  const roleId = route.query.role as string | undefined
  if (!roleId) {
    router.replace('/')
    return
  }
  loadingRole.value = true
  try {
    role.value = await fetchRole(roleId)
    if (!role.value) throw new Error('角色不存在')
    loadPersisted(roleId)
    if (!sessions.value.length) newSession()
  } catch (e:any) {
    roleError.value = e?.message || '加载角色失败'
    setTimeout(() => router.replace('/'), 1500)
  } finally {
    loadingRole.value = false
  }
}

onMounted(() => { ensureRole() })

watch(sessions, () => { persistSessions() }, { deep: true })
</script>

<template>
  <div class="h-screen flex flex-col bg-gradient-to-br from-gray-50 to-white">
    <header class="h-14 border-b border-gray-200 flex items-center justify-between px-4 shrink-0 bg-white/80 backdrop-blur z-10">
      <div class="flex items-center gap-3">
        <button @click="goHome" class="w-8 h-8 flex items-center justify-center rounded hover:bg-gray-100">
          <Icon name="chevron-left" class="w-4 h-4 text-gray-500" />
        </button>
  <!-- 使用 Vue 模板插值而不是 JS 字符串模板；模板中 ref 会自动解包，无需 .value -->
  <div class="font-semibold text-gray-700 text-sm">与{{ role?.name || '角色' }}对话</div>
      </div>
      <div class="flex items-center gap-2">
        <button @click="handleClickNew()" class="px-3 py-1.5 rounded-md text-xs bg-gray-900 text-white hover:bg-gray-800">新建会话</button>
      </div>
    </header>
    <div class="flex flex-1 overflow-hidden">
      <div class="flex-1 flex flex-col h-full">
        <div v-if="!activeSession" class="flex-1 flex flex-col items-center justify-center text-center px-6">
          <h1 class="text-xl font-semibold text-gray-700 mb-4">开始一个新的对话</h1>
          <p class="text-xs text-gray-500 mb-6">输入你的问题或需求，我们的 AI 将提供帮助。</p>
          <div class="grid sm:grid-cols-2 gap-3 max-w-xl w-full mb-6">
            <button @click="handleClickNew('请用 3 句做一个产品电梯演讲范例')" class="rounded-lg border border-gray-200 bg-white p-4 text-left hover:bg-gray-50 text-xs leading-relaxed">
              产品电梯演讲模板
            </button>
            <button @click="handleClickNew('帮我用要点列出一个增长周报框架')" class="rounded-lg border border-gray-200 bg-white p-4 text-left hover:bg-gray-50 text-xs leading-relaxed">
              增长周报要点
            </button>
          </div>
          <ChatInput :sending="sending" @send="sendMessage" @send-audio="sendAudio" />
        </div>
        <div v-else class="flex-1 flex flex-col p-4">
          <ChatMessageList :messages="activeSession.messages" :loading="sending" />
          <div class="mt-4">
            <ChatInput :sending="sending" @send="sendMessage" @send-audio="sendAudio" />
          </div>
        </div>
      </div>
    </div>

    <!-- 覆盖确认弹窗 -->
    <div v-if="showConfirmNew" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/30 backdrop-blur-sm" @click="cancelNewSession"></div>
      <div class="relative w-full max-w-sm rounded-xl bg-white shadow-lg border border-gray-200 p-6 space-y-4 animate-fade-in">
        <div class="flex items-start gap-3">
          <div class="w-10 h-10 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center">
            <Icon name="warning" class="w-5 h-5" />
          </div>
          <div class="flex-1">
            <h3 class="text-sm font-semibold text-gray-800 mb-1">覆盖当前会话？</h3>
            <p class="text-xs text-gray-600 leading-relaxed">
              当前会话的历史消息将被清空且无法恢复。确定继续新建吗？
            </p>
          </div>
        </div>
        <div class="flex justify-end gap-3 pt-2">
          <button @click="cancelNewSession" class="px-3 py-1.5 text-xs rounded-md border border-gray-300 hover:bg-gray-50 text-gray-600">取消</button>
          <button @click="confirmNewSession" class="px-3 py-1.5 text-xs rounded-md bg-red-600 text-white hover:bg-red-500">确认覆盖</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
@keyframes fade-in { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
.animate-fade-in { animation: fade-in .18s ease-out; }
</style>