import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4173';

export default defineConfig({
  testDir: '.github/tests',
  workers: 1,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  webServer: {
    command: 'python3 -m http.server 4173 --bind 127.0.0.1 --directory dist',
    url: baseURL,
    stderr: 'ignore',
  },
  use: {
    baseURL,
    serviceWorkers: 'block',
    // Ubuntu's hosted runner already includes Chrome.
    launchOptions: process.env.CHROME_BIN
      ? { executablePath: process.env.CHROME_BIN }
      : { channel: 'chrome' },
  },
});
