import { type Locator, type Page } from '@playwright/test';
import { BasePage } from '@pages/base.page.js';

export interface ApplyLeaveFormData {
  leaveType: string;
  fromDate: string;
  toDate?: string;
  comments?: string;
}

export class LeavePage extends BasePage {
  // Top Navigation Tabs
  readonly applyTab: Locator;
  readonly myLeaveTab: Locator;
  readonly leaveListTab: Locator;
  readonly assignLeaveTab: Locator;

  // Apply Leave Form Controls
  readonly leaveTypeDropdown: Locator;
  readonly fromDateInput: Locator;
  readonly toDateInput: Locator;
  readonly commentsTextarea: Locator;
  readonly applyButton: Locator;
  readonly balanceText: Locator;

  // Leave List Filters & Records
  readonly leaveListFromDateInput: Locator;
  readonly leaveListToDateInput: Locator;
  readonly leaveListEmployeeNameInput: Locator;
  readonly searchButton: Locator;
  readonly resetButton: Locator;
  readonly leaveRecordsTable: Locator;
  readonly leaveRecordCards: Locator;

  constructor(page: Page) {
    super(page);

    // Top Navigation Tabs
    this.applyTab = page.getByRole('link', { name: 'Apply' });
    this.myLeaveTab = page.getByRole('link', { name: 'My Leave' });
    this.leaveListTab = page.getByRole('link', { name: 'Leave List' });
    this.assignLeaveTab = page.getByRole('link', { name: 'Assign Leave' });

    // Apply Leave Form
    this.leaveTypeDropdown = page.locator('.oxd-select-text').first();
    this.fromDateInput = page.locator('.oxd-input-group:has-text("From Date") input');
    this.toDateInput = page.locator('.oxd-input-group:has-text("To Date") input');
    this.commentsTextarea = page.locator('textarea').first();
    this.applyButton = page.getByRole('button', { name: 'Apply' });
    this.balanceText = page.locator('.orangehrm-leave-balance-text');

    // Leave List Controls
    this.leaveListFromDateInput = page.locator('.oxd-input-group:has-text("From Date") input');
    this.leaveListToDateInput = page.locator('.oxd-input-group:has-text("To Date") input');
    this.leaveListEmployeeNameInput = page.locator('.oxd-input-group:has-text("Employee Name") input');
    this.searchButton = page.getByRole('button', { name: 'Search' });
    this.resetButton = page.getByRole('button', { name: 'Reset' });
    this.leaveRecordsTable = page.locator('.oxd-table');
    this.leaveRecordCards = page.locator('.oxd-table-card');
  }

  async navigate() {
    await this.page.goto('/web/index.php/leave/viewLeaveList');
    await this.waitForPageLoaded();
  }

  async clickApplyTab() {
    await this.applyTab.click();
    await this.waitForPageLoaded();
  }

  async clickLeaveListTab() {
    await this.leaveListTab.click();
    await this.waitForPageLoaded();
  }

  async clickMyLeaveTab() {
    await this.myLeaveTab.click();
    await this.waitForPageLoaded();
  }

  async applyLeave(data: ApplyLeaveFormData) {
    await this.clickApplyTab();
    await this.leaveTypeDropdown.click();
    await this.page.getByRole('option', { name: data.leaveType }).click();
    await this.fromDateInput.fill(data.fromDate);
    if (data.toDate) {
      await this.toDateInput.fill(data.toDate);
    }
    if (data.comments) {
      await this.commentsTextarea.fill(data.comments);
    }
    await this.applyButton.click();
    await this.waitForPageLoaded();
  }
}
