import config from './vite.config.ts';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: config.plugins,
  resolve: { conditions: ['browser'] },
  test: {
    environment: 'jsdom',
    coverage: {
      provider: 'v8',
      thresholds: { lines: 85, statements: 85, functions: 85, branches: 70 },
      include: ['src/**/*.{ts,svelte}'],
      reporter: ['text', 'html'],
    },
  },
});
