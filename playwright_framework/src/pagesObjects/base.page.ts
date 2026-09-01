import { type Locator, type Page } from '@playwright/test';

/**
 * Base Page Object containing shared layout components, side navigation,
 * header elements, toast alerts, and global loading helpers.
 */
export class BasePage {
  readonly page: Page;

  // Header & User Menu
  readonly headerTitle: Locator;
  readonly userDropdown: Locator;
  readonly userDropdownMenu: Locator;
  readonly logoutLink: Locator;

  // Side Navigation Menu
  readonly sideMenu: Locator;
  readonly adminMenuLink: Locator;
  readonly pimMenuLink: Locator;
  readonly leaveMenuLink: Locator;
  readonly timeMenuLink: Locator;
  readonly dashboardMenuLink: Locator;
  readonly myInfoMenuLink: Locator;

  // Feedback & Loading Locators
  readonly toastAlert: Locator;
  readonly toastTitle: Locator;
  readonly toastMessage: Locator;
  readonly loadingSpinner: Locator;

  constructor(page: Page) {
    this.page = page;

    // Header & User Menu
    this.headerTitle = page.locator('.oxd-topbar-header-breadcrumb h6');
    this.userDropdown = page.locator('.oxd-userdropdown-tab');
    this.userDropdownMenu = page.locator('.oxd-userdropdown-menu');
    this.logoutLink = page.getByRole('menuitem', { name: 'Logout' });

    // Side Navigation
    this.sideMenu = page.locator('.oxd-sidepanel');
    this.adminMenuLink = page.getByRole('link', { name: 'Admin' });
    this.pimMenuLink = page.getByRole('link', { name: 'PIM' });
    this.leaveMenuLink = page.getByRole('link', { name: 'Leave' });
    this.timeMenuLink = page.getByRole('link', { name: 'Time' });
    this.dashboardMenuLink = page.getByRole('link', { name: 'Dashboard' });
    this.myInfoMenuLink = page.getByRole('link', { name: 'My Info' });

    // Toast Notifications & Spinner
    this.toastAlert = page.locator('.oxd-toast');
    this.toastTitle = page.locator('.oxd-toast-title');
    this.toastMessage = page.locator('.oxd-toast-message');
    this.loadingSpinner = page.locator('.oxd-loading-spinner');
  }

  /**
   * Navigate to a path relative to the base URL
   */
  async navigateTo(path: string = '/') {
    await this.page.goto(path);
    await this.waitForPageLoaded();
  }

  /**
   * Wait for network idle and for loading spinners to disappear
   */
  async waitForPageLoaded() {
    await this.page.waitForLoadState('domcontentloaded');
    if (await this.loadingSpinner.isVisible().catch(() => false)) {
      await this.loadingSpinner.waitFor({ state: 'detached' });
    }
  }

  /**
   * Click the user profile dropdown and log out
   */
  async logout() {
    await this.userDropdown.click();
    await this.logoutLink.click();
    await this.page.waitForURL(/.*login/);
  }

  /**
   * Retrieve current toast message text if present
   */
  async getToastMessage(): Promise<string | null> {
    if (await this.toastAlert.isVisible()) {
      return await this.toastMessage.textContent();
    }
    return null;
  }
}
