import { test, expect } from '@fixtures/page.fixture.js';
import { PerformanceUtils } from '@utils/performance/performance.utils.js';

test.describe('Core Web Vitals & Performance Budget Audit Suite', () => {

  test('TC-PERF-001: Should audit Login Page load performance and SLA budgets @performance @smoke', async ({ page }) => {
    await page.goto('/web/index.php/auth/login');
    await expect(page.getByPlaceholder('Username')).toBeVisible();

    const result = await PerformanceUtils.assertBudget(page, {
      maxTtfbMs: 3000,
      maxPageLoadTimeMs: 8000,
      maxDomContentLoadedMs: 5000,
    });

    // Output performance metrics for test report telemetry
    console.log(`[Performance Report] Login Page:`, result.metrics);
    expect(result.violations).toEqual([]);
    expect(result.metrics.pageLoadTime).toBeGreaterThan(0);
  });

  test('TC-PERF-002: Should audit Dashboard interactive rendering metrics @performance @regression', async ({ page }) => {
    await page.goto('/web/index.php/dashboard/index');
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();

    const metrics = await PerformanceUtils.collectMetrics(page);

    console.log(`[Performance Report] Dashboard Page:`, metrics);
    expect(metrics.domContentLoaded).toBeGreaterThanOrEqual(0);
  });
});
