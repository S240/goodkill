<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Session } from '/@/utils/storage'
// 如果 @ 别名不可用，请改为相对路径例如 ../../components/chat/RolePicker.vue
import RolePicker from '/@/components/chat/RolePicker.vue'
import { fetchRoles } from '/@/api/roles'
import Icon from '/@/components/common/Icon.vue'

// Tailwind 建议在全局引入，这里假设已在项目 main.ts / index.html 配置
const API_BASE = (import.meta as any)?.env?.VITE_API_BASE || 'http://127.0.0.1:8000'
const me = ref<any>(null)
const loading = ref(true)
const router = useRouter()
const errorMsg = ref('')

async function loadMe() {
	loading.value = true
	try {
		const res = await fetch(`${API_BASE}/auth/me`, { credentials: 'include' })
		if (res.ok) {
			const data = await res.json()
			me.value = data.user
		} else {
			me.value = null
			Session.remove('token')
			router.replace('/login')
		}
	} catch (e:any) {
		errorMsg.value = e?.message || '加载用户信息失败'
		me.value = null
	} finally {
		loading.value = false
	}
}

async function logout() {
	try {
		await fetch(`${API_BASE}/auth/logout`, { method: 'POST', credentials: 'include' })
	} finally {
		Session.remove('token')
		router.replace('/login')
	}
}

onMounted(loadMe)

// 原首页快捷入口演示数据已移除，改为角色选择与对话入口

// 角色选择（从后端获取）
const showRoles = ref(false)
const selectedRole = ref<string | null>(null)
const roles = ref<any[]>([])
const rolesLoading = ref(false)
const rolesErr = ref('')

async function loadRoles() {
	rolesLoading.value = true
	rolesErr.value = ''
	try {
		roles.value = await fetchRoles()
	} catch (e:any) {
		rolesErr.value = e?.message || '获取角色失败'
	} finally {
		rolesLoading.value = false
	}
}

function startChat() {
	if (!selectedRole.value) return
	router.push({ path: '/chat', query: { role: selectedRole.value } })
}

onMounted(() => {
	loadRoles()
})
</script>

<template>
	<div class="min-h-screen flex flex-col bg-white">
		<!-- 顶部导航 -->
		<header class="fixed top-0 left-0 right-0 bg-white/90 backdrop-blur border-b border-gray-100 z-50">
			<nav class="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
				<div class="flex items-center gap-6">
					<div class="text-2xl font-semibold tracking-tight text-indigo-600 select-none">RP Agent</div>
				</div>
				<div class="flex items-center gap-4">
					<div v-if="me" class="flex items-center gap-3 pr-3 border-r border-gray-200">
						<div class="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 text-white flex items-center justify-center font-medium">
							{{ me.name?.[0]?.toUpperCase() || 'U' }}
						</div>
						<div class="leading-tight">
							<div class="text-sm font-semibold text-gray-800 flex items-center gap-2">
								{{ me.name }}
								<span class="px-1.5 py-0.5 text-[10px] rounded bg-gray-100 text-gray-600 uppercase">{{ me.provider }}</span>
							</div>
							<div class="text-xs text-gray-500">已登录</div>
						</div>
					</div>
					<button v-if="me" @click="logout" class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-md hover:bg-gray-50 hover:text-gray-900 transition flex items-center gap-2">
						<Icon name="logout" class="w-4 h-4" /> 退出
					</button>
					<button v-else @click="router.replace('/login')" class="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-500 transition">登录</button>
				</div>
			</nav>
		</header>

		<!-- 主体 -->
		<main class="pt-20 pb-24">
			<section class="max-w-7xl mx-auto px-6">
				<!-- 欢迎区（全宽） -->
				<div class="w-full">
					<div class="rounded-2xl overflow-hidden relative group border border-gray-100 shadow-sm bg-gradient-to-br from-indigo-50 via-white to-white">
						<div class="absolute inset-0 bg-[url('https://ai-public.mastergo.com/ai/img_res/957cf1574bf481a5ea5f94f5cc430478.jpg')] opacity-10 bg-cover bg-center" />
						<div class="relative p-10 flex flex-col h-full">
							<div class="flex items-center justify-between mb-6">
								<h1 class="text-2xl font-semibold tracking-tight text-gray-800">{{ me ? `欢迎回来，${me.name}` : '欢迎使用 RP Agent' }}</h1>
							</div>
							<div class="space-y-6 mt-2">
								<p class="text-gray-600 leading-relaxed text-sm max-w-xl">
									在这里你可以先选择一个角色（预设身份与上下文）再进入对话，未选择不能进入聊天界面。
								</p>
								<div>
									<button @click="showRoles = !showRoles" class="px-3 py-2 rounded-md text-xs font-medium flex items-center gap-2 border border-indigo-200 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 transition">
										<Icon :name="showRoles ? 'minus' : 'astronaut'" class="w-4 h-4" />
										{{ showRoles ? '收起角色选择' : (selectedRole ? '已选：' + (roles.find(r=>r.id===selectedRole)?.name||'角色') : '选择一个角色') }}
									</button>
									<div v-if="showRoles" class="mt-4">
										<div v-if="rolesLoading" class="text-xs text-gray-500 px-1 py-2">角色加载中...</div>
										<div v-else-if="rolesErr" class="text-xs text-red-500 px-1 py-2">{{ rolesErr }}</div>
										<RolePicker v-else v-model="selectedRole" :roles="roles" />
									</div>
								</div>
								<div class="pt-2 flex flex-wrap gap-4">
									<button @click="startChat" :disabled="!selectedRole" class="px-4 py-2 rounded-md bg-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium shadow hover:bg-indigo-500 transition flex items-center gap-2">
										<Icon name="chat" class="w-4 h-4" />
										{{ selectedRole ? '与 ' + (roles.find(r=>r.id===selectedRole)?.name) + ' 对话' : '请选择角色后进入' }}
									</button>
								</div>
							</div>
						</div>
					</div>
				</div>
			</section>
		</main>

		<!-- 底部 -->
		<footer class="mt-auto border-t border-gray-100 bg-white">
			<div class="max-w-7xl mx-auto px-6 py-8 text-xs text-gray-500 flex flex-col sm:flex-row gap-4 sm:items-center justify-between">
				<div>© 2025 RP Agent. All rights reserved.</div>
				<div class="flex gap-4 text-gray-400">
					<a class="hover:text-gray-600" href="#">文档</a>
					<a class="hover:text-gray-600" href="#">社区</a>
					<a class="hover:text-gray-600" href="#">隐私</a>
				</div>
			</div>
		</footer>
	</div>
</template>

<style scoped>
/* 可按需在此补充局部样式 */
</style>
