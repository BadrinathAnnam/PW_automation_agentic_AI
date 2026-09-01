import { type Locator, type Page } from '@playwright/test';
import { BasePage } from '@pages/base.page.js';

export class LoginPage extends BasePage {
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly invalidCredentialsAlert: Locator;
  readonly requiredFieldErrors: Locator;
  readonly forgotPasswordLink: Locator;

  constructor(page: Page) {
    super(page);
    this.usernameInput = page.getByPlaceholder('Username');
    this.passwordInput = page.getByPlaceholder('Password');
    this.loginButton = page.getByRole('button', { name: 'Login' });
    this.invalidCredentialsAlert = page.getByRole('alert');
    this.requiredFieldErrors = page.locator('.oxd-input-field-error-message');
    this.forgotPasswordLink = page.getByText('Forgot your password?');
  }

  async navigate() {
    await this.page.goto('/web/index.php/auth/login');
    await this.waitForPageLoaded();
  }

  async login(username: string, password: string) {
    if (username) {
      await this.usernameInput.fill(username);
    }
    if (password) {
      await this.passwordInput.fill(password);
    }
    await this.loginButton.click();
  }

  async getErrorMessage(): Promise<string | null> {
    if (await this.invalidCredentialsAlert.isVisible()) {
      return await this.invalidCredentialsAlert.textContent();
    }
    return null;
  }
}
