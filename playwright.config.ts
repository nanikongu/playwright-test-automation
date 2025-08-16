import { PlaywrightTestConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';
globalSetup: require.resolve('./config/global-setup')

// Read from default .env file.
dotenv.config();

// Environment-specific config
dotenv.config({ path: path.resolve(process.cwd(), `.env.${process.env.NODE_ENV || 'development'}`) });

const config: PlaywrightTestConfig = {
  // Directory where tests are located
  testDir: './tests',

  // Maximum time one test can run for
  timeout: 30 * 1000,

  // Fail the build on CI if you accidentally left test.only in the source code
  forbidOnly: !!process.env.CI,

  // Retry on CI only
  retries: process.env.CI ? 2 : 0,

  // Opt out of parallel tests on CI
  workers: process.env.CI ? 1 : undefined,

  // Reporter to use
  reporter: [
    ['html', { outputFolder: 'playwright-report' }],
    ['json', { outputFile: 'test-results/test-results.json' }]
  ],

  // Shared settings for all the projects below
  use: {
    // Base URL to use in actions like `await page.goto('/')`
    baseURL: process.env.BASE_URL, 
    // Collect trace when retrying the failed test
    trace: 'on-first-retry',

    // Take screenshot on failure
    screenshot: 'only-on-failure',

    // Record video on failure
    video: 'on-first-retry',

    // Browser window size
    viewport: { width: 1280, height: 720 },

    // Accept all download prompts
    acceptDownloads: true,

    // Collect browser and page console logs
    launchOptions: {
      logger: {
        isEnabled: (name) => name === 'browser',
        log: (name, severity, message) => console.log(`${name} ${severity}: ${message}`)
      }
    }
  },

  // Configure projects for major browsers
  projects: [
    {
      name: 'chromium',
      use: { 
        ...devices['Desktop Chrome'],
        // Browser specific settings
        launchOptions: {
          args: [
            '--start-fullscreen',
            '--start-maximized',
            '--window-size=1920,1040',
            '--disable-gpu',
            '--disable-dev-shm-usage',
            '--disable-setuid-sandbox',
            '--no-sandbox',
          ]
        },
      },
    },
    // {
    //   name: 'firefox',
    //   use: { ...devices['Desktop Firefox'] },
    // },
    // {
    //   name: 'webkit',
    //   use: { ...devices['Desktop Safari'] },
    // },
    // {
    //   name: 'mobile-chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
    // {
    //   name: 'mobile-safari',
    //   use: { ...devices['iPhone 12'] },
    // },
    // {
    //   name: 'api',
    //   use: { 
    //     baseURL: process.env.API_BASE_URL || 'https://opensource-demo.orangehrmlive.com/web/index.php/api'
    //   },
    // }
  ],

  // Define a global setup
  globalSetup: require.resolve('./config/global-setup'),

  // Web server to start before running tests
  // webServer: {
  //   command: 'npm run start',
  //   port: 3000,
  //   timeout: 120 * 1000,
  //   reuseExistingServer: !process.env.CI,
  // },
};

export default config;