import { type Locator, type Page } from '@playwright/test';
import { BasePage } from '@pages/base.page.js';

export class AdminPage extends BasePage {
  // Top Filter Controls
  readonly usernameSearchInput: Locator;
  readonly userRoleDropdown: Locator;
  readonly employeeNameSearchInput: Locator;
  readonly statusDropdown: Locator;
  readonly searchButton: Locator;
  readonly resetButton: Locator;
  readonly addUserButton: Locator;

  // Records Table
  readonly userTable: Locator;
  readonly userRecordCards: Locator;
  readonly noRecordsFoundText: Locator;

  constructor(page: Page) {
    super(page);

    // Filters
    this.usernameSearchInput = page.locator('.oxd-input-group:has-text("Username") input');
    this.userRoleDropdown = page.locator('.oxd-input-group:has-text("User Role") .oxd-select-text');
    this.employeeNameSearchInput = page.locator('.oxd-input-group:has-text("Employee Name") input');
    this.statusDropdown = page.locator('.oxd-input-group:has-text("Status") .oxd-select-text');
    this.searchButton = page.getByRole('button', { name: 'Search' });
    this.resetButton = page.getByRole('button', { name: 'Reset' });
    this.addUserButton = page.getByRole('button', { name: 'Add' });

    // Table
    this.userTable = page.locator('.oxd-table');
    this.userRecordCards = page.locator('.oxd-table-card');
    this.noRecordsFoundText = page.getByText('No Records Found');
  }

  async navigate() {
    await this.page.goto('/web/index.php/admin/viewSystemUsers');
    await this.waitForPageLoaded();
  }

  async searchUserByUsername(username: string) {
    await this.usernameSearchInput.fill(username);
    await this.searchButton.click();
    await this.waitForPageLoaded();
  }

  async searchUserByRole(roleName: string) {
    await this.userRoleDropdown.click();
    await this.page.getByRole('option', { name: roleName }).click();
    await this.searchButton.click();
    await this.waitForPageLoaded();
  }
}
