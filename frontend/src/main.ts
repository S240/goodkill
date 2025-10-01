
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
// 引入 Tailwind 基础样式与自定义层
import './tailwind.css'
// 如仍需额外覆盖，可再引入: import './style.css'

createApp(App).use(router).mount('#app')