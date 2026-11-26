import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    // Tailwind/CSS is irrelevant to behaviour tests and slows them down.
    css: false,
    restoreMocks: true,
    // Integration tests mount the whole app against ~150 ms mock latency; give slow machines headroom.
    testTimeout: 15_000,
  },
})
