import { defineConfig, devices } from '@playwright/test';
import * as dotenv from 'dotenv';
import * as path from 'path';
import '@utils/assertions/custom.matchers.js'; // Ensure matchers are loaded

// Automatically load environment variables from the .env file
dotenv.config();

export default defineConfig({
  testDir: './tests',
  timeout: 30000,              // 30 seconds limit per individual test case
  expect: { 
    timeout: 5000,
    toHaveScreenshot: {
      maxDiffPixelRatio: 0.05,
      threshold: 0.2,
      animations: 'disabled',
    },
  },
  fullyParallel: true,         // Run ALL tests concurrently across CPU cores
  forbidOnly: !!process.env.CI,// Fail build if test.only is left in code on Jenkins
  retries: process.env.CI ? 2 : 0, // Retry failed tests twice on CI server only
  workers: process.env.CI ? 4 : undefined, // Control parallel threads

  // Enterprise Multi-Tier Reporting Stack
  reporter: [
    ['list'], // Standard readable console output
    ['html', { outputFolder: 'playwright-report', open: 'never' }], // Deep interactive Playwright HTML & Trace report
    ['allure-playwright', { 
      detail: true, 
      outputFolder: 'allure-results',
      suiteTitle: true,
      environmentInfo: {
        Framework: 'Playwright TypeScript Enterprise',
        Target_App: 'OrangeHRM',
        Environment: process.env.ENV || 'QA',
        Node_Version: process.version
      }
    }], // Rich visual trend & failure analysis dashboard
    ['junit', { outputFile: 'test-results/junit-results.xml' }], // Machine-readable CI test summary
    ['json', { outputFile: 'test-results/results.json' }], // Structured JSON feed for AI agent root cause triage
    ...(process.env.CI ? [['github']] as any : []) // Inline PR code diff annotations in CI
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