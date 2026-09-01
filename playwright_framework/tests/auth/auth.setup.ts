import { test as setup } from '@playwright/test';
import { LoginPage } from '@pages/login.page.js';
import { loginData } from '@utils/testData/login.js';
import path from 'path';
import fs from 'fs';

const authFile = path.resolve(process.cwd(), 'playwright/.auth/user.json');

setup('authenticate', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await loginPage.login(loginData.validUser.username, loginData.validUser.password);
    
    // Wait for a successful login indicator
    await page.waitForURL(/.*dashboard/);
    
    // Ensure directory exists
    fs.mkdirSync(path.dirname(authFile), { recursive: true });
    
    // Save authentication state
    await page.context().storageState({ path: authFile });
});
