# Master Test Plan: HRMS Attendance and Location Tracking (Full Coverage)

This document contains detailed Gherkin scenarios for all identified test cases, covering all functional requirements.

---

## 1. Roles & Responsibilities (Section 2.1)

### TC-ROL-01: Admin Full Access (Positive)
- **1. Test Case ID & Description:** TC-ROL-01: Admin has full access to all modules.

- **2. Pre-Conditions:** Admin logged in to Web Portal.

- **3. Scenario (Gherkin):**
  Given the Admin user is authenticated
  When the Admin navigates to Settings, Reports, Leave, and Timesheet modules
  Then the system should grant access to all listed modules

- **4. Expected Outcome:** Admin accesses all management modules.

### TC-ROL-02: Employee Self-Service (Positive)
- **1. Test Case ID & Description:** TC-ROL-02: Employee accesses mobile app for core tasks.

- **2. Pre-Conditions:** Employee logged in to Mobile App.

- **3. Scenario (Gherkin):**
  Given the Employee is authenticated
  When the Employee navigates to Attendance, Field Visit, Leave, and Timesheet modules
  Then the system should grant access to self-service features

- **4. Expected Outcome:** Employee accesses core features.

### TC-ROL-03: Employee Access Restrictions (Negative)
- **1. Test Case ID & Description:** TC-ROL-03: Employee restricted from Admin features.

- **2. Pre-Conditions:** Employee logged in to Web Portal.

- **3. Scenario (Gherkin):**
  Given the Employee is authenticated
  When the Employee attempts to navigate to "System Settings" or "Payroll Report"
  Then the system should deny access and display "Access Denied"

- **4. Expected Outcome:** Access restricted.

### TC-ROL-04: Unauthorized Access (Negative)
- **1. Test Case ID & Description:** TC-ROL-04: Unauthorized users blocked.

- **2. Pre-Conditions:** User is not logged in.

- **3. Scenario (Gherkin):**
  Given the user is not authenticated
  When the user attempts to access any module URL
  Then the system should redirect to the login page

- **4. Expected Outcome:** Access denied, redirected to login.

---

## 2. Attendance Management (Section 2.2)

### TC-ATT-01: Shift 1-4 Punch (Positive)
- **1. Test Case ID & Description:** TC-ATT-01: Validate Punch-In/Out for Shifts 1, 2, 3, 4.

- **2. Pre-Conditions:** Employee assigned to Shift 1, 2, 3, or 4.

- **3. Scenario (Gherkin):**
  Given the employee is assigned to a shift (1-4)
  When the employee performs Punch-In
  And the employee performs Punch-Out
  Then the system should record the 9-hour duration correctly

- **4. Expected Outcome:** Attendance recorded correctly.

### TC-ATT-02: Shift 5 Punch (Positive)
- **1. Test Case ID & Description:** TC-ATT-02: Validate Shift 5 Punch (Overnight).

- **2. Pre-Conditions:** Employee assigned to Shift 5 (4p-1a next day).

- **3. Scenario (Gherkin):**
  Given the employee is assigned to Shift 5
  When the employee performs Punch-In at 4:00 PM
  And the employee performs Punch-Out at 1:00 AM next day
  Then the system should record a 9-hour duration

- **4. Expected Outcome:** Correct overnight duration recorded.

### TC-ATT-03: Flexible Punch (Positive)
- **1. Test Case ID & Description:** TC-ATT-03: Validate flexible punch-in/out.

- **2. Pre-Conditions:** Employee assigned to Shift 2 (9 AM).

- **3. Scenario (Gherkin):**
  Given the employee is assigned to Shift 2
  When the employee performs Punch-In at 8:00 AM
  And the employee performs Punch-Out at 6:00 PM
  Then the system should allow the punch-in and calculate 10 hours duration

- **4. Expected Outcome:** Hours calculated based on actual duration.

### TC-ATT-04: Missing Punch-Out (Negative)
- **1. Test Case ID & Description:** TC-ATT-04: System handling of missing punch-out.

- **2. Pre-Conditions:** Employee performed Punch-In at 9:00 AM.

- **3. Scenario (Gherkin):**
  Given the employee has performed Punch-In at 9:00 AM
  When the day ends without a Punch-Out record
  Then the system should flag the attendance record as "Incomplete/Missing Punch-Out"

- **4. Expected Outcome:** Record flagged for Admin review.

### TC-ATT-05: Double Punch-In (Negative)
- **1. Test Case ID & Description:** TC-ATT-05: Block double punch-in.

- **2. Pre-Conditions:** Employee already punched in.

- **3. Scenario (Gherkin):**
  Given the employee is already punched in
  When the employee attempts to perform Punch-In again
  Then the system should block the action and show "Already Punched In"

- **4. Expected Outcome:** Action blocked.

---

## 3. Working Hour & Overtime Calculation (Section 2.3)

### TC-OT-01: Regular Day (Positive)
- **1. Test Case ID & Description:** TC-OT-01: Regular day (9h).

- **2. Pre-Conditions:** Employee completed exactly 9h.

- **3. Scenario (Gherkin):**
  Given the employee works 9 hours in a day
  When the attendance is processed
  Then the system should record 9 hours as regular and 0 hours as OT

- **4. Expected Outcome:** Regular hours, no OT.

### TC-OT-02: Overtime Day (Positive)
- **1. Test Case ID & Description:** TC-OT-02: Daily OT (> 9h).

- **2. Pre-Conditions:** Employee completed > 9h.

- **3. Scenario (Gherkin):**
  Given the employee works 10 hours in a day
  When the attendance is processed
  Then the system should record 9 hours regular and 1 hour OT

- **4. Expected Outcome:** OT recorded.

### TC-OT-03: Sunday OT (Positive)
- **1. Test Case ID & Description:** TC-OT-03: Sunday OT.

- **2. Pre-Conditions:** Employee works on a Sunday.

- **3. Scenario (Gherkin):**
  Given the employee works on a Sunday
  When the attendance is processed
  Then the system should record all hours as Sunday OT

- **4. Expected Outcome:** Sunday OT recorded.

### TC-OT-04: Monthly OT (Positive)
- **1. Test Case ID & Description:** TC-OT-04: Monthly OT (> 234h).

- **2. Pre-Conditions:** Month-end processing.

- **3. Scenario (Gherkin):**
  Given the employee worked 240 hours in the month
  When payroll processing occurs
  Then the system should record 6 hours as Monthly OT

- **4. Expected Outcome:** Monthly OT recorded.

### TC-OT-05: Shortfall (Negative)
- **1. Test Case ID & Description:** TC-OT-05: Daily shortfall (< 9h).

- **2. Pre-Conditions:** Employee completed < 9h.

- **3. Scenario (Gherkin):**
  Given the employee works 8 hours in a day
  When the attendance is processed
  Then the system should mark the record as a "Shortfall"

- **4. Expected Outcome:** Shortfall recorded in report.

---

## 4. Location Tracking (Section 2.4)

### TC-LOC-01: Geofence Within Radius (Positive)
- **1. Test Case ID & Description:** TC-LOC-01: Punch-in within 500m.

- **2. Pre-Conditions:** Employee is 200m away.

- **3. Scenario (Gherkin):**
  Given the employee is 200m away
  When the employee attempts to Punch-In
  Then the system should allow the punch-in

- **4. Expected Outcome:** Punch-in allowed.

### TC-LOC-02: Geofence Outside Radius (Negative)
- **1. Test Case ID & Description:** TC-LOC-02: Punch-in outside 500m.

- **2. Pre-Conditions:** Employee is 600m away.

- **3. Scenario (Gherkin):**
  Given the employee is 600m away
  When the employee attempts to Punch-In
  Then the system should deny action and show "Outside Geofencing Zone"

- **4. Expected Outcome:** Punch-in denied.

### TC-LOC-03: Hourly Sync (Non-Func)
- **1. Test Case ID & Description:** TC-LOC-03: Hourly GPS sync performance.

- **2. Pre-Conditions:** Employee punched in.

- **3. Scenario (Gherkin):**
  Given 1 hour has passed since Punch-In
  When the location service triggers
  Then the system should sync location in < 30s

- **4. Expected Outcome:** Sync completed < 30s.

---

## 5. Field Visits (Section 2.5)

### TC-FV-01: Valid Visit (Positive)
- **1. Test Case ID & Description:** TC-FV-01: Submit valid field visit.

- **2. Pre-Conditions:** Employee logged in.

- **3. Scenario (Gherkin):**
  Given the field visit form is open
  When the employee submits all mandatory fields (Time, Client, Purpose, etc.)
  Then the system should store the record with GPS data

- **4. Expected Outcome:** Record stored successfully.

### TC-FV-02: Missing Field (Negative)
- **1. Test Case ID & Description:** TC-FV-02: Missing "Purpose".

- **2. Pre-Conditions:** Employee logged in.

- **3. Scenario (Gherkin):**
  Given the field visit form is open
  When the employee submits without "Purpose"
  Then the system should block submission

- **4. Expected Outcome:** Submission blocked.

---

## 6. Leave Management (Section 2.6)

### TC-LEV-01: Submit Leave (Positive)
- **1. Test Case ID & Description:** TC-LEV-01: Submit leave request.

- **2. Pre-Conditions:** Leave balance exists.

- **3. Scenario (Gherkin):**
  Given the employee selects a leave type (Sick, Casual, Earned, etc.)
  When the employee submits
  Then the status should be "Pending Review"

- **4. Expected Outcome:** Status updated.

### TC-LEV-02: Admin Reject (Negative)
- **1. Test Case ID & Description:** TC-LEV-02: Rejected leave becomes LOP.

- **2. Pre-Conditions:** Leave request exists.

- **3. Scenario (Gherkin):**
  Given a leave request is submitted
  When Admin rejects the request
  Then the system should mark the day as LOP

- **4. Expected Outcome:** LOP status recorded.

---

## 7. Timesheets (Section 2.7)

### TC-TS-01: Valid Timesheet (Positive)
- **1. Test Case ID & Description:** TC-TS-01: Submit timesheet.

- **2. Pre-Conditions:** Task completed.

- **3. Scenario (Gherkin):**
  Given the employee worked on a task
  When the employee submits the timesheet
  Then the status should be "Submitted for Review"

- **4. Expected Outcome:** Submission successful.

### TC-TS-02: Future Timesheet (Negative)
- **1. Test Case ID & Description:** TC-TS-02: Block future timesheet.

- **2. Pre-Conditions:** Employee logged in.

- **3. Scenario (Gherkin):**
  Given the timesheet form is open
  When the employee submits for a future date
  Then the system should block submission

- **4. Expected Outcome:** Submission blocked.

---

## 8. Settings & Reports (Section 2.8 & 2.9)

### TC-SET-01: Update Shift (Positive)
- **1. Test Case ID & Description:** TC-SET-01: Update shift timings.

- **2. Pre-Conditions:** Admin logged in.

- **3. Scenario (Gherkin):**
  Given the Admin navigates to Settings
  When the Admin updates a shift
  Then the system should apply the new timing

- **4. Expected Outcome:** Shift config updated.

### TC-REP-01: Attendance Report (Positive)
- **1. Test Case ID & Description:** TC-REP-01: Generate Attendance Report.

- **2. Pre-Conditions:** Data exists.

- **3. Scenario (Gherkin):**
  Given the Admin is on Reports
  When the Admin clicks "Generate Attendance Report"
  Then the system should display the summary

- **4. Expected Outcome:** Report displayed.

---

## 9. Payroll-Ready Data (Section 2.10)

### TC-PAY-01: Payroll Accuracy (Positive)
- **1. Test Case ID & Description:** TC-PAY-01: Payroll data accuracy.

- **2. Pre-Conditions:** Month-end.

- **3. Scenario (Gherkin):**
  Given the payroll period is closed
  When Admin generates "Payroll-Ready Data"
  Then the data should aggregate Regular, OT, Sunday OT, Leave, and LOP

- **4. Expected Outcome:** Data matches records.

