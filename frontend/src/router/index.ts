import {createRouter, createWebHashHistory} from 'vue-router';
import NProgress from 'nprogress';
import 'nprogress/nprogress.css';
import {Session} from '/@/utils/storage';
import {notFoundAndNoPower, staticRoutes} from '/@/router/route';
// import {initFrontEndControlRoutes} from '/@/router/frontEnd';

/**
 * 创建一个可以被 Vue 应用程序使用的路由实例
 */
export const router = createRouter({
    history: createWebHashHistory(),
    routes: [...notFoundAndNoPower, ...staticRoutes]
});

// 路由加载前
router.beforeEach(async (to, _from, next) => {
    NProgress.configure({ showSpinner: false });
    if (to.meta.title) NProgress.start();

    const token = Session.get('token');

    // 1. 已登录且访问登录页 -> 跳转首页（避免死循环：仅当确实在 /login 才 redirect）
    if (token && to.path === '/login') {
        return next('/');
    }

    // 2. 未登录且访问受保护页面（不是 /login）-> 跳转登录页并携带回跳参数
    if (!token && to.path !== '/login') {
        const redirect = encodeURIComponent(to.path || '/');
        const params = encodeURIComponent(JSON.stringify(to.query && Object.keys(to.query).length ? to.query : to.params));
        return next(`/login?redirect=${redirect}&params=${params}`);
    }

    // 强制：进入 /chat 必须带有 role 参数
    if (to.path === '/chat' && !to.query.role) {
        return next('/')
    }

    // 3. 其它情况放行（包括未登录访问 /login，或已登录访问普通页面）
    next();
});

// 路由加载后
router.afterEach(() => {
    NProgress.done();
});

// 导出路由
export default router;
