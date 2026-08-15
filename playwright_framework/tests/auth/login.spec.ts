import { test, expect } from '@fixtures/page.fixture.js';

test.describe('Login Functionality', () => {
  test('should see dashboard after login', async ({ page, loginPage }) => {
    // Navigate directly to dashboard because we are authenticated
    await page.goto('/web/index.php/dashboard/index');

    // Verify successful login
    await expect(page).toHaveURL(/.*dashboard/);
  });
});
