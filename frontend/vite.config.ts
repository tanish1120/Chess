import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(({ command, mode }) => {
  // Without this address the finished site could never reach the chess server
  const { VITE_WS_URL = '' } = loadEnv(mode, '.', 'VITE_')
  if (command === 'build' && !/^wss?:\/\//.test(VITE_WS_URL)) {
    throw new Error('Set VITE_WS_URL to the chess server address before building. It starts with wss:// (see .env.example)')
  }
  return {
    plugins: [react()],
  }
})
