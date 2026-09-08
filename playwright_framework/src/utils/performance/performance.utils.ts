import { Page } from '@playwright/test';

export interface PerformanceMetrics {
  ttfb: number;
  domContentLoaded: number;
  pageLoadTime: number;
  firstContentfulPaint: number;
  transferSizeKB: number;
}

export interface PerformanceBudget {
  maxTtfbMs?: number;
  maxDomContentLoadedMs?: number;
  maxPageLoadTimeMs?: number;
  maxFcpMs?: number;
}

/**
 * Enterprise Performance and Core Web Vitals Audit Utility.
 * Collects real-user web vitals directly from browser navigation and paint timing APIs.
 */
export class PerformanceUtils {
  /**
   * Extracts detailed performance metrics from the active page.
   */
  public static async collectMetrics(page: Page): Promise<PerformanceMetrics> {
    return await page.evaluate(() => {
      const [navEntry] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
      const paintEntries = performance.getEntriesByType('paint');

      const fcpEntry = paintEntries.find((entry) => entry.name === 'first-contentful-paint');

      const ttfb = navEntry ? navEntry.responseStart - navEntry.requestStart : 0;
      const domContentLoaded = navEntry ? navEntry.domContentLoadedEventEnd - navEntry.startTime : 0;
      const pageLoadTime = navEntry ? navEntry.loadEventEnd - navEntry.startTime : 0;
      const firstContentfulPaint = fcpEntry ? fcpEntry.startTime : 0;
      const transferSizeKB = navEntry && navEntry.transferSize ? Math.round(navEntry.transferSize / 1024) : 0;

      return {
        ttfb: Math.round(ttfb),
        domContentLoaded: Math.round(domContentLoaded),
        pageLoadTime: Math.round(pageLoadTime),
        firstContentfulPaint: Math.round(firstContentfulPaint),
        transferSizeKB,
      };
    });
  }

  /**
   * Asserts that the page performance complies with predefined SLA budgets.
   */
  public static async assertBudget(
    page: Page,
    budget: PerformanceBudget = {}
  ): Promise<{ passed: boolean; metrics: PerformanceMetrics; violations: string[] }> {
    const metrics = await this.collectMetrics(page);
    const violations: string[] = [];

    if (budget.maxTtfbMs && metrics.ttfb > budget.maxTtfbMs) {
      violations.push(`TTFB (${metrics.ttfb}ms) exceeded SLA limit (${budget.maxTtfbMs}ms)`);
    }

    if (budget.maxDomContentLoadedMs && metrics.domContentLoaded > budget.maxDomContentLoadedMs) {
      violations.push(`DOM Content Loaded (${metrics.domContentLoaded}ms) exceeded limit (${budget.maxDomContentLoadedMs}ms)`);
    }

    if (budget.maxPageLoadTimeMs && metrics.pageLoadTime > budget.maxPageLoadTimeMs) {
      violations.push(`Full Page Load Time (${metrics.pageLoadTime}ms) exceeded limit (${budget.maxPageLoadTimeMs}ms)`);
    }

    if (budget.maxFcpMs && metrics.firstContentfulPaint > budget.maxFcpMs) {
      violations.push(`FCP (${metrics.firstContentfulPaint}ms) exceeded limit (${budget.maxFcpMs}ms)`);
    }

    return {
      passed: violations.length === 0,
      metrics,
      violations,
    };
  }
}
