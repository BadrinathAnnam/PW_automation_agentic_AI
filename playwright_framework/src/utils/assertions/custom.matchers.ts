import { expect, type Locator, type Page } from '@playwright/test';

/**
 * Custom assertions for OrangeHRMS project.
 */
expect.extend({
  async toHaveElementCount(locator: Locator, expectedCount: number) {
    const count = await locator.count();
    const pass = count === expectedCount;
    if (pass) {
      return {
        message: () => `expected ${locator} not to have count ${expectedCount}`,
        pass: true,
      };
    } else {
      return {
        message: () => `expected ${locator} to have count ${expectedCount}, but found ${count}`,
        pass: false,
      };
    }
  },

  async toHaveToastMessage(page: Page, expectedMessage: string) {
    const toast = page.locator('.oxd-toast');
    await toast.waitFor({ state: 'visible', timeout: 5000 });
    const text = (await toast.textContent()) || '';
    const pass = text.includes(expectedMessage);

    return {
      message: () => `expected page to have toast containing "${expectedMessage}", but found "${text}"`,
      pass,
    };
  },
});

// Need to interface merge to make TypeScript aware of new matchers
interface CustomMatchers<R = unknown> {
  toHaveElementCount(expectedCount: number): Promise<R>;
  toHaveToastMessage(expectedMessage: string): Promise<R>;
}

declare global {
  namespace PlaywrightTest {
    interface Matchers<R> extends CustomMatchers<R> {}
  }
}

export {};
