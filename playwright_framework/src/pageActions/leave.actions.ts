import { type Page, expect } from '@playwright/test';
import { LeavePage, type ApplyLeaveFormData } from '@pages/leave.page.js';

export class LeaveActions {
  readonly leavePage: LeavePage;

  constructor(page: Page) {
    this.leavePage = new LeavePage(page);
  }

  async submitLeaveRequest(data: ApplyLeaveFormData) {
    await this.leavePage.navigate();
    await this.leavePage.applyLeave(data);
    await expect(this.leavePage.toastAlert).toBeVisible();
  }
}
