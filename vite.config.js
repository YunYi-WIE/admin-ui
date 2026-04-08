import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  build: {
    chunkSizeWarningLimit: 1100,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined
          if (id.includes('element-plus')) return 'element-plus'
          if (id.includes('vue-router') || id.includes('pinia') || id.includes('/vue/'))
            return 'vue-vendor'
          if (id.includes('axios')) return 'axios'
          if (id.includes('echarts')) return 'echarts'
        },
      },
    },
  },
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src')
    }
  },
  server: {
    host: '0.0.0.0',
    allowedHosts: true,
    proxy: {
      '/admin': {
        target: 'http://localhost:26080',
        changeOrigin: true,
        secure: false
      },
      '/api': {
        target: 'http://localhost:26080',
        changeOrigin: true,
        secure: false
      }
    }
  }
})
