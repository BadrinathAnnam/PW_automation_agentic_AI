import { type Page, expect } from '@playwright/test';
import { PIMPage, type EmployeeFormData } from '@pages/pim.page.js';

export class PIMActions {
  readonly pimPage: PIMPage;

  constructor(page: Page) {
    this.pimPage = new PIMPage(page);
  }

  async createNewEmployee(data: EmployeeFormData) {
    await this.pimPage.navigate();
    await this.pimPage.addEmployee(data);
    await expect(this.pimPage.personalDetailsHeader).toBeVisible({ timeout: 10000 });
  }

  async searchAndVerifyEmployee(employeeId: string, expectedFullName: string) {
    await this.pimPage.navigate();
    await this.pimPage.searchEmployeeById(employeeId);
    await expect(this.pimPage.tableRows.first()).toBeVisible();
    await expect(this.pimPage.tableRows.first()).toContainText(expectedFullName);
  }
}
