import { test, expect } from '@fixtures/page.fixture.js';
import { loginData } from '@utils/testData/login.js';

test.describe('Authentication & Session Management', () => {
  // Test authenticated dashboard access (utilizing saved storageState)
  test('TC-AUTH-01: Authenticated session should load dashboard directly', async ({ page, dashboardPage }) => {
    await dashboardPage.navigate();
    await expect(page).toHaveURL(/.*dashboard/);
    await expect(dashboardPage.dashboardGrid).toBeVisible();
  });

  // Tests for unauthenticated login behaviors
  test.describe('Unauthenticated Login Scenarios', () => {
    // Clear storageState for unauthenticated login tests
    test.use({ storageState: { cookies: [], origins: [] } });

    test('TC-AUTH-02: Should display error on invalid credentials', async ({ loginPage }) => {
      await loginPage.navigate();
      await loginPage.login('InvalidUser123', 'WrongPassword999!');
      await expect(loginPage.invalidCredentialsAlert).toBeVisible();
      await expect(loginPage.invalidCredentialsAlert).toContainText('Invalid credentials');
    });

    test('TC-AUTH-03: Should enforce required fields validation when inputs are empty', async ({ loginPage }) => {
      await loginPage.navigate();
      await loginPage.login('', '');
      await expect(loginPage.requiredFieldErrors.first()).toBeVisible();
      await expect(loginPage.requiredFieldErrors.first()).toHaveText('Required');
    });

    test('TC-AUTH-04: Password field should mask user input', async ({ loginPage }) => {
      await loginPage.navigate();
      await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
    });

    test('TC-AUTH-05: Valid login via UI should navigate to dashboard', async ({ loginPage, page }) => {
      await loginPage.navigate();
      await loginPage.login(loginData.validUser.username, loginData.validUser.password);
      await page.waitForURL(/.*dashboard/);
      await expect(page).toHaveURL(/.*dashboard/);
    });
  });
});
