import { defineConfig } from 'vite'

export default defineConfig({
  base: '/journey-v2/',
  server: { host: '127.0.0.1', port: 4302, strictPort: true },
})
