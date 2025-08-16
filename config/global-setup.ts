// config/global-setup.ts
import { FullConfig } from '@playwright/test';
import { config } from './environment';

/**
 * Global setup function that runs before all the tests
 * This can be used for:
 * - Authentication setup, obtaining tokens
 * - Preparing test data
 * - Setting up mock servers
 */
async function globalSetup(fullConfig: FullConfig) {
  console.log(`Running tests in environment: ${config.env}`);
  console.log(`Base URL: ${config.baseUrl}`);
  console.log(`API Base URL: ${config.apiBaseUrl}`);

  // If you need to set up authentication tokens for API tests,
  // you can do that here and store them in process.env or in a file

  // Example: Setting up API authentication token
  // const response = await fetch(`${config.apiBaseUrl}/auth/token`, {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({
  //     username: config.credentials.admin.username,
  //     password: config.credentials.admin.password,
  //   }),
  // });
  // const { token } = await response.json();
  // process.env.API_TOKEN = token;

  // You can also set up initial test data if needed
  // await setupTestData();
}

export default globalSetup;