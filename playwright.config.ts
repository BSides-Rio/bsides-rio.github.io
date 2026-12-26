import { defineConfig, devices } from '@playwright/test';

const productionPreview = 'http://127.0.0.1:4173';
const systemChromium = process.env.CHROMIUM_PATH || undefined;

export default defineConfig({
  testDir: 'e2e',
  testMatch: '*.e2e.ts',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: {
    baseURL: productionPreview,
    // The full browser, not the headless shell: analytics treats the shell as a bot and sends nothing.
    channel: systemChromium ? undefined : 'chromium',
    launchOptions: { executablePath: systemChromium },
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url: productionPreview,
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1512, height: 860 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
});
