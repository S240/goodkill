import type { RouteRecordRaw } from 'vue-router';

/**
 * 定义404、401界面
 * @link 参考：https://next.router.vuejs.org/zh/guide/essentials/history-mode.html#netlify
 */
export const notFoundAndNoPower = [
	{
		path: '/:path(.*)*',
		name: 'notFound',
		component: () => import('../components/HelloWorld.vue'), // 暂时用 HelloWorld
		meta: {
			title: '页面未找到',
			isHide: true,
		},
	},
	{
		path: '/401',
		name: 'noPower',
		component: () => import('../components/HelloWorld.vue'), // 暂时用 HelloWorld
		meta: {
			title: '无权限',
			isHide: true,
		},
	},
];

/**
 * 定义静态路由（默认路由）
 * @returns 返回路由菜单数据
 */
export const staticRoutes: Array<RouteRecordRaw> = [
	{
		path: '/login',
		name: 'login',
		component: () => import('/@/view/system/login/index.vue'),
		meta: {
			title: '登录',
		},
	},
	{
		path: '/',
		name: 'home',
		component: () => import('/@/view/system/home/index.vue'),
		meta: {
			title: '首页',
		},
	}
,
	{
		path: '/chat',
		name: 'chat',
		component: () => import('/@/view/chat/ChatPage.vue'),
		meta: { title: '对话' }
	}
];

/**
 * 定义动态路由
 * @returns 返回路由菜单数据
 */
export const dynamicRoutes: Array<RouteRecordRaw> = [
];