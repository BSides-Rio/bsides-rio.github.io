import config from './vite.config.ts';
import { configDefaults, defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: config.plugins,
  resolve: { conditions: ['browser'] },
  test: {
    environment: 'jsdom',
    exclude: [...configDefaults.exclude, '.stryker-tmp/**', 'e2e/**'],
    coverage: {
      provider: 'v8',
      thresholds: { lines: 92, statements: 92, functions: 92, branches: 72 },
      include: ['src/**/*.{ts,svelte}'],
      reporter: ['text', 'html'],
    },
  },
});
