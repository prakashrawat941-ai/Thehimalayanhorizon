import { defineConfig, devices } from '@playwright/test';

const local = 'http://127.0.0.1:3100';
const baseURL = process.env.THH_PREVIEW_URL || local;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: process.env.CI ? 2 : undefined,
  use: {
    baseURL, screenshot: 'only-on-failure',
    launchOptions: { executablePath: process.env.THH_CHROMIUM_PATH },
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: baseURL === local ? {
    command: 'npm run start -- --hostname 127.0.0.1 --port 3100',
    url: local + '/offline',
    env: { VERCEL_ENV: 'preview', THH_DESIGN_LAB: '1' },
  } : undefined,
});
