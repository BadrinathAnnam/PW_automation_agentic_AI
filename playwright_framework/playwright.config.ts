import { defineConfig, devices } from '@playwright/test';
import * as dotenv from 'dotenv';
import * as path from 'path';
import '@utils/assertions/custom.matchers.js'; // Ensure matchers are loaded

// Automatically load environment variables from the .env file
dotenv.config({ path: path.resolve(__dirname, '.env') });

export default defineConfig({
  testDir: './tests',
  timeout: 30000,              // 30 seconds limit per individual test case
  expect: { timeout: 5000 },   // 5 seconds limit for individual assertions
  fullyParallel: true,         // Run ALL tests concurrently across CPU cores
  forbidOnly: !!process.env.CI,// Fail build if test.only is left in code on Jenkins
  retries: process.env.CI ? 2 : 0, // Retry failed tests twice on CI server only
  workers: process.env.CI ? 4 : undefined, // Control parallel threads

  // Reporting output locations (keeps project clean)
  reporter: [
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['list'] // Standard readable console output
  ],

  use: {
    baseURL: process.env.BASE_URL || 'http://localhost:3000',
    trace: 'retain-on-failure', // Record full interactive execution steps only on failures
    screenshot: 'only-on-failure', // Capture visual proof if validation fails
    video: 'on-first-retry', // Record mp4 video if a test requires a retry
    ignoreHTTPSErrors: true    // Prevent SSL issues from crashing tests on staging environments
  },

  /* Configure target test browsers */
  projects: [
    { name: 'setup', testMatch: /.*\.setup\.ts/ },
    {
      name: 'chromium',
      use: { 
        ...devices['Desktop Chrome'],
        storageState: 'playwright/.auth/user.json',
      },
      dependencies: ['setup'],
    },
    {
      name: 'firefox',
      use: { 
        ...devices['Desktop Firefox'],
        storageState: 'playwright/.auth/user.json',
      },
      dependencies: ['setup'],
    },
    {
      name: 'webkit',
      use: { 
        ...devices['Desktop Safari'],
        storageState: 'playwright/.auth/user.json',
      },
      dependencies: ['setup'],
    },
  ],
});