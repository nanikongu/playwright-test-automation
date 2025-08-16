// page-objects/pages/dashboard-page.ts
import { Page } from '@playwright/test';
import { BasePage } from '../base-page';

/**
 * Page object for the dashboard page
 */
export class DashboardPage extends BasePage {
  // Selectors for dashboard page elements
  private readonly dashboardTitle = '.oxd-text.oxd-text--h6';
  private readonly userDropdown = '.oxd-userdropdown-tab';
  private readonly logoutButton = ':nth-match(.oxd-dropdown-menu > li, 4)';
  private readonly mainMenu = '.oxd-main-menu-item';
  private readonly quickLaunch = '.orangehrm-quick-launch-card';
  private readonly timeAtWork = '.oxd-graph-widget';
  private readonly myActions = '.orangehrm-todo-list';

  /**
   * Constructor for the dashboard page
   * @param page - Playwright page object
   */
  constructor(page: Page) {
    super(page, '/dashboard/index');
  }

  /**
   * Navigate directly to the dashboard
   * Note: This might redirect to login if not authenticated
   */
  async navigate() {
    await this.goto();
    await this.waitForPageLoad();
  }

  /**
   * Check if the dashboard is loaded
   * @returns True if dashboard is loaded
   */
  async isDashboardLoaded(): Promise<boolean> {
    return this.isVisible(this.dashboardTitle);
  }

  /**
   * Get the dashboard title text
   * @returns The dashboard title text
   */
  async getDashboardTitle(): Promise<string> {
    await this.expectToBeVisible(this.dashboardTitle);
    return this.getText(this.dashboardTitle);
  }

  /**
   * Logout from the dashboard
   */
  async logout() {
    await this.click(this.userDropdown);
    await this.page.waitForTimeout(500); // Wait for dropdown animation
    await this.click(this.logoutButton);
    await this.waitForPageLoad();
  }

  /**
   * Navigate to a specific menu item
   * @param menuText - The text of the menu item to click
   */
  async navigateToMenu(menuText: string) {
    await this.click(`${this.mainMenu} >> text="${menuText}"`);
    await this.waitForPageLoad();
  }

  /**
   * Get all quick launch cards
   * @returns An array of quick launch card texts
   */
  async getQuickLaunchItems(): Promise<string[]> {
    const cards = this.page.locator(this.quickLaunch);
    const count = await cards.count();
    const items: string[] = [];
    
    for (let i = 0; i < count; i++) {
      const text = await cards.nth(i).textContent();
      if (text) items.push(text.trim());
    }
    
    return items;
  }

  /**
   * Click on a specific quick launch card
   * @param cardName - The name of the card to click
   */
  async clickQuickLaunchItem(cardName: string) {
    await this.click(`${this.quickLaunch} >> text="${cardName}"`);
    await this.waitForPageLoad();
  }
}