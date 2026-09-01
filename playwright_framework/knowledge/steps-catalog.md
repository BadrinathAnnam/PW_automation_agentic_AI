# Reusable Steps Catalog: OrangeHRMS Framework

This catalog serves as the single source of truth for all reusable Page Object methods, high-level Page Actions, and Data Factories. 
Agents MUST consult this catalog before writing new methods to enforce the **Reuse-First Principle** and prevent duplicate implementations.

---

## 🔑 1. Authentication & Navigation

### Page Object: `LoginPage` (`@pages/login.page.js`)
| Method Signature | Description |
| :--- | :--- |
| `navigate(): Promise<void>` | Navigates directly to `/web/index.php/auth/login` and waits for page load. |
| `login(username: string, password: string): Promise<void>` | Fills username/password and clicks the Login button. |
| `getErrorMessage(): Promise<string \| null>` | Returns text from `.oxd-alert` if invalid credentials error is visible. |

### Page Object: `DashboardPage` (`@pages/dashboard.page.js`)
| Method Signature | Description |
| :--- | :--- |
| `navigate(): Promise<void>` | Navigates to `/web/index.php/dashboard/index`. |
| `clickPunchInOutShortcut(): Promise<void>` | Clicks stopwatch icon in "Time at Work" card to open Punch In/Out. |
| `logout(): Promise<void>` | Inherited from `BasePage`: clicks user profile dropdown and clicks Logout. |

### Action Workflow: `AuthActions` (`@pageActions/auth.actions.js`)
| Method Signature | Description |
| :--- | :--- |
| `performLogin(u: string, p: string): Promise<void>` | Executes full login journey from UI. |
| `performLogout(): Promise<void>` | Executes full user profile dropdown logout. |
| `verifyLoginErrorMessage(expected: string): Promise<void>` | Asserts invalid credentials error alert visibility and text. |

---

## 👥 2. Employee Management (PIM)

### Page Object: `PIMPage` (`@pages/pim.page.js`)
| Method Signature | Description |
| :--- | :--- |
| `navigate(): Promise<void>` | Navigates to `/web/index.php/pim/viewEmployeeList`. |
| `clickAddEmployeeTab(): Promise<void>` | Clicks the "Add Employee" top sub-tab. |
| `clickEmployeeListTab(): Promise<void>` | Clicks the "Employee List" top sub-tab. |
| `addEmployee(data: EmployeeFormData): Promise<void>` | Fills First Name, Middle Name, Last Name, and Employee ID, then clicks Save. |
| `searchEmployeeByName(name: string): Promise<void>` | Fills Employee Name filter and triggers Search. |
| `searchEmployeeById(id: string): Promise<void>` | Fills Employee ID filter and triggers Search. |

### Action Workflow: `PIMActions` (`@pageActions/pim.actions.js`)
| Method Signature | Description |
| :--- | :--- |
| `createNewEmployee(data: EmployeeFormData): Promise<void>` | Navigates to PIM, submits employee form, and verifies Personal Details header. |
| `searchAndVerifyEmployee(id: string, name: string): Promise<void>` | Navigates to PIM list, searches by ID, and asserts table row contains name. |

---

## ⏱️ 3. Time & Attendance Tracking

### Page Object: `AttendancePage` (`@pages/attendance.page.js`)
| Method Signature | Description |
| :--- | :--- |
| `navigate(): Promise<void>` | Navigates to `/web/index.php/attendance/punchIn`. |
| `navigateToPunchInOut(): Promise<void>` | Direct navigation to Punch In/Out interface. |
| `navigateToMyRecords(): Promise<void>` | Direct navigation to My Attendance Records table. |
| `punchIn(note?: string): Promise<void>` | Enters optional note and clicks "In" button if visible. |
| `punchOut(note?: string): Promise<void>` | Enters optional note and clicks "Out" button if visible. |

### Action Workflow: `AttendanceActions` (`@pageActions/attendance.actions.js`)
| Method Signature | Description |
| :--- | :--- |
| `punchInWithNote(note?: string): Promise<void>` | Opens punch form, executes Punch In, and asserts success toast / punch-out transition. |
| `punchOutWithNote(note?: string): Promise<void>` | Opens punch form, executes Punch Out, and asserts success toast / punch-in transition. |

---

## 🌴 4. Leave Management

### Page Object: `LeavePage` (`@pages/leave.page.js`)
| Method Signature | Description |
| :--- | :--- |
| `navigate(): Promise<void>` | Navigates to `/web/index.php/leave/viewLeaveList`. |
| `clickApplyTab(): Promise<void>` | Clicks top sub-tab "Apply". |
| `clickLeaveListTab(): Promise<void>` | Clicks top sub-tab "Leave List". |
| `applyLeave(data: ApplyLeaveFormData): Promise<void>` | Selects Leave Type, fills From/To dates, comments, and clicks Apply. |

### Action Workflow: `LeaveActions` (`@pageActions/leave.actions.js`)
| Method Signature | Description |
| :--- | :--- |
| `submitLeaveRequest(data: ApplyLeaveFormData): Promise<void>` | Navigates to Leave, applies for leave, and asserts success toast. |

---

## ⚙️ 5. Admin & User Management

### Page Object: `AdminPage` (`@pages/admin.page.js`)
| Method Signature | Description |
| :--- | :--- |
| `navigate(): Promise<void>` | Navigates to `/web/index.php/admin/viewSystemUsers`. |
| `searchUserByUsername(username: string): Promise<void>` | Fills Username filter and executes Search. |
| `searchUserByRole(roleName: string): Promise<void>` | Selects User Role dropdown option and executes Search. |

---

## 🏭 6. Dynamic Test Data Factories (`@factories/*`)

| Factory Class | Method Signature | Generated Output |
| :--- | :--- | :--- |
| `EmployeeFactory` | `EmployeeFactory.create(overrides?)` | `{ firstName, middleName, lastName, employeeId, username, password, jobTitle }` |
| `AttendanceFactory` | `AttendanceFactory.createPunchData(overrides?)` | `{ date, punchInTime, punchOutTime, note, latitude, longitude, withinGeofence }` |
| `AttendanceFactory` | `AttendanceFactory.getShift(shiftName)` | `{ shiftName, startTime, endTime, nominalHours }` (Shifts 1–5) |
| `LeaveFactory` | `LeaveFactory.create(overrides?)` | `{ leaveType, fromDate, toDate, comments }` |
