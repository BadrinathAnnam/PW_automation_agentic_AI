import { type Locator, type Page } from '@playwright/test';
import { BasePage } from '@pages/base.page.js';

export class DashboardPage extends BasePage {
  readonly dashboardGrid: Locator;
  readonly timeAtWorkCard: Locator;
  readonly punchInOutShortcut: Locator;
  readonly myActionsCard: Locator;
  readonly quickLaunchCard: Locator;
  readonly assignLeaveShortcut: Locator;
  readonly leaveListShortcut: Locator;
  readonly timesheetsShortcut: Locator;

  constructor(page: Page) {
    super(page);
    this.dashboardGrid = page.locator('.orangehrm-dashboard-grid');
    this.timeAtWorkCard = page.locator('.orangehrm-dashboard-widget', { hasText: 'Time at Work' });
    this.punchInOutShortcut = this.timeAtWorkCard.locator('button.oxd-icon-button, i.bi-stopwatch').first();
    this.myActionsCard = page.locator('.orangehrm-dashboard-widget', { hasText: 'My Actions' });
    this.quickLaunchCard = page.locator('.orangehrm-dashboard-widget', { hasText: 'Quick Launch' });
    this.assignLeaveShortcut = page.getByRole('button', { name: 'Assign Leave' });
    this.leaveListShortcut = page.getByRole('button', { name: 'Leave List' });
    this.timesheetsShortcut = page.getByRole('button', { name: 'Timesheets' });
  }

  async navigate() {
    await this.page.goto('/web/index.php/dashboard/index');
    await this.waitForPageLoaded();
  }

  async clickPunchInOutShortcut() {
    await this.punchInOutShortcut.click();
    await this.waitForPageLoaded();
  }
}
