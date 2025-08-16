import { Page, Locator, expect } from '@playwright/test';
import { config } from '../config/environment';

/**
 * Base Page Object with common methods for all pages
 */
export class BasePage {
  /**
   * Constructor for the base page
   * @param page - Playwright page object
   * @param path - Path to append to the base URL
   */
  constructor(protected page: Page, protected path: string = '') {}

  /**
   * Navigate to the page
   * @param options - Navigation options
   * @returns Promise that resolves when navigation is complete
   */
  async goto(options = {}) {
    return this.page.goto(`${this.path}`, {
      timeout: config.timeouts.defaultTimeout,
      waitUntil: 'domcontentloaded',
      ...options,
    });
  }

  /**
   * Wait for the page to be fully loaded
   */
  async waitForPageLoad() {
    await this.page.waitForLoadState('load');
    await this.page.waitForLoadState('domcontentloaded');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Wait for a specific time
   * @param ms - Time to wait in milliseconds
   */
  async wait(ms: number) {
    await this.page.waitForTimeout(ms);
  }

  /**
   * Get an element by selector
   * @param selector - CSS or XPath selector
   * @returns Locator for the element
   */
  getElement(selector: string): Locator {
    return this.page.locator(selector);
  }

  /**
   * Click on an element
   * @param selector - CSS or XPath selector
   * @param options - Click options
   */
  async click(selector: string, options = {}) {
    await this.getElement(selector).waitFor({ state: 'visible' });
    await this.getElement(selector).click(options);
  }

  /**
   * Fill a form field
   * @param selector - CSS or XPath selector
   * @param value - Value to fill
   * @param options - Fill options
   */
  async fill(selector: string, value: string, options = {}) {
    await this.getElement(selector).fill(value, options);
  }

  /**
   * Get text content of an element
   * @param selector - CSS or XPath selector
   * @returns Text content of the element
   */
  async getText(selector: string): Promise<string> {
    return this.getElement(selector).textContent() as Promise<string>;
  }

  /**
   * Check if an element is visible
   * @param selector - CSS or XPath selector
   * @returns True if element is visible
   */
  async isVisible(selector: string): Promise<boolean> {
    return this.getElement(selector).isVisible();
  }

  /**
   * Take a screenshot
   * @param name - Name for the screenshot
   */
  async takeScreenshot(name: string) {
    await this.page.screenshot({
      path: `./screenshots/${name}-${Date.now()}.png`,
      fullPage: true,
    });
  }

  /**
   * Expect element to be visible
   * @param selector - CSS or XPath selector
   * @param message - Custom message for the assertion
   */
  async expectToBeVisible(selector: string, message?: string) {
    await expect(this.getElement(selector), message).toBeVisible();
  }

  /**
   * Expect element to have text
   * @param selector - CSS or XPath selector
   * @param text - Expected text
   * @param message - Custom message for the assertion
   */
  async expectToHaveText(selector: string, text: string | RegExp, message?: string) {
    await expect(this.getElement(selector), message).toHaveText(text);
  }

  /**
   * Expect page to have URL
   * @param url - Expected URL (can be a string or RegExp)
   * @param message - Custom message for the assertion
   */
  async expectToHaveURL(url: string | RegExp, message?: string) {
    await expect(this.page, message).toHaveURL(url);
  }


}