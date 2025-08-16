// config/environment.ts
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config();
dotenv.config({ path: path.resolve(process.cwd(), `.env.${process.env.NODE_ENV || 'development'}`) });

// Default environment: development, staging, production
const ENV = process.env.NODE_ENV || 'development';

// Base URLs for different environments
const BASE_URLS = {
  development: 'https://opensource-demo.orangehrmlive.com/web/index.php',
//   staging: 'https://staging-opensource-demo.orangehrmlive.com/web/index.php',
//   production: 'https://production-opensource-demo.orangehrmlive.com/web/index.php',
};

// API URLs for different environments
const API_BASE_URLS = {
  development: 'https://opensource-demo.orangehrmlive.com/web/index.php/api',
  staging: 'https://staging-opensource-demo.orangehrmlive.com/web/index.php/api',
  production: 'https://production-opensource-demo.orangehrmlive.com/web/index.php/api',
};

// User credentials for different environments
const CREDENTIALS = {
  development: {
    admin: {
      username: 'Admin',
      password: 'admin123',
    },
    employee: {
      username: 'employee1',
      password: 'employee123',
    },
  },
  staging: {
    admin: {
      username: process.env.STAGING_ADMIN_USERNAME || 'Admin',
      password: process.env.STAGING_ADMIN_PASSWORD || 'admin123',
    },
    employee: {
      username: process.env.STAGING_EMPLOYEE_USERNAME || 'employee1',
      password: process.env.STAGING_EMPLOYEE_PASSWORD || 'employee123',
    },
  },
  production: {
    admin: {
      username: process.env.PROD_ADMIN_USERNAME || 'Admin',
      password: process.env.PROD_ADMIN_PASSWORD || 'admin123',
    },
    employee: {
      username: process.env.PROD_EMPLOYEE_USERNAME || 'employee1',
      password: process.env.PROD_EMPLOYEE_PASSWORD || 'employee123',
    },
  },
};

// Timeouts for different environments
const TIMEOUTS = {
  development: {
    defaultTimeout: 30000,
    slowTimeout: 60000,
  },
  staging: {
    defaultTimeout: 45000,
    slowTimeout: 90000,
  },
  production: {
    defaultTimeout: 60000,
    slowTimeout: 120000,
  },
};

// Export environment configurations
export const config = {
  env: ENV,
  baseUrl: process.env.BASE_URL || BASE_URLS[ENV as keyof typeof BASE_URLS],
  apiBaseUrl: process.env.API_BASE_URL || API_BASE_URLS[ENV as keyof typeof API_BASE_URLS],
  credentials: CREDENTIALS[ENV as keyof typeof CREDENTIALS],
  timeouts: TIMEOUTS[ENV as keyof typeof TIMEOUTS],
  headless: process.env.HEADLESS === 'true',
  slowMo: parseInt(process.env.SLOW_MO || '0', 10),
  viewport: {
    width: parseInt(process.env.VIEWPORT_WIDTH || '1280', 10),
    height: parseInt(process.env.VIEWPORT_HEIGHT || '720', 10),
  },
  screenshots: process.env.SCREENSHOTS || 'only-on-failure',
  video: process.env.VIDEO || 'on-first-retry',
  tracing: process.env.TRACING || 'on-first-retry',
};