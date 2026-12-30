import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  workers: process.env.CI ? 2 : 3,
  use: { baseURL: 'http://localhost:4173' },
  projects: [
    { name: 'ipad-portrait', testMatch: '**/assessment.spec.ts', use: { ...devices['iPad (gen 7)'], viewport: { width: 810, height: 1080 } } },
    { name: 'ipad-landscape', testMatch: '**/assessment.spec.ts', use: { ...devices['iPad (gen 7) landscape'], viewport: { width: 1080, height: 810 } } },
    { name: 'chromium-pwa', use: { ...devices['Desktop Chrome'] }, testMatch: '**/pwa.spec.ts' },
  ],
  webServer: {
    command: 'npm run preview -- --host localhost --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
  },
});
