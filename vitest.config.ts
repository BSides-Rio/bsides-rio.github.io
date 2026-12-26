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
      thresholds: {
        lines: 95,
        statements: 94,
        functions: 96,
        branches: 74,
        'src/lib/**/*.ts': { lines: 100, statements: 100, functions: 100, branches: 95 },
        'src/lib/*.svelte': { lines: 100, statements: 100, functions: 100, branches: 80 },
      },
      include: ['src/**/*.{ts,svelte}'],
      reporter: ['text', 'html'],
    },
  },
});
