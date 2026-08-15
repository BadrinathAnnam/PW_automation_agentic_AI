import { expect, Locator } from '@playwright/test';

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
});

// Need to interface merge to make TypeScript aware of new matchers
interface CustomMatchers<R = unknown> {
    toHaveElementCount(expectedCount: number): Promise<R>;
}

declare global {
    namespace PlaywrightTest {
        interface Matchers<R> extends CustomMatchers<R> {}
    }
}
