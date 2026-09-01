import { type Page, expect } from '@playwright/test';
import { AttendancePage } from '@pages/attendance.page.js';

export class AttendanceActions {
  readonly attendancePage: AttendancePage;

  constructor(page: Page) {
    this.attendancePage = new AttendancePage(page);
  }

  async punchInWithNote(note: string = 'Automated Punch In') {
    await this.attendancePage.navigateToPunchInOut();
    if (await this.attendancePage.inButton.isVisible()) {
      await this.attendancePage.punchIn(note);
      await expect(this.attendancePage.toastAlert.or(this.attendancePage.outButton)).toBeVisible();
    }
  }

  async punchOutWithNote(note: string = 'Automated Punch Out') {
    await this.attendancePage.navigateToPunchInOut();
    if (await this.attendancePage.outButton.isVisible()) {
      await this.attendancePage.punchOut(note);
      await expect(this.attendancePage.toastAlert.or(this.attendancePage.inButton)).toBeVisible();
    }
  }
}
