import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '/@': '/src',  // 使用绝对路径别名
      '@': '/src'    // 常用的 @ 别名
    }
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        // 去掉前缀，将 /api/foo -> /foo
        rewrite: (path) => path.replace(/^\/api/, ''),
      }
    }
  }
})
