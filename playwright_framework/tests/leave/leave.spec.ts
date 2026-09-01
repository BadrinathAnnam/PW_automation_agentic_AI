import { test, expect } from '@fixtures/page.fixture.js';

test.describe('Leave Management', () => {
  test('TC-LEV-01: Should navigate to Leave List and verify table layout', async ({ leavePage }) => {
    await leavePage.navigate();
    await expect(leavePage.leaveListTab).toBeVisible();
    await expect(leavePage.searchButton).toBeVisible();
    await expect(leavePage.leaveRecordsTable).toBeVisible();
  });

  test('TC-LEV-02: Should navigate to Apply Leave form and verify controls', async ({ leavePage }) => {
    await leavePage.navigate();
    await leavePage.clickApplyTab();
    await expect(leavePage.leaveTypeDropdown).toBeVisible();
    await expect(leavePage.fromDateInput).toBeVisible();
    await expect(leavePage.applyButton).toBeVisible();
  });
});
