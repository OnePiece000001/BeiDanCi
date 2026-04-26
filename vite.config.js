import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path' // 关键

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  devServer: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000',// 目标服务器地址
        changeOrigin: true,// 是否改变请求源
        secure: false,
        rewrite: (path) => path.replace(/^\/api/, ''),// 重写请求路径
      },
    },
  }
})
