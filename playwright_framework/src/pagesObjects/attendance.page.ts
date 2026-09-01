import { type Locator, type Page } from '@playwright/test';
import { BasePage } from '@pages/base.page.js';

export class AttendancePage extends BasePage {
  // Top Navigation Bar
  readonly topNavAttendanceDropdown: Locator;
  readonly punchInOutOption: Locator;
  readonly myRecordsOption: Locator;
  readonly employeeRecordsOption: Locator;
  readonly configurationOption: Locator;

  // Punch Form Controls
  readonly punchCardHeader: Locator;
  readonly dateInput: Locator;
  readonly timeInput: Locator;
  readonly noteTextarea: Locator;
  readonly inButton: Locator;
  readonly outButton: Locator;
  readonly punchedInStatusText: Locator;

  // Records View
  readonly recordsDateInput: Locator;
  readonly recordsTable: Locator;
  readonly recordCards: Locator;

  constructor(page: Page) {
    super(page);

    // Navigation
    this.topNavAttendanceDropdown = page.locator('.oxd-topbar-body-nav-tab-item', { hasText: 'Attendance' });
    this.punchInOutOption = page.getByRole('menuitem', { name: 'Punch In/Out' });
    this.myRecordsOption = page.getByRole('menuitem', { name: 'My Records' });
    this.employeeRecordsOption = page.getByRole('menuitem', { name: 'Employee Records' });
    this.configurationOption = page.getByRole('menuitem', { name: 'Configuration' });

    // Punch Form
    this.punchCardHeader = page.locator('.orangehrm-card-container h6').first();
    this.dateInput = page.locator('.oxd-input-group:has-text("Date") input');
    this.timeInput = page.locator('.oxd-input-group:has-text("Time") input');
    this.noteTextarea = page.getByPlaceholder('Type here');
    this.inButton = page.getByRole('button', { name: 'In' });
    this.outButton = page.getByRole('button', { name: 'Out' });
    this.punchedInStatusText = page.locator('.orangehrm-attendance-card-tag');

    // Records
    this.recordsDateInput = page.locator('.oxd-input-group:has-text("Date") input').first();
    this.recordsTable = page.locator('.oxd-table');
    this.recordCards = page.locator('.oxd-table-card');
  }

  async navigate() {
    await this.page.goto('/web/index.php/attendance/punchIn');
    await this.waitForPageLoaded();
  }

  async navigateToPunchInOut() {
    await this.page.goto('/web/index.php/attendance/punchIn');
    await this.waitForPageLoaded();
  }

  async navigateToMyRecords() {
    await this.page.goto('/web/index.php/attendance/viewMyAttendanceRecord');
    await this.waitForPageLoaded();
  }

  async punchIn(note?: string) {
    if (await this.inButton.isVisible()) {
      if (note) {
        await this.noteTextarea.fill(note);
      }
      await this.inButton.click();
      await this.waitForPageLoaded();
    }
  }

  async punchOut(note?: string) {
    if (await this.outButton.isVisible()) {
      if (note) {
        await this.noteTextarea.fill(note);
      }
      await this.outButton.click();
      await this.waitForPageLoaded();
    }
  }
}
