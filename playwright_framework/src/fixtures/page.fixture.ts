import { test as base } from '@playwright/test';
import { LoginPage } from '@pages/login.page.js';
import { DashboardPage } from '@pages/dashboard.page.js';
import { PIMPage } from '@pages/pim.page.js';
import { AttendancePage } from '@pages/attendance.page.js';
import { LeavePage } from '@pages/leave.page.js';
import { AdminPage } from '@pages/admin.page.js';
import { AuthActions } from '@pageActions/auth.actions.js';
import { PIMActions } from '@pageActions/pim.actions.js';
import { AttendanceActions } from '@pageActions/attendance.actions.js';
import { LeaveActions } from '@pageActions/leave.actions.js';
import { DbClient } from '@utils/db/db.client.js';
import { MockService } from '@utils/network/mock.service.js';

// Define the comprehensive fixtures type
type Fixtures = {
  // Page Objects
  loginPage: LoginPage;
  dashboardPage: DashboardPage;
  pimPage: PIMPage;
  attendancePage: AttendancePage;
  leavePage: LeavePage;
  adminPage: AdminPage;

  // High-Level Page Actions
  authActions: AuthActions;
  pimActions: PIMActions;
  attendanceActions: AttendanceActions;
  leaveActions: LeaveActions;

  // Database Client Fixture
  db: typeof DbClient;

  // Network Mocking & Resilience Fixture
  mockService: MockService;
};

// Extend the test object
export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },
  pimPage: async ({ page }, use) => {
    await use(new PIMPage(page));
  },
  attendancePage: async ({ page }, use) => {
    await use(new AttendancePage(page));
  },
  leavePage: async ({ page }, use) => {
    await use(new LeavePage(page));
  },
  adminPage: async ({ page }, use) => {
    await use(new AdminPage(page));
  },

  // Actions
  authActions: async ({ page }, use) => {
    await use(new AuthActions(page));
  },
  pimActions: async ({ page }, use) => {
    await use(new PIMActions(page));
  },
  attendanceActions: async ({ page }, use) => {
    await use(new AttendanceActions(page));
  },
  leaveActions: async ({ page }, use) => {
    await use(new LeaveActions(page));
  },

  // Database fixture
  db: async ({}, use) => {
    await use(DbClient);
  },

  // Network Mock Service fixture
  mockService: async ({ page }, use) => {
    const service = new MockService(page);
    await use(service);
    await service.unrouteAll();
  },
});

export { expect } from '@playwright/test';
export { DbClient } from '@utils/db/db.client.js';
export { MockService } from '@utils/network/mock.service.js';
