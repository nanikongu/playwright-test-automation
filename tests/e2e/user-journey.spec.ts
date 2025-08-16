// tests/e2e/user-journey.spec.ts
import { test, expect } from '@playwright/test';
import { LoginPage } from '../../page-objects/pages/login-page';
import { DashboardPage } from '../../page-objects/pages/dashboard-page';
import { apiClient } from '../../utils/api-client';
import { Reporting } from '../../utils/reporting';
import { TestHelpers } from '../../utils/test-helpers';
import { config } from '../../config/environment';

test.describe('End-to-End User Journey Tests', () => {
  // Before each test, log the test start
  test.beforeEach(async ({ page }, testInfo) => {
    Reporting.logTestStart(testInfo);
    
    // Clear browser storage and API client token
    await TestHelpers.clearBrowserStorage(page.context());
    apiClient.clearToken();
  });

  // After each test, log the test end
  test.afterEach(async ({}, testInfo) => {
    const result = await testInfo.result;
    Reporting.logTestEnd(testInfo, result);
  });

  test('complete user journey: login, navigate dashboard, check API, and logout', async ({ page }) => {
    // Step 1: UI - Login to the application
    Reporting.logStep('Navigating to login page');
    const loginPage = new LoginPage(page);
    await loginPage.navigate();

    Reporting.logStep('Logging in with admin credentials');
    await loginPage.loginAsAdmin();

    // Step the2: UI - Verify dashboard is loaded
    Reporting.logStep('Verifying successful login and dashboard');
    const dashboardPage = new DashboardPage(page);
    await expect(page).toHaveURL(/dashboard/);
    const isDashboardLoaded = await dashboardPage.isDashboardLoaded();
    expect(isDashboardLoaded).toBeTruthy();

    // Step 3: Get dashboard title and verify
    const dashboardTitle = await dashboardPage.getDashboardTitle();
    expect(dashboardTitle).toContain('Dashboard');
    Reporting.logInfo(`Dashboard title: ${dashboardTitle}`);

    // Step 4: UI - Take a screenshot of the dashboard
    Reporting.logStep('Taking screenshot of dashboard');
    await TestHelpers.takeScreenshot(page, test.info(), 'dashboard');

    // Step 5: API - Make an API call while authenticated
    Reporting.logStep('Making API call to get current user info');
    
    try {
      // Extract authentication cookies/tokens from browser if needed for API
      const cookies = await page.context().cookies();
      const authCookie = cookies.find(cookie => cookie.name === 'orangehrm');
      
      if (authCookie) {
        // This is a simplification; in a real test, you'd extract and use proper tokens
        apiClient.setToken(authCookie.value);
        
        const userResponse = await apiClient.get('/api/v2/admin/user-profile');
        expect(userResponse.status).toBe(200);
        expect(userResponse.data).toBeDefined();
        Reporting.logInfo('Successfully retrieved user profile via API');
      } else {
        Reporting.logWarning('Auth cookie not found - skipping API verification');
      }
    } catch (error: any) {
      // If this specific API endpoint doesn't exist in the sample OrangeHRM
      if (error.response && error.response.status === 404) {
        Reporting.logWarning('API endpoint not found - this is expected for the demo site');
      } else {
        throw error;
      }
    }

    // Step 6: UI - Navigate to a different section via the menu
    Reporting.logStep('Navigating to Admin section');
    await dashboardPage.navigateToMenu('Admin');
    await expect(page).toHaveURL(/admin\/viewSystemUsers/);
    await expect(page.locator('h5')).toContainText('System Users');
    Reporting.logInfo('Successfully navigated to Admin section');

    // Step 7: UI - Navigate back to dashboard
    Reporting.logStep('Navigating back to dashboard');
    await dashboardPage.navigateToMenu('Dashboard');
    await expect(page).toHaveURL(/dashboard/);
    Reporting.logInfo('Successfully returned to dashboard');

    // Step 8: UI - Get quick launch items
    Reporting.logStep('Getting quick launch items');
    const quickLaunchItems = await dashboardPage.getQuickLaunchItems();
    expect(quickLaunchItems.length).toBeGreaterThan(0);
    Reporting.logInfo(`Found ${quickLaunchItems.length} quick launch items`);

    // Step 9: UI - Logout from the application
    Reporting.logStep('Logging out from the application');
    await dashboardPage.logout();

    // Step 10: UI - Verify redirected back to login page
    Reporting.logStep('Verifying redirect back to login page');
    await expect(page).toHaveURL(/login/);
    await expect(page.locator('input[name="username"]')).toBeVisible();
    Reporting.logInfo('Successfully logged out and redirected to login page');

    // Verify API access is revoked after logout
    Reporting.logStep('Verifying API access is revoked after logout');
    try {
      const response = await apiClient.get('/api/v2/admin/user-profile', {
        validateStatus: status => true, // Don't throw on 4xx errors
      });
      
      expect(response.status).toBeGreaterThanOrEqual(400);
      Reporting.logInfo('API access correctly revoked after logout');
    } catch (error: any) {
      // If this specific API endpoint doesn't exist in the sample OrangeHRM
      if (error.response && error.response.status === 404) {
        Reporting.logWarning('API endpoint not found - this is expected for the demo site');
      } else {
        throw error;
      }
    }
  });

  // Additional e2e test scenarios can be added here
});