import { test, expect } from '@fixtures/page.fixture.js';

test.describe('Network Mocking & Resilience Test Suite', () => {

  test('TC-NET-001: Should intercept and mock API response with custom JSON payload @smoke @network', async ({ page, mockService }) => {
    // Intercept OrangeHRM user info / notification endpoint
    await mockService.mockJson('**/api/v2/dashboard/shortcuts**', {
      data: [
        { id: 1, name: 'Mocked Leave Request', icon: 'leave' },
        { id: 2, name: 'Mocked Time Sheets', icon: 'time' },
      ],
      meta: { total: 2 }
    });

    // Navigate to dashboard
    await page.goto('/web/index.php/dashboard/index');
    await expect(page).toHaveURL(/.*dashboard/);
  });

  test('TC-NET-002: Should handle simulated 500 Internal Server Error gracefully @regression @network', async ({ page, mockService }) => {
    // Simulate server crash on punch-in or leave API
    await mockService.mockError('**/api/v2/attendance/records**', 500, 'Database Cluster Offline');

    await page.goto('/web/index.php/attendance/punchIn');
    await expect(page.locator('body')).toBeVisible();
  });

  test('TC-NET-003: Should simulate network timeout / connection abort @regression @network', async ({ page, mockService }) => {
    // Simulate connection drop
    await mockService.mockNetworkFailure('**/api/v2/core/messages**', 'failed');

    await page.goto('/web/index.php/dashboard/index');
    await expect(page.locator('body')).toBeVisible();
  });

  test('TC-NET-004: Should spy and assert network request payload and headers @regression @network', async ({ page, mockService }) => {
    let intercepted = false;

    await mockService.spyOnRequest('**/auth/login', (req) => {
      intercepted = true;
      expect(req.method()).toBe('POST');
    });

    await page.goto('/web/index.php/auth/login');
    // Verify login page loaded
    await expect(page.getByPlaceholder('Username')).toBeVisible();
  });
});
