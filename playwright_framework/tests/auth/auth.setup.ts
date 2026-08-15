import { test as setup } from '@playwright/test';
import { LoginPage } from '@pages/login.page.js';
import { loginData } from '@utils/testData/login.js';
import path from 'path';

const authFile = path.join(__dirname, '../../playwright/.auth/user.json');

setup('authenticate', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await loginPage.login(loginData.validUser.username, loginData.validUser.password);
    
    // Wait for a successful login indicator
    await page.waitForURL(/.*dashboard/);
    
    // Save authentication state
    await page.context().storageState({ path: authFile });
});
