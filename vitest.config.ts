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
      thresholds: { lines: 85, statements: 85, functions: 85, branches: 70 },
      include: ['src/**/*.{ts,svelte}'],
      reporter: ['text', 'html'],
    },
  },
});
