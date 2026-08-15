import { test as base } from '@playwright/test';
import { LoginPage } from '@pages/login.page.js';

// Define the fixture type
type Fixtures = {
    loginPage: LoginPage;
};

// Extend the test object
export const test = base.extend<Fixtures>({
    loginPage: async ({ page }, use) => {
        const loginPage = new LoginPage(page);
        await use(loginPage);
    },
});

export { expect } from '@playwright/test';
