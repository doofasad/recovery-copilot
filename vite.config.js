import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages serves this project site from /recovery-copilot/, so every
// asset URL has to be built with that prefix. Change this one line if the
// repo is ever renamed.
export default defineConfig({
  base: '/recovery-copilot/',
  plugins: [react()],
  build: { outDir: 'dist', sourcemap: false },
})
