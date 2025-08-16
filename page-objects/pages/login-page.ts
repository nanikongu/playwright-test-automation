import { Page } from '@playwright/test';
import { BasePage } from '../base-page';
import { config } from '../../config/environment';

/**
 * Page object for the login page
 */
export class LoginPage extends BasePage {
  // Selectors for login page elements
  private readonly usernameInput = 'input[name="username"]';
  private readonly passwordInput = 'input[name="password"]';
  private readonly loginButton = 'button[type="submit"]';
  private readonly errorMessage = '.oxd-alert-content--error';
  private readonly forgotPasswordLink = '.orangehrm-login-forgot > p';
  private readonly brandLogo = '.orangehrm-login-branding > img';

  /**
   * Constructor for the login page
   * @param page - Playwright page object
   */
  constructor(page: Page) {
    super(page, config.baseUrl);
  }

  /**
   * Navigate to the login page
   */
  async navigate() {
    await this.goto();
    await this.waitForPageLoad();
    // Verify that the login page is loaded by checking for the brand logo
    await this.expectToBeVisible(this.brandLogo);
  }

  /**
   * Login with the given credentials
   * @param username - Username
   * @param password - Password
   */
  async login(username: string, password: string) {
    await this.fill(this.usernameInput, username);
    await this.fill(this.passwordInput, password);
    await this.click(this.loginButton);
    await this.waitForPageLoad();
  }

  /**
   * Login with default admin credentials
   */
  async loginAsAdmin() {
    await this.login(
      config.credentials.admin.username,
      config.credentials.admin.password
    );
  }

  /**
   * Login with default employee credentials
   */
  async loginAsEmployee() {
    await this.login(
      config.credentials.employee.username,
      config.credentials.employee.password
    );
  }

  /**
   * Click on the forgot password link
   */
  async clickForgotPassword() {
    await this.click(this.forgotPasswordLink);
    await this.waitForPageLoad();
  }

  /**
   * Get the error message text when login fails
   * @returns The error message text
   */
  async getErrorMessage(): Promise<string> {
    await this.expectToBeVisible(this.errorMessage);
    return this.getText(this.errorMessage);
  }

  /**
   * Check if login was successful
   * @returns True if login was successful (redirected away from login page)
   */
  async isLoginSuccessful(): Promise<boolean> {
    try {
      // After successful login, we should be redirected away from login page
      await this.page.waitForURL(url => !url.pathname.includes('/auth/login'), {
        timeout: config.timeouts.defaultTimeout
      });
      return true;
    } catch (error) {
      return false;
    }
  }
}