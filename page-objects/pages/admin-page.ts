import { Page } from '@playwright/test';
import { BasePage } from '../base-page';
import { config } from '../../config/environment';

export class AdminPage extends BasePage{

    constructor(page: Page) {
        super(page, config.baseUrl);
    }
/**
 * Page object for the employee page
 */
    private readonly mainMenuButton = 'button[class="oxd-icon-button oxd-main-menu-button"]';
    private readonly adminMenu = '//span[normalize-space()="Admin"]';


   async clickAdminMenu() {
        await this.waitForPageLoad();
        await this.click(this.adminMenu);
        await this.waitForPageLoad();
    }


}