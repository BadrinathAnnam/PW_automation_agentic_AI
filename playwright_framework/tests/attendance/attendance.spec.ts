import { test, expect } from '@fixtures/page.fixture.js';
import { AttendanceFactory } from '@factories/attendance.factory.js';

test.describe('Time & Attendance Tracking', () => {
  test('TC-ATT-01: Should navigate to Punch In/Out screen and verify form elements', async ({ attendancePage }) => {
    await attendancePage.navigateToPunchInOut();
    await expect(attendancePage.inButton.or(attendancePage.outButton)).toBeVisible();
    await expect(attendancePage.dateInput).toBeVisible();
  });

  test('TC-ATT-02: Should perform Punch In/Out action cycle with note', async ({ attendancePage }) => {
    const punchData = AttendanceFactory.createPunchData();

    await attendancePage.navigateToPunchInOut();

    // If "In" button is visible, punch in; otherwise punch out
    if (await attendancePage.inButton.isVisible()) {
      await attendancePage.punchIn(`In: ${punchData.note}`);
      await expect(attendancePage.toastAlert.or(attendancePage.outButton)).toBeVisible();
    } else if (await attendancePage.outButton.isVisible()) {
      await attendancePage.punchOut(`Out: ${punchData.note}`);
      await expect(attendancePage.toastAlert.or(attendancePage.inButton)).toBeVisible();
    }
  });

  test('TC-ATT-03: Should view My Records table', async ({ attendancePage }) => {
    await attendancePage.navigateToMyRecords();
    await expect(attendancePage.recordsDateInput).toBeVisible();
    await expect(attendancePage.recordsTable).toBeVisible();
  });
});
