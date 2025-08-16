// utils/test-helpers.ts
import { Page, TestInfo, BrowserContext } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { config } from '../config/environment';

/**
 * Test helper utilities for common test operations
 */
export class TestHelpers {
  /**
   * Generate a random string
   * @param length - Length of the random string
   * @returns Random string
   */
  static generateRandomString(length: number = 8): string {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    const charactersLength = characters.length;
    
    for (let i = 0; i < length; i++) {
      result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }
    
    return result;
  }

  /**
   * Generate a random email
   * @returns Random email address
   */
  static generateRandomEmail(): string {
    return `test.${this.generateRandomString(8)}@example.com`;
  }

  /**
   * Generate a random phone number
   * @returns Random phone number
   */
  static generateRandomPhoneNumber(): string {
    return `555${Math.floor(1000000 + Math.random() * 9000000)}`;
  }

  /**
   * Get test data from a JSON file
   * @param filename - Name of the JSON file
   * @returns Test data object
   */
  static getTestData<T>(filename: string): T {
    const filePath = path.join(__dirname, '../fixtures/test-data', filename);
    const fileContent = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(fileContent) as T;
  }

  /**
   * Save test data to a JSON file
   * @param filename - Name of the JSON file
   * @param data - Data to save
   */
  static saveTestData(filename: string, data: any): void {
    const dirPath = path.join(__dirname, '../fixtures/test-data');
    
    // Create directory if it doesn't exist
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
    
    const filePath = path.join(dirPath, filename);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
  }

  /**
   * Take a screenshot and save it with test metadata
   * @param page - Playwright page object
   * @param testInfo - Playwright test info
   * @param name - Screenshot name
   */
  static async takeScreenshot(page: Page, testInfo: TestInfo, name: string): Promise<void> {
    const screenshotPath = path.join(testInfo.outputDir, `${name}-${Date.now()}.png`);
    await page.screenshot({ path: screenshotPath, fullPage: true });
    testInfo.attachments.push({
      name: `Screenshot: ${name}`,
      contentType: 'image/png',
      path: screenshotPath,
    });
  }

  /**
   * Set up mock responses for API calls
   * @param context - Playwright browser context
   * @param mockResponses - Map of URL patterns to response data
   */
  static async setupMockResponses(
    context: BrowserContext,
    mockResponses: Map<string | RegExp, { status: number; body: any }>
  ): Promise<void> {
    await context.route('**/*', route => {
      const url = route.request().url();
      
      for (const [pattern, response] of mockResponses.entries()) {
        const patternMatches = typeof pattern === 'string'
          ? url.includes(pattern)
          : pattern.test(url);
        
        if (patternMatches) {
          return route.fulfill({
            status: response.status,
            contentType: 'application/json',
            body: JSON.stringify(response.body),
          });
        }
      }
      
      // If no mock matches, continue with the actual request
      return route.continue();
    });
  }

  /**
   * Wait for network requests to complete
   * @param page - Playwright page object
   * @param urlPattern - URL pattern to match (string or RegExp)
   * @param options - Options for waiting
   */
  static async waitForNetworkIdle(
    page: Page,
    urlPattern?: string | RegExp,
    options?: { timeout?: number; idleTime?: number }
  ): Promise<void> {
    const timeout = options?.timeout || config.timeouts.defaultTimeout;
    const idleTime = options?.idleTime || 500;
    
    await page.waitForLoadState('networkidle', { timeout });
    
    if (urlPattern) {
      await page.waitForResponse(urlPattern, { timeout });
      // Wait additional time to ensure all related requests are complete
      await page.waitForTimeout(idleTime);
    }
  }

  /**
   * Clear browser storage (local storage, session storage, cookies)
   * @param context - Playwright browser context
   */
  static async clearBrowserStorage(context: BrowserContext): Promise<void> {
    // Clear cookies
    await context.clearCookies();
    
    // Clear local storage and session storage
    const pages = context.pages();
    if (pages.length > 0) {
      const page = pages[0];
      await page.evaluate(() => {
        localStorage.clear();
        sessionStorage.clear();
      });
    }
  }
}