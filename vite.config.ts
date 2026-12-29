import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Separate the chart dependency tree from the React runtime for cacheable builds.
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          if (/node_modules\/(react|react-dom|scheduler)\//.test(id.replaceAll('\\', '/'))) return 'react'
          return 'charts'
        },
      },
    },
  },
  test: { environment: 'node', include: ['src/tests/**/*.test.ts'] },
})
