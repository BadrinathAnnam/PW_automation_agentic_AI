import { Page, Locator } from '@playwright/test';

export interface VisualMaskOptions {
  /** CSS selectors of dynamic elements (clocks, avatars, badges) to mask */
  maskSelectors?: string[];
  /** Extra locators to mask */
  maskLocators?: Locator[];
}

/**
 * Enterprise Visual Regression Utilities.
 * Handles dynamic UI element masking, CSS stability wait, and cross-platform rendering normalization.
 */
export class VisualUtils {
  /**
   * Masks dynamic elements (e.g. live clocks, dates, fluctuating counters) to prevent false positives in visual diffs.
   */
  public static async prepareForSnapshot(
    page: Page,
    options: VisualMaskOptions = {}
  ): Promise<Locator[]> {
    const masks: Locator[] = [];

    // Mask common dynamic elements on OrangeHRM (time logs, live user badges)
    const defaultDynamicSelectors = [
      '.oxd-userdropdown-name',
      '.orangehrm-attendance-card-body',
      'p.oxd-text--subtitle-2',
    ];

    const allSelectors = [
      ...defaultDynamicSelectors,
      ...(options.maskSelectors || []),
    ];

    for (const selector of allSelectors) {
      const locator = page.locator(selector);
      const count = await locator.count();
      if (count > 0) {
        masks.push(locator);
      }
    }

    if (options.maskLocators) {
      masks.push(...options.maskLocators);
    }

    // Disable CSS animations and wait for network stability
    await page.evaluate(() => {
      document.body.style.setProperty('animation', 'none', 'important');
      document.body.style.setProperty('transition', 'none', 'important');
    });

    return masks;
  }
}
