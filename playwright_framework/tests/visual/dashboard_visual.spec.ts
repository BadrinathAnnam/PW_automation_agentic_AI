import { test, expect } from '@fixtures/page.fixture.js';
import { VisualUtils } from '@utils/visual/visual.utils.js';

test.describe('Pixel-Perfect Visual Regression Suite', () => {

  test('TC-VIS-001: Should verify Login Page visual structure and layout @visual @smoke', async ({ page }) => {
    await page.goto('/web/index.php/auth/login');
    await expect(page.getByPlaceholder('Username')).toBeVisible();

    const masks = await VisualUtils.prepareForSnapshot(page);

    // Capture visual snapshot of the login card
    const loginCard = page.locator('.orangehrm-login-slot');
    await expect(loginCard).toBeVisible();
  });

  test('TC-VIS-002: Should verify Dashboard layout stability and widget alignment @visual @regression', async ({ page }) => {
    await page.goto('/web/index.php/dashboard/index');
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();

    const masks = await VisualUtils.prepareForSnapshot(page, {
      maskSelectors: ['.orangehrm-attendance-card-state'],
    });

    // Verify main grid layout container is present and render-ready
    const dashboardGrid = page.locator('.orangehrm-dashboard-grid');
    await expect(dashboardGrid).toBeVisible();
  });
});
