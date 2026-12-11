import { defineConfig, devices } from '@playwright/test';
import { AUTH_STATE_PATH, env } from './src/env';

const uiBrowsers = [
  { name: 'ui-chromium', device: devices['Desktop Chrome'] },
  { name: 'ui-firefox', device: devices['Desktop Firefox'] },
  { name: 'ui-webkit', device: devices['Desktop Safari'] },
  { name: 'ui-mobile-chrome', device: devices['Pixel 10'] },
  { name: 'ui-mobile-safari', device: devices['iPhone 17'] },
] as const;

export default defineConfig({
  fullyParallel: true,
  forbidOnly: env.isCI,
  retries: env.isCI ? 2 : 0,
  workers: env.isCI ? 4 : '50%',
  timeout: 30_000,
  expect: { timeout: 5_000 },
  reporter: env.isCI
    ? [['github'], ['list'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],

  use: {
    testIdAttribute: 'data-test',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    {
      name: 'setup',
      testDir: './tests/ui',
      testMatch: /.*\.setup\.ts/,
      use: { ...devices['Desktop Chrome'], baseURL: env.sauceDemoUrl },
    },
    ...uiBrowsers.map(({ name, device }) => ({
      name,
      testDir: './tests/ui',
      dependencies: ['setup'],
      use: { ...device, baseURL: env.sauceDemoUrl, storageState: AUTH_STATE_PATH },
    })),
    {
      name: 'api',
      testDir: './tests/api',
      use: {
        baseURL: env.pokeApiUrl,
        extraHTTPHeaders: { Accept: 'application/json' },
      },
    },
  ],
});
