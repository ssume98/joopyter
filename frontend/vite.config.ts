import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // 개발 중에는 /api 요청을 Spring Boot(8080)로 넘깁니다.
    // 브라우저 입장에서는 같은 주소(localhost:5173)로 요청하는 것이라 CORS 설정이 필요 없습니다.
    // 운영에서는 Nginx가 같은 역할(/api → Spring)을 합니다.
    proxy: {
      '/api': 'http://localhost:8080',
    },
  },
})
