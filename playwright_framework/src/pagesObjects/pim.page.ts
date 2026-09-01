import { type Locator, type Page } from '@playwright/test';
import { BasePage } from '@pages/base.page.js';

export interface EmployeeFormData {
  firstName: string;
  middleName?: string;
  lastName: string;
  employeeId?: string;
}

export class PIMPage extends BasePage {
  // Top Navigation Tabs
  readonly employeeListTab: Locator;
  readonly addEmployeeTab: Locator;
  readonly reportsTab: Locator;

  // Add Employee Form
  readonly firstNameInput: Locator;
  readonly middleNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly employeeIdInput: Locator;
  readonly saveButton: Locator;
  readonly cancelButton: Locator;

  // Employee List Search Form
  readonly employeeNameSearchInput: Locator;
  readonly employeeIdSearchInput: Locator;
  readonly searchButton: Locator;
  readonly resetButton: Locator;

  // Records Table
  readonly tableContainer: Locator;
  readonly tableRows: Locator;
  readonly tableCards: Locator;
  readonly noRecordsFoundText: Locator;

  // Personal Details Confirmation Page
  readonly personalDetailsHeader: Locator;
  readonly employeeFullNameHeader: Locator;

  constructor(page: Page) {
    super(page);

    // Top Tabs
    this.employeeListTab = page.getByRole('link', { name: 'Employee List' });
    this.addEmployeeTab = page.getByRole('link', { name: 'Add Employee' });
    this.reportsTab = page.getByRole('link', { name: 'Reports' });

    // Add Employee Form
    this.firstNameInput = page.getByPlaceholder('First Name');
    this.middleNameInput = page.getByPlaceholder('Middle Name');
    this.lastNameInput = page.getByPlaceholder('Last Name');
    this.employeeIdInput = page.locator('.oxd-input-group:has-text("Employee Id") input');
    this.saveButton = page.getByRole('button', { name: 'Save' });
    this.cancelButton = page.getByRole('button', { name: 'Cancel' });

    // Employee List Search Form
    this.employeeNameSearchInput = page.locator('.oxd-input-group:has-text("Employee Name") input').first();
    this.employeeIdSearchInput = page.locator('.oxd-input-group:has-text("Employee Id") input');
    this.searchButton = page.getByRole('button', { name: 'Search' });
    this.resetButton = page.getByRole('button', { name: 'Reset' });

    // Records Table
    this.tableContainer = page.locator('.oxd-table');
    this.tableRows = page.locator('.oxd-table-card');
    this.tableCards = page.locator('.oxd-table-body .oxd-table-card');
    this.noRecordsFoundText = page.getByText('No Records Found');

    // Personal Details Profile Header
    this.personalDetailsHeader = page.getByRole('heading', { name: 'Personal Details' });
    this.employeeFullNameHeader = page.locator('.orangehrm-edit-employee-name');
  }

  async navigate() {
    await this.page.goto('/web/index.php/pim/viewEmployeeList');
    await this.waitForPageLoaded();
  }

  async clickAddEmployeeTab() {
    await this.addEmployeeTab.click();
    await this.waitForPageLoaded();
  }

  async clickEmployeeListTab() {
    await this.employeeListTab.click();
    await this.waitForPageLoaded();
  }

  async addEmployee(data: EmployeeFormData) {
    await this.clickAddEmployeeTab();
    await this.firstNameInput.fill(data.firstName);
    if (data.middleName) {
      await this.middleNameInput.fill(data.middleName);
    }
    await this.lastNameInput.fill(data.lastName);
    if (data.employeeId) {
      await this.employeeIdInput.fill(data.employeeId);
    }
    await this.saveButton.click();
    await this.waitForPageLoaded();
  }

  async searchEmployeeByName(name: string) {
    await this.clickEmployeeListTab();
    await this.employeeNameSearchInput.fill(name);
    await this.searchButton.click();
    await this.waitForPageLoaded();
  }

  async searchEmployeeById(id: string) {
    await this.clickEmployeeListTab();
    await this.employeeIdSearchInput.fill(id);
    await this.searchButton.click();
    await this.waitForPageLoaded();
  }
}
