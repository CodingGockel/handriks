import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  // GitHub Pages hostet das Projekt unter https://codinggockel.github.io/handriks/
  base: command === 'build' ? '/handriks/' : '/',
  plugins: [
    vue(),
    tailwindcss()
  ],
}))
