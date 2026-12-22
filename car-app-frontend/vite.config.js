import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // CarFinder runs on its own port so it doesn't clash with other projects on 5173
  server: { port: 5174 },
})
