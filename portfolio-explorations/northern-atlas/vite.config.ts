import { defineConfig } from 'vite'
export default defineConfig({
  base: '/northern-atlas/',
  server: { host: '127.0.0.1', port: 4326, strictPort: true },
})
