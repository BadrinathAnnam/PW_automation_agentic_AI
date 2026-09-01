import { test, expect } from '@fixtures/page.fixture.js';

test.describe('Admin - System User Management', () => {
  test('TC-ADM-01: Should search system user by username', async ({ adminPage }) => {
    await adminPage.navigate();
    await adminPage.searchUserByUsername('Admin');
    await expect(adminPage.userRecordCards.first()).toBeVisible();
    await expect(adminPage.userRecordCards.first()).toContainText('Admin');
  });

  test('TC-ADM-02: Should display system user table with Add User action', async ({ adminPage }) => {
    await adminPage.navigate();
    await expect(adminPage.addUserButton).toBeVisible();
    await expect(adminPage.userTable).toBeVisible();
  });
});
