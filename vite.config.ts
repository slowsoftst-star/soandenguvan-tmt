import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'TMT-VĂN — Soạn đề & barem Ngữ văn',
        short_name: 'TMT-VĂN',
        description: 'Soạn đề, hướng dẫn chấm, ma trận, bản đặc tả Ngữ văn THCS – THPT. SHARE + LEARN.',
        lang: 'vi',
        theme_color: '#0f766e',
        background_color: '#f3f4f6',
        display: 'standalone',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
    }),
  ],
})
