import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// base relatif: hasil build dapat di-host di subpath, mis. GitHub Pages
export default defineConfig({ base: './', plugins: [react()] })
