import { test, expect } from '@playwright/test';
import { LoginPage } from '../../page-objects/pages/login-page';
import { DashboardPage } from '../../page-objects/pages/dashboard-page';
import { Reporting } from '../../utils/reporting';
import { config } from '../../config/environment';
import { AdminPage } from '@pages/admin-page';

test.describe('Login Page Tests', () => {
  // Before each test, log the test start
  test.beforeEach(({ page }, testInfo) => {
    Reporting.logTestStart(testInfo);
  });

  // After each test, log the test end
  test.afterEach(async ({}, testInfo) => {
    Reporting.logTestEnd(testInfo);
  });

  test('should display login page with all elements', async ({ page }) => {
    Reporting.logStep('Navigating to login page');
    const loginPage = new LoginPage(page);
    await loginPage.navigate();

    Reporting.logStep('Verifying login page elements');
    await expect(page.locator('input[name="username"]')).toBeVisible();
    await expect(page.locator('input[name="password"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
    await expect(page.locator('.orangehrm-login-forgot > p')).toBeVisible();
    await expect(page.locator('.orangehrm-login-branding > img')).toBeVisible();

    Reporting.logInfo('All login page elements are visible');
  });

  test.only('should login successfully with valid credentials', async ({ page }) => {
    Reporting.logStep('Navigating to login page');
    const loginPage = new LoginPage(page);
    await loginPage.navigate();

    Reporting.logStep('Logging in with valid admin credentials');
    await loginPage.login(
      config.credentials.admin.username,
      config.credentials.admin.password
    );

    Reporting.logStep('Verifying successful login');
    const dashboardPage = new DashboardPage(page);
    await expect(page).toHaveURL(/dashboard/);
    const isDashboardLoaded = await dashboardPage.isDashboardLoaded();
    expect(isDashboardLoaded).toBeTruthy();
    Reporting.logInfo('Successfully logged in and redirected to dashboard');
    const adminPage = new AdminPage(page);
    adminPage.clickAdminMenu();
  });

  test('should show error message with invalid credentials', async ({ page }) => {
    Reporting.logStep('Navigating to login page');
    const loginPage = new LoginPage(page);
    await loginPage.navigate();

    Reporting.logStep('Attempting to login with invalid credentials');
    await loginPage.login('invalid_user', 'invalid_password');

    Reporting.logStep('Verifying error message');
    const errorMessage = await loginPage.getErrorMessage();
    expect(errorMessage).toContain('Invalid credentials');

    Reporting.logInfo('Error message displayed as expected');
  });

  test('should be able to navigate to forgot password page', async ({ page }) => {
    Reporting.logStep('Navigating to login page');
    const loginPage = new LoginPage(page);
    await loginPage.navigate();

    Reporting.logStep('Clicking on forgot password link');
    await loginPage.clickForgotPassword();

    Reporting.logStep('Verifying navigation to forgot password page');
    await expect(page).toHaveURL(/requestPasswordResetCode/);
    await expect(page.locator('h6')).toContainText('Reset Password');

    Reporting.logInfo('Successfully navigated to forgot password page');
  });

  test('should login and logout successfully', async ({ page }) => {
    Reporting.logStep('Navigating to login page');
    const loginPage = new LoginPage(page);
    await loginPage.navigate();

    Reporting.logStep('Logging in with valid admin credentials');
    await loginPage.loginAsAdmin();

    const dashboardPage = new DashboardPage(page);
    await expect(page).toHaveURL(/dashboard/);

    Reporting.logStep('Logging out from the dashboard');
    await dashboardPage.logout();

    Reporting.logStep('Verifying redirect back to login page');
    await expect(page).toHaveURL(/login/);
    await expect(page.locator('input[name="username"]')).toBeVisible();

    Reporting.logInfo('Successfully logged out and redirected to login page');
  });

  // Test with different screen sizes (responsive testing)
  test('should display correctly on mobile viewport', async ({ page }) => {
    // Set viewport to mobile size
    await page.setViewportSize({ width: 375, height: 667 });

    Reporting.logStep('Navigating to login page with mobile viewport');
    const loginPage = new LoginPage(page);
    await loginPage.navigate();

    Reporting.logStep('Verifying login page elements on mobile');
    await expect(page.locator('input[name="username"]')).toBeVisible();
    await expect(page.locator('input[name="password"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();

    // Typically, the login form should be responsive and adjusts to the smaller viewport
    // Add any mobile-specific checks here
    
    Reporting.logInfo('Login page displays correctly on mobile viewport');
  });
});