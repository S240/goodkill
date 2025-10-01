<script setup lang="ts">
import { onMounted, ref } from 'vue'
// 0: 登录，1: 注册
const activeTab = ref(0)
import { useRoute, useRouter } from 'vue-router'
import { Session } from '/@/utils/storage'

const API_BASE = (import.meta as any)?.env?.VITE_API_BASE || '/api'
const BACKEND_ORIGIN = (import.meta as any)?.env?.VITE_BACKEND_ORIGIN || 'http://127.0.0.1:8000'

const loading = ref(true)
const errorMsg = ref('')
const profile = ref<{ name?: string; provider?: string } | null>(null)
const available = ref<string[]>([])

const route = useRoute()
const router = useRouter()

// 解析 redirect 目标
function getRedirectTarget() {
  const r = (route.query.redirect as string) || '/'
  try {
    const decoded = decodeURIComponent(r)
    if (!decoded || decoded === '/login') return '/'
    return decoded
  } catch { return '/' }
}

async function probeSession() {
  loading.value = true
  try {
    // 1. 获取可用 OAuth 提供方
    const pr = await fetch(`${API_BASE}/auth/providers`, { credentials: 'include' })
    if (pr.ok) {
      const d = await pr.json()
      available.value = Array.isArray(d?.providers) ? d.providers : []
    }
    // 2. 探测是否已有后端登录会话（HttpOnly cookie: access_token）
    const meRes = await fetch(`${API_BASE}/auth/me`, { credentials: 'include' })
    if (meRes.ok) {
      const data = await meRes.json()
      profile.value = data?.user || null
      // 前端之前用 Session token 判定登录；这里补一个哨兵值
      if (!Session.get('token')) {
        Session.set('token', '1')
      }
      // 已登录则自动跳走（避免停留在登录页）
      const target = getRedirectTarget()
      router.replace(target)
      return
    }
  } catch (e: any) {
    // 静默失败，仅供调试
    errorMsg.value = e?.message || ''
  } finally {
    loading.value = false
  }
}

function loginWith(provider: 'github' | 'gitee') {
  // 必须直接命中真实后端域，避免代理域与回调域不同造成 session cookie 丢失
  window.location.href = `${BACKEND_ORIGIN}/auth/${provider}/login`
}


const username = ref('')
const password = ref('')
const email = ref('')
const confirmPassword = ref('')

async function login() {
  loading.value = true
  errorMsg.value = ''
  try {
    const response = await fetch(`${BACKEND_ORIGIN}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: username.value, password: password.value }),
      credentials: 'include',
    })
    if (response.ok) {
      const target = getRedirectTarget()
      router.replace(target)
    } else {
      const result = await response.json()
      errorMsg.value = result.message || '登录失败'
    }
  } catch (e: any) {
    errorMsg.value = e?.message || '登录失败'
  } finally {
    loading.value = false
  }
}

async function register() {
  loading.value = true
  errorMsg.value = ''
  if (!email.value) {
    errorMsg.value = '请输入邮箱';
    loading.value = false;
    return;
  }
  if (password.value !== confirmPassword.value) {
    errorMsg.value = '两次输入的密码不一致';
    loading.value = false;
    return;
  }
  try {
    const response = await fetch(`${BACKEND_ORIGIN}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: username.value, password: password.value, email: email.value }),
    })
    if (response.ok) {
      errorMsg.value = '注册成功，请登录'
      activeTab.value = 0 // 注册成功后切回登录
    } else {
      const result = await response.json()
      errorMsg.value = result.message || '注册失败'
    }
  } catch (e: any) {
    errorMsg.value = e?.message || '注册失败'
  } finally {
    loading.value = false
  }
}


onMounted(() => {
  // 场景：从 OAuth 回跳后首次进入前端，此时尚未有前端 token 标记
  // 主动探测后端会话
  probeSession()
})
</script>

<template>
  <div class="login-wrap">
    <div class="brand">
      <div class="logo">ANOTE</div>
      <div class="title">ANOTE</div>
      <div class="subtitle">(登陆后使用Anote)</div>
    </div>
    <div class="panel">
      <div class="panel-head">
        <div class="tab-bar">
          <button :class="['tab-btn', activeTab === 0 ? 'active' : '']" @click="activeTab = 0">
            <span class="tab-icon"><svg v-if="activeTab===0" width="18" height="18" viewBox="0 0 24 24"><path fill="#007bff" d="M12 12c2.7 0 8 1.34 8 4v2H4v-2c0-2.66 5.3-4 8-4Zm0-2a4 4 0 1 1 0-8 4 4 0 0 1 0 8Z"/></svg></span>登录
          </button>
          <button :class="['tab-btn', activeTab === 1 ? 'active' : '']" @click="activeTab = 1">
            <span class="tab-icon"><svg v-if="activeTab===1" width="18" height="18" viewBox="0 0 24 24"><path fill="#007bff" d="M12 12c2.7 0 8 1.34 8 4v2H4v-2c0-2.66 5.3-4 8-4Zm0-2a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm-6 8v2h12v-2c0-2.66-5.3-4-8-4s-8 1.34-8 4Z"/></svg></span>注册
          </button>
        </div>
        <h2 class="welcome-title">{{ activeTab === 0 ? '欢迎登录' : '欢迎注册' }}</h2>
        <p class="desc">您也可以使用第三方账号安全登录，您的密码不会被本站保存</p>
      </div>
      <div class="form">
        <div class="input-group float-label">
          <span class="input-icon"><svg width="18" height="18" viewBox="0 0 24 24"><path fill="#bdbdbd" d="M12 12c2.7 0 8 1.34 8 4v2H4v-2c0-2.66 5.3-4 8-4Zm0-2a4 4 0 1 1 0-8 4 4 0 0 1 0 8Z"/></svg></span>
          <input v-model="username" type="text" id="username" class="input" required />
          <label :class="{active: username} " for="username">用户名</label>
        </div>
        <div class="input-group float-label" v-if="activeTab === 1">
          <span class="input-icon"><svg width="18" height="18" viewBox="0 0 24 24"><path fill="#bdbdbd" d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 2v.01L12 13 4 6.01V6h16ZM4 20v-9.99l8 7.99 8-7.99V20H4Z"/></svg></span>
          <input v-model="email" type="email" id="email" class="input" required />
          <label :class="{active: email}" for="email">邮箱</label>
        </div>
        <div class="input-group float-label">
          <span class="input-icon"><svg width="18" height="18" viewBox="0 0 24 24"><path fill="#bdbdbd" d="M12 17a2 2 0 0 0 2-2v-2a2 2 0 0 0-4 0v2a2 2 0 0 0 2 2Zm6-6V9a6 6 0 0 0-12 0v2a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2Zm-8-2a4 4 0 0 1 8 0v2H6V9Z"/></svg></span>
          <input v-model="password" type="password" id="password" class="input" required />
          <label :class="{active: password}" for="password">密码</label>
        </div>
        <div class="input-group float-label" v-if="activeTab === 1">
          <span class="input-icon"><svg width="18" height="18" viewBox="0 0 24 24"><path fill="#bdbdbd" d="M12 17a2 2 0 0 0 2-2v-2a2 2 0 0 0-4 0v2a2 2 0 0 0 2 2Zm6-6V9a6 6 0 0 0-12 0v2a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2Zm-8-2a4 4 0 0 1 8 0v2H6V9Z"/></svg></span>
          <input v-model="confirmPassword" type="password" id="confirmPassword" class="input" required />
          <label :class="{active: confirmPassword}" for="confirmPassword">确认密码</label>
        </div>
        <div class="actions">
          <button v-if="activeTab === 0" @click="login" :disabled="loading" class="btn btn-primary">登录</button>
          <button v-else @click="register" :disabled="loading" class="btn btn-secondary">注册</button>
        </div>
        <div v-if="errorMsg" class="error">{{ errorMsg }}</div>
      </div>

      <div class="oauth-grid">
        <button v-if="available.includes('github')" class="oauth-btn github" @click="loginWith('github')">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 .5a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.02c-3.34.73-4.04-1.61-4.04-1.61-.55-1.41-1.34-1.78-1.34-1.78-1.09-.74.08-.73.08-.73 1.2.08 1.83 1.23 1.83 1.23 1.07 1.83 2.8 1.3 3.49.99.11-.78.42-1.3.76-1.6-2.67-.3-5.48-1.34-5.48-5.98 0-1.32.47-2.4 1.23-3.25-.12-.3-.54-1.52.12-3.17 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.66 1.65.24 2.87.12 3.17.76.85 1.23 1.93 1.23 3.25 0 4.66-2.81 5.68-5.49 5.98.43.37.81 1.1.81 2.22v3.29c0 .32.21.7.83.58A12 12 0 0 0 12 .5Z"/></svg>
          GitHub 登录
        </button>
        <button v-if="available.includes('gitee')" class="oauth-btn gitee" @click="loginWith('gitee')">
          <svg viewBox="0 0 1024 1024" aria-hidden="true"><path fill="currentColor" d="M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm202.7 566.5H472.3c-19.7 0-35.7-16-35.7-35.7v-70.9h278.1c19.7 0 35.7-16 35.7-35.7v-71.9c0-19.7-16-35.7-35.7-35.7H436.6v-46.3c0-19.7 16-35.7 35.7-35.7h278.1c19.7 0 35.7 16 35.7 35.7V595c0 19.7-16 35.7-35.7 35.7zM436.6 654c0 19.7 16 35.7 35.7 35.7h278.1c19.7 0 35.7-16 35.7-35.7v-46.3H436.6V654z"/></svg>
          Gitee 登录
        </button>
      </div>

      <div class="helper">
        <span v-if="loading">正在检测会话…</span>
        <span v-else-if="errorMsg" class="error">{{ errorMsg }}</span>
        <span v-else>未登录？请选择一种方式开始</span>
      </div>

      <div v-if="profile" class="whoami">
        <div class="chip">已检测到登录：{{ profile.name }} · {{ profile.provider }}</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 领英风格输入框（无内部框线） */
.float-label {
  position: relative;
  background: #fff;
  box-shadow: 0 2px 12px 0 rgba(0,0,0,0.04);
  border-radius: 12px;
  border: 1.5px solid #e5e7eb;
  margin-bottom: 2px;
  transition: border-color 0.2s, box-shadow 0.2s;
}
.float-label:focus-within {
  border-color: #0073b1;
  box-shadow: 0 0 0 2px #cfe2ff;
}
.float-label label {
  position: absolute;
  left: 38px;
  top: 50%;
  transform: translateY(-50%);
  color: #bdbdbd;
  font-size: 15px;
  pointer-events: none;
  background: transparent;
  transition: all 0.18s cubic-bezier(.4,0,.2,1);
  padding: 0 2px;
}
.float-label .input:focus + label,
.float-label label.active {
  top: 6px;
  left: 36px;
  font-size: 12px;
  color: #0073b1;
  background: #fff;
  padding: 0 2px;
}
.float-label .input {
  padding: 18px 0 8px 0;
  background: transparent;
  border: none !important;
  outline: none;
  font-size: 15px;
  color: #22223b;
  width: 100%;
  box-shadow: none !important;
}
.float-label .input-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 2;
}
/* Tab 样式 */
/* Tab 样式增强 */
/* Tab 样式增强 */
.tab-bar {
  display: flex;
  margin-bottom: 18px;
  gap: 0;
  border-bottom: 1.5px solid #e5e7eb;
  background: #f8fafc;
  border-radius: 10px 10px 0 0;
  overflow: hidden;
}
.tab-btn {
  flex: 1;
  padding: 12px 0 10px 0;
  border: none;
  background: #f2f4f7;
  color: #344054;
  font-size: 17px;
  border-radius: 10px 10px 0 0;
  cursor: pointer;
  transition: background 0.2s, color 0.2s, box-shadow 0.2s;
  font-weight: 500;
  position: relative;
  outline: none;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}
.tab-btn.active {
  background: #fff;
  color: #007bff;
  font-weight: bold;
  box-shadow: 0 2px 8px rgba(0,123,255,0.06);
  z-index: 1;
}
.tab-icon {
  display: flex;
  align-items: center;
}
.welcome-title {
  margin: 0 0 6px 0;
  font-size: 25px;
  letter-spacing: .2px;
  font-weight: 700;
  color: #22223b;
  text-align: center;
}
.desc {
  margin: 0 0 10px 0;
  color: #475467;
  font-size: 13px;
  text-align: center;
}
.form {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 10px;
}
.input-group {
  display: flex;
  align-items: center;
  background: #f8fafc;
  border-radius: 8px;
  box-shadow: 0 1px 2px rgba(16,24,40,0.03);
  border: 1.5px solid #e5e7eb;
  padding: 0 10px;
  margin-bottom: 2px;
  transition: border-color 0.2s, box-shadow 0.2s;
}
.input-group:focus-within {
  border-color: #007bff;
  box-shadow: 0 0 0 2px #cfe2ff;
}
.input-icon {
  margin-right: 6px;
  display: flex;
  align-items: center;
}
.input {
  flex: 1;
  border: none;
  background: transparent;
  padding: 12px 0;
  font-size: 15px;
  outline: none;
  color: #22223b;
}
.input::placeholder {
  color: #bdbdbd;
}
.actions {
  display: flex;
  justify-content: space-between;
  margin: 12px 0 18px 0;
  gap: 12px;
}
.btn {
  flex: 1;
  padding: 10px 0;
  border: none;
  border-radius: 50px;
  font-size: 15px;
  cursor: pointer;
  transition: background 0.2s, box-shadow 0.2s, color 0.2s;
  font-weight: 600;
  box-shadow: 0 2px 8px rgba(16,24,40,0.04);
}
.btn-primary {
  background: linear-gradient(90deg, #007bff 60%, #4f8cff 100%);
  color: #fff;
  box-shadow: 0 4px 16px rgba(0,123,255,0.08);
}
.btn-primary:hover {
  background: linear-gradient(90deg, #0056b3 60%, #007bff 100%);
}
.btn-secondary {
  background: linear-gradient(90deg, #e0e7ef 60%, #cfd8dc 100%);
  color: #344054;
}
.btn-secondary:hover {
  background: linear-gradient(90deg, #b0bec5 60%, #90a4ae 100%);
  color: #22223b;
}
.error {
  color: #ef4444;
  margin-top: 2px;
  text-align: center;
  font-size: 13px;
}
/* 背景 */
.login-wrap {
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: radial-gradient(1200px 600px at 10% -10%, #dfe8ff 0%, rgba(223,232,255,0) 60%),
              radial-gradient(900px 500px at 110% 10%, #ffe8f3 0%, rgba(255,232,243,0) 60%),
              linear-gradient(180deg, #f8fafc, #f5f7fb);
  padding: 32px 16px;
  color: #101828;
}

.brand {
  position: absolute;
  top: 36px;
  left: 36px;
  display: flex;
  align-items: center;
  gap: 12px;
}
.logo {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: linear-gradient(135deg, #111827, #334155);
  color: #fff;
  display: grid;
  place-items: center;
  font-weight: 700;
  letter-spacing: 0.5px;
}
.title { font-weight: 700; }
.subtitle { color: #475467; font-size: 12px; }

.panel {
  width: min(92vw, 520px);
  padding: 28px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.75);
  backdrop-filter: blur(12px);
  box-shadow: 0 20px 60px rgba(16, 24, 40, 0.08);
  border: 1px solid rgba(152, 162, 179, 0.18);
}

.panel-head h2 {
  margin: 0 0 6px 0;
  font-size: 24px;
  letter-spacing: .2px;
}
.panel-head p {
  margin: 0;
  color: #475467;
  font-size: 13px;
}

.oauth-grid {
  margin-top: 18px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.oauth-btn {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 12px 14px;
  border-radius: 10px;
  border: 1px solid #e5e7eb;
  background: #fff;
  color: #111827;
  font-weight: 600;
  letter-spacing: .2px;
  transition: transform .12s ease, box-shadow .12s ease, border-color .12s ease;
}
.oauth-btn svg { width: 18px; height: 18px; }
.oauth-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 24px rgba(16,24,40,.06);
  border-color: #d1d5db;
}
.oauth-btn.github:hover { box-shadow: 0 8px 24px rgba(31,41,55,.12); }
.oauth-btn.gitee:hover { box-shadow: 0 8px 24px rgba(244,63,94,.12); }

.helper { margin-top: 12px; color: #475467; font-size: 12px; }
.helper .error { color: #ef4444; }

.whoami { margin-top: 10px; }
.chip {
  display: inline-flex;
  align-items: center;
  padding: 6px 10px;
  border-radius: 999px;
  background: #f2f4f7;
  color: #344054;
  font-size: 12px;
}

.form {
  display: flex;
  flex-direction: column;
}

.input {
  width: 100%;
  padding: 12px;
  margin-bottom: 15px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  transition: border-color 0.3s;
}

.input:focus {
  border-color: #007bff;
  outline: none;
}

.actions {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 50px; /* 圆角按钮 */
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.btn-primary {
  background-color: #007bff;
  color: #fff;
}

.btn-primary:hover {
  background-color: #0056b3;
}

.btn-secondary {
  background-color: #6c757d;
  color: #fff;
}

.btn-secondary:hover {
  background-color: #5a6268;
}

.btn-github {
  background-color: #333;
  color: #fff;
  margin-right: 10px;
}

.btn-github:hover {
  background-color: #000;
}

.btn-gitee {
  background-color: #d81e06;
  color: #fff;
}

.btn-gitee:hover {
  background-color: #b71c04;
}

@media (max-width: 520px) {
  .brand { position: static; margin-bottom: 16px; justify-content: center; }
}
</style>