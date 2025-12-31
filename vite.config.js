// vite.config.js
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue' // 确保这里是 @vitejs/plugin-vue

export default defineConfig({
  plugins: [vue()],
  server: {
    proxy: {
      '/baidu-api': {
        target: 'https://qifu.baidu.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/baidu-api/, ''),
        headers: {
          'origin': 'https://www.baidu.com',
          'referer': 'https://www.baidu.com/',
          'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36'
        }
      }
    }
  }
})