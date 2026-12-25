import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'node:path'

const page = (path) => resolve(import.meta.dirname, path)

export default defineConfig({
  plugins: [vue()],
  server: { fs: { allow: ['..'] } }, // content/ vive fuera de frontend/
  build: {
    chunkSizeWarningLimit: 700, // three.js: va aparte y solo se descarga en Software
    rollupOptions: {
      input: { inicio: page('index.html'), software: page('pSoftware/Software.html'), arte: page('pArte/Arte.html') },
    },
  },
})
