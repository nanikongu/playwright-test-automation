import { test, expect } from '@playwright/test';
import { LoginPage } from '../../page-objects/pages/login-page';
import { DashboardPage } from '../../page-objects/pages/dashboard-page';
import { AdminPage } from '../../page-objects/pages/admin-page';
import { Reporting } from '../../utils/reporting';
import { config } from '../../config/environment';

test('verify the employee detsils and fill the destils', async ({ page }) => {
    const adminPage = new AdminPage(page);
    adminPage.clickAdminMenu();

})