import { type Page, expect } from '@playwright/test';
import { LoginPage } from '@pages/login.page.js';
import { DashboardPage } from '@pages/dashboard.page.js';

export class AuthActions {
  readonly loginPage: LoginPage;
  readonly dashboardPage: DashboardPage;

  constructor(page: Page) {
    this.loginPage = new LoginPage(page);
    this.dashboardPage = new DashboardPage(page);
  }

  async performLogin(username: string, password: string) {
    await this.loginPage.navigate();
    await this.loginPage.login(username, password);
  }

  async performLogout() {
    await this.dashboardPage.logout();
  }

  async verifyLoginErrorMessage(expectedError: string) {
    await expect(this.loginPage.invalidCredentialsAlert).toBeVisible();
    await expect(this.loginPage.invalidCredentialsAlert).toContainText(expectedError);
  }
}
