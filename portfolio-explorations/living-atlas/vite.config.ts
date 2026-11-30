import { defineConfig } from 'vite'
export default defineConfig({
  base: '/living-atlas/',
  server: { host: '127.0.0.1', port: 4312, strictPort: true },
})
