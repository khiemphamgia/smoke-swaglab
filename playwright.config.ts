import { defineConfig, devices } from '@playwright/test';

// Tai khoan dung cho cac kiem thu "dung nghiep vu" (doi bang bien moi truong SAUCE_USER).
// Mat khau cua Swag Labs la mat khau demo cong khai; voi ung dung that phai dung GitHub Secrets.
export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  expect: { timeout: 5_000 },
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [['html', { open: 'never' }], ['list']],
  use: {
    baseURL: 'https://www.saucedemo.com',
    testIdAttribute: 'data-test', // Swag Labs dung thuoc tinh data-test (mac dinh cua Playwright la data-testid)
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});
