import { test, expect } from '@fixtures/page.fixture.js';
import { EmployeeFactory } from '@factories/employee.factory.js';

test.describe('PIM - Employee Management', () => {
  test('TC-PIM-01: Should create a new employee using dynamic data factory', async ({ pimPage }) => {
    const newEmployee = EmployeeFactory.create();

    await pimPage.navigate();
    await pimPage.addEmployee({
      firstName: newEmployee.firstName,
      middleName: newEmployee.middleName,
      lastName: newEmployee.lastName,
      employeeId: newEmployee.employeeId,
    });

    // Verify personal details header appears
    await expect(pimPage.personalDetailsHeader).toBeVisible({ timeout: 15000 });
  });

  test('TC-PIM-02: Should search employee in Employee List', async ({ pimPage }) => {
    await pimPage.navigate();
    await pimPage.clickEmployeeListTab();

    // Verify search form and table are visible
    await expect(pimPage.searchButton).toBeVisible();
    await expect(pimPage.tableContainer).toBeVisible();

    // Execute search
    await pimPage.searchButton.click();
    await expect(pimPage.tableRows.first()).toBeVisible();
  });
});
