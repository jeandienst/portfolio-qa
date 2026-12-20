import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './testes',
  workers: 1,
  retries: 0,
  timeout: 60000,
  use: {
    baseURL: 'https://www.saucedemo.com',
    channel: 'msedge',
    headless: true,
    trace: 'retain-on-failure',
  },
  reporter: [['list']],
});
