# Master Test Plan: Mercure Hospitals HRMS Attendance, Tracking & Payroll
- **Requirement Source:** [requirements/hrms-attendance-tracking.md](file:///e:/Projects/Orange%20HRMS/playwright_framework/requirements/hrms-attendance-tracking.md)
- **Author:** Principal SDET & Architecture Lead
- **Format Standard:** Strict 4-Part Schema (`TestPlanAgent.md`)
- **Status:** APPROVED FOR AUTOMATION

---

## 📊 Traceability & Coverage Matrix Summary
| Quality Dimension | Test ID Range | Scenario Count | Risk Level |
| :--- | :--- | :--- | :--- |
| 1. Shift & Punch In/Out Operations | `TC-ATT-001` - `TC-ATT-009` | 9 | HIGH |
| 2. Daily & Monthly Working Hour & OT Calculation | `TC-CALC-001` - `TC-CALC-010` | 10 | CRITICAL |
| 3. Sunday Priority Overtime Calculation | `TC-SUN-001` - `TC-SUN-006` | 6 | CRITICAL |
| 4. Mobile GPS & 500m Geofencing Tracking | `TC-GEO-001` - `TC-GEO-010` | 10 | HIGH |
| 5. Field Visit Recording & Route History | `TC-FVD-001` - `TC-FVD-007` | 7 | MEDIUM |
| 6. Leave Management, LOP & Sandwich Rules | `TC-LVE-001` - `TC-LVE-010` | 10 | HIGH |
| 7. Daily Timesheet Workflow & Approvals | `TC-TMS-001` - `TC-TMS-009` | 9 | MEDIUM |
| 8. Attendance Regularization & Settings Module | `TC-REG-001` - `TC-SET-001` | 4 | MEDIUM |
| 9. Cross-Module Lifecycle & PIM Integrations | `TC-INT-PIM-01` - `TC-INT-PIM-03` | 3 | CRITICAL |
| 10. Interlinked Triangulation & GPS Audit Anomalies | `TC-INT-LVE-01` - `TC-INT-FVD-02` | 5 | CRITICAL |
| 11. Hardware, Network, Clock & Date-Boundary Traps | `TC-INT-HW-01` - `TC-EDGE-004` | 6 | HIGH |
| 12. Security, RBAC, Data-at-Rest & Reports | `TC-SEC-001` - `TC-SEC-012` | 13 | CRITICAL |
| **Total Test Scenarios** | **All 12 Dimensions** | **92 Scenarios** | **100% Comprehensive** |

---

## 🧪 Detailed Test Scenarios (Strict 4-Part Schema)

### Dimension 1: Shift Configuration & Flexible Punch In/Out

### `TC-ATT-001`: Shift 1 (07:00 - 16:00) On-Time Punch In and Punch Out
- **1. Category & Tags:** Positive Happy Path `[@smoke, @attendance, @shift1]`
- **2. Pre-Conditions:** Employee "EMP-MKT-01" assigned to Shift 1 (07:00 AM - 04:00 PM); device inside hospital 500m geofence.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given the employee "EMP-MKT-01" is logged into mobile app on Shift 1
  When the employee punches in at "07:00 AM" with valid GPS coordinates
  And the employee punches out at "04:00 PM" with valid GPS coordinates
  Then the system records total working hours as "9.00" hours
  And regular working hours are logged as "9.00" hours
  And daily overtime hours are logged as "0.00" hours
  ```
- **4. Expected Outcome:** Attendance status logged as present with 9.00 regular hours and 0.00 overtime.

---

### `TC-ATT-002`: Shift 5 (16:00 - 01:00 Next Day) Midnight Crossing Calculation
- **1. Category & Tags:** Boundary Analysis `[@boundary, @attendance, @shift5]`
- **2. Pre-Conditions:** Employee "EMP-MKT-05" assigned to overnight Shift 5 (04:00 PM - 01:00 AM next day).
- **3. Scenario (Gherkin):**
  ```gherkin
  Given the employee is on Shift 5 on date "2026-09-10"
  When the employee punches in on "2026-09-10 at 04:00 PM"
  And the employee punches out on "2026-09-11 at 01:00 AM"
  Then the system correctly spans the midnight boundary without negative duration
  And records total duration as "9.00" hours credited to "2026-09-10" attendance date
  ```
- **4. Expected Outcome:** Total duration equals 9.00 hours attributed to the shift start date (Sept 10).

---

### `TC-ATT-003`: Flexible Attendance - Unrestricted Punch In/Out Outside Shift Timings (BR01, BR02)
- **1. Category & Tags:** Functional & Business Rule `[@functional, @attendance, @flexible]`
- **2. Pre-Conditions:** Employee assigned to Shift 2 (09:00 AM - 06:00 PM); system has flexible attendance enabled.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given the employee is assigned to Shift 2 (09:00 AM - 06:00 PM)
  When the employee punches in early at "07:00 AM"
  Then the punch in is accepted immediately without shift-lock restrictions
  When the employee punches out at "07:00 PM" (12 hours total duration)
  Then the actual working hours are calculated as "12.00" hours
  And daily overtime is logged as "3.00" hours
  ```
- **4. Expected Outcome:** Punch is never blocked by shift start/end timings; actual duration dictates hours (9.0h regular + 3.0h OT).

---

### `TC-ATT-004`: Negative - Duplicate Punch In Without Prior Punch Out
- **1. Category & Tags:** Negative & Defensive `[@negative, @attendance]`
- **2. Pre-Conditions:** Employee currently in active `PUNCHED_IN` state from 09:00 AM.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given the employee is currently in "PUNCHED_IN" state
  When the employee attempts to trigger another "Punch In" action
  Then the UI displays an error "Active punch session already in progress"
  And the system disables the "Punch In" button and shows "Punch Out" as primary action
  ```
- **4. Expected Outcome:** Duplicate session creation blocked; second punch-in rejected.

---

### `TC-ATT-005`: Negative - Punch Out Attempt Without Active Punch In
- **1. Category & Tags:** Negative & Defensive `[@negative, @attendance]`
- **2. Pre-Conditions:** Employee in `PUNCHED_OUT` state with zero active sessions today.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given the employee has no active punch session
  When the employee submits a "Punch Out" request via web or mobile API
  Then the system rejects the request with HTTP 400 Bad Request
  And returns error "Cannot punch out without active punch in record"
  ```
- **4. Expected Outcome:** API rejects punch-out with HTTP 400 and descriptive error message.

---

### `TC-ATT-006`: Shift Assignment - Standard Shifts 2, 3, 4 Verification
- **1. Category & Tags:** Regression `[@regression, @attendance]`
- **2. Pre-Conditions:** Valid marketing employee assigned to Shift 2, 3, or 4.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given an employee is assigned to "<ShiftName>"
  When employee logs in between "<StartTime>" and "<EndTime>"
  Then the system displays nominal shift duration as "9.00 hours"
  ```
- **4. Expected Outcome:** System verifies 9.00h nominal shift profile for all mid-day shifts.

---

### `TC-ATT-007`: Punch Note Logging & Visibility
- **1. Category & Tags:** Functional `[@functional, @attendance]`
- **2. Pre-Conditions:** Employee on Punch In/Out screen.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given the employee is on the Punch In interface
  When the employee enters note "Client hospital emergency maintenance" and clicks Punch In
  And later punches out with note "Completed task at Mercure main branch"
  Then both notes are persisted in the attendance record and visible on HR Admin portal
  ```
- **4. Expected Outcome:** Punch-in and punch-out notes persisted and visible in Admin attendance log.

---

### `TC-ATT-008`: Auto-Recovery from Network Disconnection during Punch
- **1. Category & Tags:** Network & Resiliency `[@resilience, @attendance]`
- **2. Pre-Conditions:** Mobile device offline; local SQLite cache active.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given the mobile app is in offline mode with cached credentials
  When employee clicks Punch In at "08:30 AM" with local GPS timestamp
  And device reconnects to network at "09:15 AM"
  Then the cached punch record is synced to the server with original timestamp "08:30 AM"
  ```
- **4. Expected Outcome:** Punch synced with original offline timestamp (08:30 AM) without server timestamp override.

---

### Dimension 2: Daily & Monthly Working Hour & Overtime Calculations

### `TC-CALC-001`: Exact 9-Hour Boundary - Zero Daily Shortfall / Zero Daily OT
- **1. Category & Tags:** Boundary Analysis `[@boundary, @calculation]`
- **2. Pre-Conditions:** Employee punches in at 09:00:00 AM and punches out at 06:00:00 PM.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee punches in at "09:00:00 AM"
  When employee punches out at "06:00:00 PM"
  Then total working hours = "9.00"
  And regular hours = "9.00"
  And daily shortfall = "0.00"
  And daily OT = "0.00"
  ```
- **4. Expected Outcome:** Exact 9.00 regular hours, zero shortfall, and zero overtime.

---

### `TC-CALC-002`: Daily Shortfall Boundary (8h 59m)
- **1. Category & Tags:** Boundary Analysis `[@boundary, @calculation]`
- **2. Pre-Conditions:** Employee punches in at 09:00:00 AM and punches out at 05:59:00 PM (539 minutes).
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee punches in at "09:00:00 AM"
  When employee punches out at "05:59:00 PM"
  Then total working hours are calculated as "8.98" hours (8h 59m)
  And the daily attendance report flags a shortfall of "0.02" hours (1 minute)
  And daily OT = "0.00"
  ```
- **4. Expected Outcome:** Shortfall of 0.02 hours flagged; daily OT recorded as 0.00.

---

### `TC-CALC-003`: Daily Overtime Boundary (9h 01m)
- **1. Category & Tags:** Boundary Analysis `[@boundary, @calculation]`
- **2. Pre-Conditions:** Employee punches in at 09:00:00 AM and punches out at 06:01:00 PM (541 minutes).
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee punches in at "09:00:00 AM"
  When employee punches out at "06:01:00 PM"
  Then regular working hours = "9.00"
  And daily overtime = "0.02" hours (1 minute OT)
  ```
- **4. Expected Outcome:** Regular hours capped at 9.00; excess 0.02 hours credited as Overtime.

---

### `TC-CALC-004`: Daily Extended Overtime (14 Hours Total Duration)
- **1. Category & Tags:** Functional Calculation `[@calculation, @ot]`
- **2. Pre-Conditions:** Employee works 14-hour extended shift during campaign.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given the employee punches in at "07:00 AM"
  When the employee punches out at "09:00 PM"
  Then regular hours = "9.00" hours
  And daily overtime = "5.00" hours
  ```
- **4. Expected Outcome:** Regular hours = 9.00h, Overtime hours = 5.00h.

---

### `TC-CALC-005`: Monthly Target Boundary (234 Hours Baseline across 26 Working Days)
- **1. Category & Tags:** Boundary Analysis `[@boundary, @monthly]`
- **2. Pre-Conditions:** Month with 26 working days; accumulated hours = 234.00.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee has accumulated exactly "234.00" hours across 26 working days
  When the monthly payroll consolidation runs
  Then Monthly Regular Hours = "234.00"
  And Monthly OT Hours = "0.00"
  ```
- **4. Expected Outcome:** Exactly 234.00 regular monthly hours with zero monthly overtime.

---

### `TC-CALC-006`: Monthly Overtime Calculation (> 234 Hours Target)
- **1. Category & Tags:** Functional Calculation `[@monthly, @ot]`
- **2. Pre-Conditions:** Employee accumulated 250.00 total monthly hours.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee works a cumulative total of "250.00" hours in the month
  When the monthly attendance report is compiled
  Then Regular Monthly Hours = "234.00"
  And Monthly Overtime Hours = "16.00" (250.00 - 234.00)
  ```
- **4. Expected Outcome:** Monthly regular capped at 234.00h; excess 16.00h billed as Monthly Overtime.

---

### `TC-CALC-007`: Monthly Shortfall Calculation (< 234 Hours Target)
- **1. Category & Tags:** Functional Calculation `[@monthly, @shortfall]`
- **2. Pre-Conditions:** Employee accumulated 220.00 total monthly hours.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee works a cumulative total of "220.00" hours with 2 short days
  When the monthly attendance report is compiled
  Then Regular Monthly Hours = "220.00"
  And Monthly Shortfall = "14.00" hours
  And Monthly Overtime = "0.00"
  ```
- **4. Expected Outcome:** Regular hours = 220.00h; Monthly shortfall = 14.00h; Monthly OT = 0.00h.

---

### `TC-CALC-008`: Fractional Punch Calculation Precision (Rounding to 2 Decimal Places)
- **1. Category & Tags:** Boundary & Precision `[@precision, @calculation]`
- **2. Pre-Conditions:** Punch duration contains odd seconds (e.g. 9h 17m 43s = 9.29527 hours).
- **3. Scenario (Gherkin):**
  ```gherkin
  Given punch in at "09:00:00 AM" and punch out at "06:17:43 PM"
  When the calculation engine executes
  Then duration is logged with standard financial rounding as "9.30" hours
  And OT is logged as "0.30" hours
  ```
- **4. Expected Outcome:** Precise mathematical rounding to 2 decimal places (9.30h total, 0.30h OT).

---

### `TC-CALC-009`: Multiple Punch Sessions in a Single Day (Split Shifts)
- **1. Category & Tags:** Functional Calculation `[@split-shift, @calculation]`
- **2. Pre-Conditions:** Employee logs 2 distinct sessions on the same calendar date.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given Session 1: In "08:00 AM", Out "12:00 PM" (4.00 hours)
  And Session 2: In "02:00 PM", Out "08:00 PM" (6.00 hours)
  When daily aggregation runs
  Then total daily duration = "10.00" hours
  And regular hours = "9.00" hours, daily OT = "1.00" hour
  ```
- **4. Expected Outcome:** Aggregated daily total = 10.00h; 9.00h regular + 1.00h OT.

---

### `TC-CALC-010`: Zero Duration Punch In/Out Trap
- **1. Category & Tags:** Edge Case & Ad-Hoc `[@edge-case, @calculation]`
- **2. Pre-Conditions:** Employee punches in and immediately punches out within 25 seconds.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee punches in at "09:00:00 AM"
  When employee punches out at "09:00:25 AM"
  Then the system flags the entry as "PUNCH_ALERT: Suspicious sub-minute duration"
  And requires HR review before finalizing working hours
  ```
- **4. Expected Outcome:** Alert triggered for sub-minute punch; requires HR review.

---

### Dimension 3: Sunday Priority Overtime (BR06)

### `TC-SUN-001`: Standard Sunday Full Shift Working Hours (All Hours Count as OT)
- **1. Category & Tags:** Critical Business Rule `[@critical, @sunday-ot]`
- **2. Pre-Conditions:** Calendar date is Sunday; employee works 9 hours.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given the current calendar date is "Sunday"
  When the employee punches in at "09:00 AM" and punches out at "06:00 PM"
  Then Sunday OT Hours are recorded as "9.00" hours
  And Regular Working Hours for Sunday are recorded as "0.00"
  And Sunday OT takes Priority 1 classification in the payroll export
  ```
- **4. Expected Outcome:** 100% of Sunday worked hours credited as Sunday OT (Priority 1).

---

### `TC-SUN-002`: Sunday Short Duration Working Hours (4 Hours)
- **1. Category & Tags:** Functional `[@sunday-ot]`
- **2. Pre-Conditions:** Date is Sunday; employee works emergency 4-hour shift.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given the date is "Sunday"
  When the employee punches in at "10:00 AM" and punches out at "02:00 PM"
  Then Sunday OT Hours = "4.00" hours
  And the shift is NOT penalized for sub-9h shortfall
  ```
- **4. Expected Outcome:** Sunday OT = 4.00h; zero shortfall penalty applied.

---

### `TC-SUN-003`: Sunday Extended Hours (> 9 Hours on Sunday)
- **1. Category & Tags:** Functional `[@sunday-ot]`
- **2. Pre-Conditions:** Date is Sunday; employee works 12 hours.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given the date is "Sunday"
  When employee punches in at "08:00 AM" and punches out at "08:00 PM"
  Then Sunday OT Hours = "12.00" hours
  And all 12 hours are billed under Sunday OT rate
  ```
- **4. Expected Outcome:** All 12.00 hours billed under Sunday OT rate.

---

### `TC-SUN-004`: Sunday OT Independence from Monthly 234h Target
- **1. Category & Tags:** Business Rule Validation `[@business-rule, @sunday-ot]`
- **2. Pre-Conditions:** Weekday hours = 200.00h (shortfall of 34h); Sunday hours = 18.00h.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee has worked only "200.00" regular weekday hours
  And employee worked "18.00" hours across 2 Sundays
  When monthly payroll executes
  Then Regular Hours = "200.00", Sunday OT = "18.00" (Fully paid, not offset against shortfall)
  ```
- **4. Expected Outcome:** Sunday OT is paid out in full and never offset against weekday shortfalls.

---

### `TC-SUN-005`: Sunday Midnight Boundary (Saturday Shift extending into Sunday)
- **1. Category & Tags:** Boundary Analysis `[@boundary, @sunday-ot]`
- **2. Pre-Conditions:** Saturday Shift 5 punches in at 04:00 PM Saturday and punches out 01:00 AM Sunday.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee punches in Saturday at "04:00 PM" and punches out Sunday at "01:00 AM"
  When the split engine calculates hours
  Then Saturday hours (4:00 PM - 12:00 AM) = "8.00" Regular Hours
  And Sunday hours (12:00 AM - 1:00 AM) = "1.00" Sunday OT Hour
  ```
- **4. Expected Outcome:** 8.00h credited to Saturday regular hours; 1.00h credited to Sunday OT.

---

### `TC-SUN-006`: Sunday Shift crossing into Monday Morning
- **1. Category & Tags:** Boundary Analysis `[@boundary, @sunday-ot]`
- **2. Pre-Conditions:** Sunday Shift 5 punches in at 04:00 PM Sunday and punches out 01:00 AM Monday.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee punches in Sunday at "04:00 PM" and punches out Monday at "01:00 AM"
  When calculation executes
  Then Sunday hours (4:00 PM - 12:00 AM) = "8.00" Sunday OT Hours
  And Monday hours (12:00 AM - 1:00 AM) = "1.00" Monday Regular Hour
  ```
- **4. Expected Outcome:** 8.00h credited to Sunday OT; 1.00h credited to Monday regular hours.

---

### Dimension 4: Mobile GPS Location Tracking & 500m Geofencing (BR07)

### `TC-GEO-001`: Punch In Location Capture Inside 500m Geofence
- **1. Category & Tags:** Positive Happy Path `[@geofence, @smoke]`
- **2. Pre-Conditions:** Hospital center coordinate `(17.4482, 78.3742)` with radius `500m`.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given hospital geofence center is at "(17.4482, 78.3742)" with radius "500m"
  When employee triggers Punch In at coordinate "(17.4490, 78.3745)" (Distance: 110m)
  Then the punch is tagged with status "WITHIN_GEOFENCE"
  And GPS coordinates and reverse-geocoded address are persisted
  ```
- **4. Expected Outcome:** Punch tagged as `WITHIN_GEOFENCE` and coordinates saved.

---

### `TC-GEO-002`: Punch In Outside 500m Geofence (Boundary Check at 501m)
- **1. Category & Tags:** Boundary Analysis `[@geofence, @boundary]`
- **2. Pre-Conditions:** Employee coordinate is 535m away from hospital center.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given hospital geofence center is at "(17.4482, 78.3742)"
  When employee triggers Punch In at coordinate "(17.4530, 78.3742)" (Distance: 535m)
  Then the punch is tagged with status "OUTSIDE_GEOFENCE"
  And an alert "Punched outside hospital perimeter" is logged in the Admin Location report
  ```
- **4. Expected Outcome:** Punch tagged as `OUTSIDE_GEOFENCE` and alert generated.

---

### `TC-GEO-003`: Hourly GPS Location Tracking (1-Hour Interval Verification)
- **1. Category & Tags:** Telemetry & Interval `[@geofence, @interval]`
- **2. Pre-Conditions:** Active punch session active on mobile device.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given the employee has an active punch-in session from "09:00 AM"
  When the system clock advances to "10:00 AM", "11:00 AM", and "12:00 PM"
  Then the mobile tracking engine dispatches GPS telemetry every 60 minutes (±30s)
  And Admin Timeline renders 3 distinct hourly route breadcrumbs
  ```
- **4. Expected Outcome:** Background GPS telemetry dispatches precisely every 60 minutes.

---

### `TC-GEO-004`: Punch Out GPS Location & Total Distance Calculation
- **1. Category & Tags:** Functional `[@geofence]`
- **2. Pre-Conditions:** Active session with multiple location breadcrumbs.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee punched in at Location A and visited 3 hospital wards
  When employee punches out at Location B
  Then closing GPS coordinate is captured
  And cumulative route distance for the shift is rendered on the Admin Map
  ```
- **4. Expected Outcome:** Closing coordinates captured and total route distance computed.

---

### `TC-GEO-005`: Exact 500m Geofence Boundary Check (499m vs 500m vs 501m)
- **1. Category & Tags:** Boundary Value Analysis `[@boundary, @geofence]`
- **2. Pre-Conditions:** Precision testing against exact 500.0m radius threshold.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given hospital coordinate "(17.4482, 78.3742)"
  When employee punches at distance 499m, 500m, and 501m
  Then 499m and 500m are tagged "WITHIN_GEOFENCE"
  And 501m is tagged "OUTSIDE_GEOFENCE"
  ```
- **4. Expected Outcome:** Strict threshold validation: $\le 500\text{m}$ = inside, $> 500\text{m}$ = outside.

---

### `TC-GEO-006`: GPS Permission Denied / Mock Location Detection
- **1. Category & Tags:** Negative & Defensive `[@negative, @geofence]`
- **2. Pre-Conditions:** Device GPS disabled or Android Mock Location enabled.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given mobile device has GPS disabled or "Mock Location" enabled
  When employee clicks Punch In
  Then the app prompts "GPS location is required to punch in"
  And blocks punch submission until accurate hardware GPS fix is acquired
  ```
- **4. Expected Outcome:** Punch blocked until real hardware GPS fix acquired.

---

### `TC-GEO-007`: Admin Real-Time Tracking Dashboard Verification
- **1. Category & Tags:** Admin & Reporting `[@admin, @geofence]`
- **2. Pre-Conditions:** Marketing employee with active shift and GPS pings.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given Sowmya logs into HR/Admin Web Portal at "Location Monitoring"
  When she selects employee "EMP-MKT-01" for date "Today"
  Then the map displays current location pin, hourly route history, and timestamp within 60 mins
  ```
- **4. Expected Outcome:** Real-time map rendering with active pin and hourly breadcrumbs.

---

### `TC-GEO-008`: Geofence Configuration Update in Settings Module
- **1. Category & Tags:** Admin Settings `[@admin, @settings]`
- **2. Pre-Conditions:** HR Admin accesses Settings > Location Settings.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given Sowmya accesses "Settings > Location Settings"
  When she updates "Hospital Geofence Radius" to "750" meters and saves
  Then subsequent punch operations within 700m are classified as "WITHIN_GEOFENCE"
  ```
- **4. Expected Outcome:** Updated radius (750m) immediately applies to subsequent punches.

---

### `TC-GEO-009`: Multi-Branch Hospital Geofencing Verification
- **1. Category & Tags:** Multi-Location `[@geofence, @multi-branch]`
- **2. Pre-Conditions:** Mercure Hospitals has Branch A (Jubilee Hills) and Branch B (Secunderabad).
- **3. Scenario (Gherkin):**
  ```gherkin
  Given Mercure Hospitals has Branch A (Jubilee Hills) and Branch B (Secunderabad)
  When employee punches in inside Branch A geofence at 09:00 AM
  And punches out inside Branch B geofence at 06:00 PM
  Then both punches are tagged as "WITHIN_GEOFENCE (Valid Hospital Branch)"
  ```
- **4. Expected Outcome:** Both punches validated as within valid company branch perimeters.

---

### `TC-GEO-010`: Fraudulent Impossible Travel Speed Trap
- **1. Category & Tags:** Security & Fraud Detection `[@security, @fraud]`
- **2. Pre-Conditions:** Employee telemetry pings at 2 locations 700km apart within 15 minutes.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee pings GPS in Hyderabad at "10:00:00 AM"
  When employee submits another GPS ping from Mumbai (700 km away) at "10:15:00 AM"
  Then the system flags the session as "FRAUD_ALERT: Impossible Travel Speed (> 2000 km/h)"
  And immediately alerts HR Admin
  ```
- **4. Expected Outcome:** Immediate fraud alert generated; session flagged for HR review.

---

### Dimension 5: Field Visit Recording & Route History (BR08)

### `TC-FVD-001`: Record Field Visit with All Mandatory Fields
- **1. Category & Tags:** Positive Happy Path `[@smoke, @field-visit]`
- **2. Pre-Conditions:** Marketing employee punched in on mobile app.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee is punched in on mobile app
  When employee submits field visit with Time "11:30 AM", Client "Apollo Cradle", Location "Jubilee Hills", Purpose "Doctor outreach", Notes "Met Dr. Sharma", Outcome "COMPLETED"
  Then the visit is saved with auto-captured GPS coordinates
  And appears in the HR Admin Field Visit Summary Report
  ```
- **4. Expected Outcome:** Field visit saved with coordinates and rendered on Admin report.

---

### `TC-FVD-002`: Record Field Visit with Optional Next Follow-up Date
- **1. Category & Tags:** Functional `[@field-visit]`
- **2. Pre-Conditions:** Field visit form open on mobile device.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee submits a field visit for "Care Hospitals"
  When employee specifies "Next Follow-up Date" as "2026-09-20"
  Then the system schedules a follow-up reminder in the employee dashboard
  ```
- **4. Expected Outcome:** Follow-up date persisted and reminder scheduled.

---

### `TC-FVD-003`: Negative - Missing Mandatory Fields in Field Visit
- **1. Category & Tags:** Negative & Defensive `[@negative, @field-visit]`
- **2. Pre-Conditions:** Field visit form open on mobile device.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee is creating a field visit
  When employee leaves Client Name, Location, Purpose, or Outcome empty and submits
  Then the form displays validation error "Field is required" and prevents saving
  ```
- **4. Expected Outcome:** Submission blocked with explicit validation errors for missing fields.

---

### `TC-FVD-004`: Multiple Field Visits in a Single Day (Sequential Visits)
- **1. Category & Tags:** Functional `[@field-visit]`
- **2. Pre-Conditions:** Marketing employee visiting multiple hospitals.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee visits Hospital A at 10:00 AM, Hospital B at 01:00 PM, Hospital C at 04:00 PM
  When employee submits 3 distinct field visit entries
  Then Admin Field Visit Report displays all 3 visits chronologically linked to the day's route
  ```
- **4. Expected Outcome:** All 3 visits saved and rendered sequentially on the Admin timeline.

---

### `TC-FVD-005`: Field Visit Outcome Status Transitions
- **1. Category & Tags:** State Transition `[@state-transition, @field-visit]`
- **2. Pre-Conditions:** Field visit in `SCHEDULED` status.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given a field visit was saved as "SCHEDULED"
  When employee updates outcome to "RESCHEDULED" with note "Doctor in surgery"
  Then the status is updated and audit trail reflects modification timestamp
  ```
- **4. Expected Outcome:** Status transitions to `RESCHEDULED` with audit log entry.

---

### `TC-FVD-006`: Field Visit Summary Report by Hospital Name Filter
- **1. Category & Tags:** Admin Reporting `[@report, @field-visit]`
- **2. Pre-Conditions:** Historical field visits across multiple hospital clients.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given HR Admin accesses "Reports > Field Visits"
  When she selects filter "Hospital = Mercure Hospitals" and date range "This Month"
  Then only visits corresponding to Mercure Hospitals are rendered with total visit count
  ```
- **4. Expected Outcome:** Report filtered strictly by selected hospital client.

---

### Dimension 6: Leave Management, LOP & Sandwich Rules (BR09)

### `TC-LVE-001`: Apply and Approve Leave Workflow across All 6 Leave Types
- **1. Category & Tags:** Positive Happy Path `[@leave, @smoke]`
- **2. Pre-Conditions:** Employee with available leave balance across Casual, Sick, Earned, Permission, Half Day, LOP.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee submits leave for "<LeaveType>" from "2026-09-15" to "2026-09-16"
  When Sowmya (HR Admin) reviews and clicks "Approve"
  Then the leave status transitions to "APPROVED"
  And attendance register marks those dates as "<LeaveType> Leave"
  And zero LOP deduction is applied
  ```
- **4. Expected Outcome:** Leave transitions to `APPROVED`; registered as paid leave with zero LOP.

---

### `TC-LVE-002`: Unapproved / Rejected Leave Automatically Converted to LOP (BR09)
- **1. Category & Tags:** Critical Business Rule `[@critical, @leave, @lop]`
- **2. Pre-Conditions:** Employee absent on rejected leave date.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee applied for "Casual Leave" for "2026-09-18"
  When HR Admin rejects the leave request with reason "Critical marketing launch"
  And employee does not punch in on "2026-09-18"
  Then the attendance engine marks the day as "LOP (Loss of Pay)"
  And 1 day is added to monthly LOP count
  ```
- **4. Expected Outcome:** Unapproved absence automatically classified as LOP (Loss of Pay).

---

### `TC-LVE-003`: Direct LOP (Leave Without Pay) Application
- **1. Category & Tags:** Functional `[@leave, @lop]`
- **2. Pre-Conditions:** Employee applies for 2 days unpaid leave.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee selects Leave Type "LOP (Leave Without Pay)" for 2 days
  When HR Admin approves the LOP application
  Then attendance logs 2 days under "LOP_DAYS"
  And monthly payroll deductions reflect 2 unpaid days
  ```
- **4. Expected Outcome:** 2 unpaid days logged under `LOP_DAYS` in payroll register.

---

### `TC-LVE-004`: Half-Day Leave Calculation (4.5h Regular + 4.5h Leave Credit)
- **1. Category & Tags:** Functional Calculation `[@calculation, @leave]`
- **2. Pre-Conditions:** Approved Half-Day leave for first half of shift.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee has approved "Half Day Leave" for the first half
  When employee punches in at "01:30 PM" and punches out at "06:00 PM" (4.5 hours worked)
  Then daily total = 4.5 hours worked + 4.5 hours leave credit = "9.00" hours
  And zero daily shortfall is flagged
  ```
- **4. Expected Outcome:** 4.5h worked + 4.5h leave credit = 9.00h full day credit with zero shortfall.

---

### `TC-LVE-005`: Negative - Overlapping Leave Applications
- **1. Category & Tags:** Negative & Defensive `[@negative, @leave]`
- **2. Pre-Conditions:** Approved leave exists for Sept 22.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee has approved leave for "2026-09-22"
  When employee attempts to submit another leave request covering "2026-09-22"
  Then the system rejects with error "Leave request already exists for selected dates"
  ```
- **4. Expected Outcome:** Overlapping leave request rejected with validation error.

---

### `TC-LVE-006`: Permission Leave Duration Boundary Check (Max 2 Hours)
- **1. Category & Tags:** Boundary Analysis `[@boundary, @leave]`
- **2. Pre-Conditions:** Employee applies for 2-hour Permission Leave.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee applies for "Permission Leave" from "09:00 AM to 11:00 AM" (2.0 hours)
  When HR approves and employee works 7.0 hours remainder
  Then total daily credit = 7.0h + 2.0h = 9.0h (Full day credited)
  ```
- **4. Expected Outcome:** Full 9.0h day credited (7.0h worked + 2.0h permission).

---

### `TC-LVE-007`: Leave Balance Exhaustion Check
- **1. Category & Tags:** Negative & Defensive `[@negative, @leave]`
- **2. Pre-Conditions:** Employee has 0.0 remaining Sick Leave balance.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee has "0.0" remaining Sick Leave balance
  When employee applies for 1 day Sick Leave
  Then system prompts "Balance exhausted. Request will be processed as LOP upon approval"
  ```
- **4. Expected Outcome:** Prompt warning balance exhaustion; request routed to LOP.

---

### `TC-LVE-008`: Sunday Sandwich Rule Check (Friday Leave + Monday Leave)
- **1. Category & Tags:** Edge Case & Policy `[@edge-case, @leave]`
- **2. Pre-Conditions:** Sandwich rule enabled; unapproved leave on Friday and Monday.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given company attendance policy has "Sandwich Rule = ENABLED"
  When employee takes unapproved leave on Friday and Monday
  Then Sunday is evaluated and added as LOP day (Total = 3 LOP Days)
  ```
- **4. Expected Outcome:** Weekend sandwich evaluated; 3 total LOP days deducted.

---

### `TC-LVE-009`: Compensatory Off (Comp-Off) Grant for Working on Sunday
- **1. Category & Tags:** Functional `[@leave, @comp-off]`
- **2. Pre-Conditions:** Employee worked 9 hours on Sunday; selects Comp-Off preference.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee worked 9.0 hours on Sunday
  When employee opts for "Comp-Off Credit" in Leave preferences
  Then 1.0 Comp-Off Leave Day is credited to employee's leave balance
  And Sunday OT payout is adjusted to 0.0h
  ```
- **4. Expected Outcome:** 1.0 Comp-Off day credited; Sunday OT payout adjusted to 0.0.

---

### `TC-LVE-010`: Maternity / Paternity Extended Leave Locking
- **1. Category & Tags:** Policy & Compliance `[@leave, @maternity]`
- **2. Pre-Conditions:** Approved 90-day Maternity Leave.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee has approved Maternity Leave from Sept 1 to Nov 30
  When monthly payroll executes for September, October, and November
  Then regular monthly hours are credited as Paid Leave Days without shortfall penalty
  ```
- **4. Expected Outcome:** Full monthly regular hours credited as paid leave across entire duration.

---

### Dimension 7: Daily Timesheet Workflow & Approvals (BR10)

### `TC-TMS-001`: Submit Timesheet with All Mandatory Fields
- **1. Category & Tags:** Positive Happy Path `[@smoke, @timesheet]`
- **2. Pre-Conditions:** Employee on Timesheet submission screen.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee is on Timesheet submission interface for date "Today"
  When employee enters Client "Mercure Hospitals", Project "Hospitality", Task Title "Doctor outreach", Description "Visited 4 clinics", Hours "9.0"
  And clicks "Submit Timesheet"
  Then status transitions to "SUBMITTED" and notification is sent to HR
  ```
- **4. Expected Outcome:** Timesheet transitions to `SUBMITTED`; notification dispatched to HR.

---

### `TC-TMS-002`: Negative - Timesheet Submission with Missing Mandatory Fields
- **1. Category & Tags:** Negative & Defensive `[@negative, @timesheet]`
- **2. Pre-Conditions:** Timesheet submission screen open.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee is filling timesheet
  When employee omits Project, Task Title, or Hours Worked and clicks Submit
  Then form displays error "Field is required" and prevents submission
  ```
- **4. Expected Outcome:** Form validation errors displayed; submission blocked.

---

### `TC-TMS-003`: HR Admin Approves Daily Timesheet
- **1. Category & Tags:** Workflow & Approval `[@workflow, @timesheet]`
- **2. Pre-Conditions:** Timesheet in `SUBMITTED` status.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given timesheet "TS-20260901-01" is in "SUBMITTED" status
  When Sowmya opens Timesheet Approval screen and clicks "Approve"
  Then status transitions to "APPROVED" and is locked against employee editing
  ```
- **4. Expected Outcome:** Status transitions to `APPROVED`; edit capabilities locked.

---

### `TC-TMS-004`: HR Admin Requests Changes on Timesheet
- **1. Category & Tags:** Workflow & Revision `[@workflow, @timesheet]`
- **2. Pre-Conditions:** Timesheet in `SUBMITTED` status.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given timesheet is in "SUBMITTED" status
  When Sowmya enters comment "Please elaborate clinic names" and clicks "Request Changes"
  Then status transitions to "CHANGES_REQUESTED"
  And employee receives notification to edit and resubmit
  ```
- **4. Expected Outcome:** Status transitions to `CHANGES_REQUESTED` with HR revision comment.

---

### `TC-TMS-005`: Timesheet Total Hours Reconciliation with Attendance Hours
- **1. Category & Tags:** Reconciliation `[@reconciliation, @timesheet]`
- **2. Pre-Conditions:** Attendance punch duration = 9.50 hours.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee punched duration is "9.50" hours
  When employee logs 2 tasks: Task 1 (5.0h) + Task 2 (4.5h) = 9.5h
  Then system flags timesheet as "RECONCILED: 100% attendance match"
  ```
- **4. Expected Outcome:** Timesheet flagged as 100% reconciled against punch records.

---

### `TC-TMS-006`: Timesheet Productivity Report by Project and Task
- **1. Category & Tags:** Admin Reporting `[@report, @timesheet]`
- **2. Pre-Conditions:** Historical approved timesheets for Project Hospitality.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given HR Admin navigates to "Reports > Timesheet"
  When she generates report for "Project = Hospitality"
  Then report aggregates: Total Hours Worked, Total Tasks Completed, and Employee Breakdown
  ```
- **4. Expected Outcome:** Aggregated productivity report generated with employee task breakdowns.

---

### `TC-TMS-007`: Granular 15-Minute Timesheet Task Increments (0.25h)
- **1. Category & Tags:** Precision `[@timesheet, @granular]`
- **2. Pre-Conditions:** Tasks logged with fractional 15-minute durations.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee logs 3 tasks with fractional durations: 1.25h, 3.50h, 4.25h (Total = 9.00h)
  When timesheet is submitted
  Then the system persists all 3 fractional line-items without rounding loss
  ```
- **4. Expected Outcome:** Exact fractional hours (1.25, 3.50, 4.25) persisted without truncation.

---

### `TC-TMS-008`: Future-Dated Timesheet Submission Block
- **1. Category & Tags:** Negative & Defensive `[@negative, @timesheet]`
- **2. Pre-Conditions:** Current calendar date is Sept 15.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given current calendar date is "2026-09-15"
  When employee attempts to submit timesheet for "2026-09-16"
  Then the system blocks submission with error "Cannot submit timesheets for future dates"
  ```
- **4. Expected Outcome:** Future timesheet submission rejected with error message.

---

### `TC-TMS-009`: Timesheet Under-Allocation Warning
- **1. Category & Tags:** Validation & Warning `[@warning, @timesheet]`
- **2. Pre-Conditions:** Attendance duration = 9.0h; timesheet tasks = 4.0h.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee punch duration is "9.00" hours
  When employee submits timesheet with only "4.00" hours of tasks
  Then system shows non-blocking warning: "5.00 hours unallocated to tasks. Proceed?"
  ```
- **4. Expected Outcome:** Warning displayed alerting employee of unallocated hours.

---

### Dimension 8: Attendance Regularization & Manual Overrides

### `TC-REG-001`: Employee Submits Regularization Request for Forgotten Punch In
- **1. Category & Tags:** Workflow & Regularization `[@regularization, @workflow]`
- **2. Pre-Conditions:** Employee arrived at 09:00 AM but forgot to punch in until 12:00 PM.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee arrived at 09:00 AM but forgot to punch in until 12:00 PM
  When employee submits "Attendance Regularization Request" for 09:00 AM with reason "Emergency ward visit"
  And HR Admin approves the request
  Then the punch-in time is adjusted to 09:00 AM and audit log records regularization
  ```
- **4. Expected Outcome:** Punch time updated to 09:00 AM with immutable audit trail entry.

---

### `TC-REG-002`: Rejection of Regularization Request Past Payroll Cut-off
- **1. Category & Tags:** Policy & Cutoff `[@regularization, @cutoff]`
- **2. Pre-Conditions:** September payroll locked on Oct 1st.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given September payroll was locked on Oct 1st
  When employee attempts to regularize a punch on Sept 12th on Oct 5th
  Then system rejects with "Payroll period locked. Contact HR for manual adjustment voucher"
  ```
- **4. Expected Outcome:** Regularization rejected on locked payroll period.

---

### `TC-REG-003`: Maximum Regularization Limits Per Calendar Month (Max 3 Allowed)
- **1. Category & Tags:** Policy & Quota `[@regularization, @quota]`
- **2. Pre-Conditions:** Employee already has 3 approved regularizations this month.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee has already submitted 3 approved regularizations this month
  When employee attempts to submit a 4th regularization request
  Then system blocks submission: "Monthly regularization limit (3) exceeded"
  ```
- **4. Expected Outcome:** 4th regularization blocked due to quota limit.

---

### Dimension 9: Cross-Module Lifecycle & PIM Integrations

### `TC-INT-PIM-01`: Terminated Employee Immediate Session Revocation
- **1. Category & Tags:** Security & Integration `[@integration, @security, @pim]`
- **2. Pre-Conditions:** Employee terminated in PIM at 11:00 AM.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given HR terminates employee "EMP-MKT-09" in PIM at "11:00 AM"
  When employee attempts to Punch Out or submit a Field Visit on mobile at "11:30 AM"
  Then the mobile API returns HTTP 401 Unauthorized
  And the active session is destroyed immediately
  ```
- **4. Expected Outcome:** Mobile session revoked immediately; subsequent API calls return HTTP 401.

---

### `TC-INT-PIM-02`: Shift Reassignment Mid-Day Calculation
- **1. Category & Tags:** Integration & State `[@integration, @shift-change]`
- **2. Pre-Conditions:** Employee punched in at 07:00 AM; shift reassigned at 10:00 AM.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee punches in at "07:00 AM" under Shift 1
  When HR updates employee shift to Shift 3 (10:00 AM - 07:00 PM) at 10:00 AM
  And employee punches out at "07:00 PM" (12 hours duration)
  Then working hours are calculated continuously from 07:00 AM without zeroing out
  ```
- **4. Expected Outcome:** 12.00 hours calculated continuously from 07:00 AM (9.0h regular + 3.0h OT).

---

### `TC-INT-PIM-03`: Mid-Month New Hire Pro-Rata Monthly Baseline
- **1. Category & Tags:** Integration & Payroll `[@integration, @pro-rata]`
- **2. Pre-Conditions:** New hire joins on Sept 15th (13 remaining working days).
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee joins on "September 15th" with 13 remaining working days
  When month-end payroll executes
  Then the monthly baseline target is pro-rated to 13 * 9 = 117.0 hours
  And employee is not penalized for missing the first 117 hours of the month
  ```
- **4. Expected Outcome:** Monthly baseline pro-rated to 117.0h; zero false shortfall flagged.

---

### Dimension 10: Interlinked Triangulation & GPS Audit Anomalies

### `TC-INT-LVE-01`: The 'Ghost Punch' Trap (Punching in on Approved Leave)
- **1. Category & Tags:** Triangulation & Integrity `[@triangulation, @leave]`
- **2. Pre-Conditions:** Approved full-day Casual Leave for today.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee has approved full-day Casual Leave for "2026-09-14"
  When employee triggers a Punch In at "09:30 AM"
  Then the system prompts "Active approved leave detected for today. Cancel leave and log work?"
  And prevents double-counting of both 9h worked + 1 paid leave day
  ```
- **4. Expected Outcome:** Confirmation prompt triggered; double-counting prevented.

---

### `TC-INT-LVE-02`: Retroactive Leave Approval with LOP Auto-Reversal
- **1. Category & Tags:** Triangulation & Auto-Recovery `[@triangulation, @lop-reversal]`
- **2. Pre-Conditions:** Unapproved absence marked LOP on Monday.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee was marked LOP for unapproved absence on Monday
  When HR approves a retroactive Sick Leave request on Friday
  Then the LOP deduction is automatically reversed and 1 day is re-credited to Sick Leave
  ```
- **4. Expected Outcome:** Automatic removal of LOP deduction and re-crediting of paid Sick Leave.

---

### `TC-INT-LVE-03`: Timesheet Submission Blocked on Approved Full-Day Leave Date
- **1. Category & Tags:** Triangulation & Validation `[@triangulation, @timesheet-leave]`
- **2. Pre-Conditions:** Approved full-day Sick Leave for Sept 18.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee has approved full-day Sick Leave for "2026-09-18"
  When employee attempts to submit a 9-hour timesheet for "2026-09-18"
  Then the timesheet engine rejects with "Cannot log project task hours on an approved leave date"
  ```
- **4. Expected Outcome:** Timesheet submission rejected on approved leave date.

---

### `TC-INT-FVD-01`: Field Visit Logged Outside Punch Hours
- **1. Category & Tags:** Triangulation `[@triangulation, @field-visit]`
- **2. Pre-Conditions:** Employee punched out at 05:00 PM; records visit 06:00 PM - 07:30 PM.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee punched out at "05:00 PM"
  When employee submits a Field Visit recorded from "06:00 PM to 07:30 PM"
  Then the system prompts to auto-extend the punch record to 07:30 PM with OT credit
  ```
- **4. Expected Outcome:** System prompts auto-extension of punch hours to 07:30 PM with OT.

---

### `TC-INT-FVD-02`: GPS Audit Anomaly (Claimed Address vs. Actual GPS Breadcrumb)
- **1. Category & Tags:** Fraud Detection & Audit `[@audit-anomaly, @fraud-detection]`
- **2. Pre-Conditions:** Field visit claims Banjara Hills; GPS ping in Kukatpally (20km away).
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee submits a Field Visit claiming location "Care Hospitals Banjara Hills"
  When the background GPS telemetry shows the device was 20 km away in "Kukatpally"
  Then the Admin Field Visit Report flags the entry with "⚠️ Location Discrepancy (> 5km)"
  ```
- **4. Expected Outcome:** Admin report flags entry with visual location discrepancy warning badge.

---

### Dimension 11: Hardware, Network, Clock & Date-Boundary Traps

### `TC-INT-HW-01`: Client Device Timezone / System Clock Tampering
- **1. Category & Tags:** Security & Clock Tamper `[@clock-tamper, @security]`
- **2. Pre-Conditions:** Phone clock manually set to 08:50 AM while server time is 09:50 AM.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee device clock is manually set to "08:50 AM" while server time is "09:50 AM"
  When employee triggers Punch In
  Then the backend uses server NTP UTC time ("09:50 AM") for the persistent timestamp
  And flags the punch as late according to shift policy
  ```
- **4. Expected Outcome:** Server NTP time enforced; client device clock override ignored.

---

### `TC-INT-HW-02`: Device Battery Death & Telemetry Gap Recovery
- **1. Category & Tags:** Hardware Resiliency `[@battery-death, @telemetry-gap]`
- **2. Pre-Conditions:** Battery dies at 11:00 AM; phone recharged and punch-out at 06:00 PM.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee punches in at "09:00 AM" and phone battery dies at "11:00 AM"
  When phone is recharged and employee punches out at "06:00 PM"
  Then the 9.0-hour work duration is calculated correctly
  And the location route report displays a clear gap: "Telemetry offline: 11:00 AM - 06:00 PM"
  ```
- **4. Expected Outcome:** 9.0h duration calculated; telemetry gap clearly annotated on map.

---

### `TC-EDGE-001`: Continuous 24-Hour Emergency Shift Calculation
- **1. Category & Tags:** Edge Case `[@edge-case, @24-hour-shift]`
- **2. Pre-Conditions:** Emergency hospital shift running 24 continuous hours.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee punches in at "07:00 AM on Day 1" and punches out at "07:00 AM on Day 2"
  When the engine calculates hours
  Then Day 1 is credited with 9.0h regular + 8.0h OT (until midnight)
  And Day 2 is credited with 7.0h OT (midnight to 7:00 AM)
  ```
- **4. Expected Outcome:** Hours split cleanly across calendar dates (Day 1: 9h reg + 8h OT; Day 2: 7h OT).

---

### `TC-EDGE-002`: Shift 5 Extended Overtime into Next Morning Shift
- **1. Category & Tags:** Boundary Analysis `[@night-shift, @extended-ot]`
- **2. Pre-Conditions:** Shift 5 (4 PM - 1 AM) works extended hours until 6:00 AM (14h total).
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee punches in at "04:00 PM" and punches out at "06:00 AM" (14 hours)
  When calculation runs
  Then 9.0 hours are regular and 5.0 hours are recorded as Night Overtime
  ```
- **4. Expected Outcome:** 9.0h regular + 5.0h Night Overtime logged.

---

### `TC-EDGE-003`: Month-End Midnight Crossing Punch (Sept 30 11:30 PM to Oct 1 02:00 AM)
- **1. Category & Tags:** Boundary & Financial `[@month-end, @midnight-crossing]`
- **2. Pre-Conditions:** Punch spans month-end financial rollover.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee punches in at "11:30 PM on Sept 30th" and punches out at "02:00 AM on Oct 1st"
  When payroll consolidation runs
  Then 0.5 hours are attributed to September payroll and 2.0 hours are attributed to October payroll
  ```
- **4. Expected Outcome:** 0.5h billed to September; 2.0h billed to October payroll.

---

### `TC-EDGE-004`: Leap Year (Feb 29) Working Hours Calculation
- **1. Category & Tags:** Calendar Boundary `[@leap-year]`
- **2. Pre-Conditions:** Date is February 29th in a leap year.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given the calendar year is a leap year and current date is "Feb 29th"
  When employee works 9.0 hours on Feb 29th
  Then hours are credited to February monthly totals without throwing invalid date exceptions
  ```
- **4. Expected Outcome:** Feb 29 hours successfully credited without date formatting exceptions.

---

### Dimension 12: Security, XSS/SQLi, Replay Attacks & Payroll Audit

### `TC-SEC-001`: RBAC - Employee Cannot Access HR Admin Settings or Approve Own Requests
- **1. Category & Tags:** Security & RBAC `[@security, @rbac]`
- **2. Pre-Conditions:** User logged in with standard "Employee" role.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee is logged in with role "Employee"
  When employee attempts to navigate to "/web/index.php/admin/viewSystemUsers"
  Or submits a POST request to "/api/leave/approve" for own leave
  Then the system returns HTTP 403 Forbidden
  And redirects employee to self-service dashboard
  ```
- **4. Expected Outcome:** Access blocked with HTTP 403 Forbidden.

---

### `TC-SEC-002`: RBAC - CEO vs HR Admin (Sowmya) Access Verification
- **1. Category & Tags:** Security & RBAC `[@rbac]`
- **2. Pre-Conditions:** User logged in with "CEO / HR Admin" credentials.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given CEO is logged in with role "CEO / HR Admin"
  When CEO accesses Executive Reports, Location Monitoring, and Attendance Summary
  Then all administrative controls and organizational analytics are fully accessible
  ```
- **4. Expected Outcome:** Full administrative access granted to executive dashboards and reports.

---

### `TC-SEC-003`: Concurrency - Simultaneous Web and Mobile Punch Requests
- **1. Category & Tags:** Concurrency & Mutex `[@concurrency]`
- **2. Pre-Conditions:** Same user issues simultaneous punch from mobile and web browser (50ms delta).
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee triggers "Punch In" via mobile app at "09:00:00.100 AM"
  And simultaneously triggers "Punch In" via web browser at "09:00:00.150 AM"
  Then the database transactions use mutex locking: Exactly 1 punch session is created
  And the second request receives "409 Conflict: Session already active"
  ```
- **4. Expected Outcome:** Database mutex prevents duplicate sessions; second request receives HTTP 409.

---

### `TC-SEC-004`: Concurrency - Simultaneous Timesheet Edit while HR Approves
- **1. Category & Tags:** Concurrency & Locking `[@concurrency]`
- **2. Pre-Conditions:** Timesheet under active HR review.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given timesheet is under review
  When HR approves timesheet at "11:00:00 AM"
  And employee attempts to update description at "11:00:01 AM"
  Then the update is rejected with "400 Bad Request: Cannot edit approved timesheet"
  ```
- **4. Expected Outcome:** Edit rejected; approved timesheet is immutable.

---

### `TC-SEC-005`: Payroll-Ready Consolidated Export (All 6 Core Metrics)
- **1. Category & Tags:** Critical Payroll Export `[@payroll, @critical]`
- **2. Pre-Conditions:** Month-end attendance data consolidated for September.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given month-end attendance calculation is triggered for "September 2026"
  When HR Admin clicks "Export Payroll Data (CSV/Excel)"
  Then the generated file contains all mandatory columns with exact calculations: Regular Hours (max 234h), Monthly Worked Hours, Monthly OT, Sunday OT (Priority 1), Approved Leave Days, LOP Days
  ```
- **4. Expected Outcome:** Consolidated CSV/Excel export contains all 6 core metrics with 100% calculation accuracy.

---

### `TC-SEC-006`: Audit Trail & Tamper-Proof Logging
- **1. Category & Tags:** Compliance & Audit `[@audit]`
- **2. Pre-Conditions:** HR Admin corrects punch time from 10:30 AM to 09:00 AM.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given HR Admin manually corrects an employee's punch time from "10:30 AM" to "09:00 AM"
  When the change is saved
  Then the system records an immutable audit log: Modified By, UTC Timestamp, Old Value (10:30 AM), New Value (09:00 AM), Reason
  ```
- **4. Expected Outcome:** Immutable audit log created with user, timestamp, before/after values, and reason.

---

### `TC-SEC-007`: Non-Functional - Location Sync Performance under 30 Seconds
- **1. Category & Tags:** Non-Functional & Performance `[@performance]`
- **2. Pre-Conditions:** 20 marketing employees trigger hourly telemetry simultaneously.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given 20 marketing employees trigger hourly location pings simultaneously
  When background sync fires
  Then 100% of telemetry payloads are processed and reflected on dashboard in < 30 seconds
  ```
- **4. Expected Outcome:** All 20 location pings processed and rendered within 30 seconds.

---

### `TC-SEC-008`: Security - Data Encryption in Transit (TLS 1.2+) & Sensitive Field Masking
- **1. Category & Tags:** Security & Transport `[@security]`
- **2. Pre-Conditions:** Network inspection on active API requests.
- **3. Scenario (Gherkin):**
  ```gherkin
  When API requests are inspected during mobile/web interaction
  Then all endpoints enforce HTTPS with TLS 1.2+
  And passwords and auth tokens are excluded from logging and response payloads
  ```
- **4. Expected Outcome:** TLS 1.2+ enforced; passwords and tokens stripped from logs.

---

### `TC-SEC-009`: Security - XSS and SQL Injection Payload Injection in Note Fields
- **1. Category & Tags:** Security & Injection `[@security, @sqli-xss]`
- **2. Pre-Conditions:** User on Punch In Note, Field Visit Notes, or Timesheet Description forms.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee is on Punch Note, Field Visit Notes, or Timesheet Task form
  When employee enters `<script>alert('xss')</script>` or `'; DROP TABLE attendance_records; --`
  Then the input is sanitized and stored as literal string
  And script execution is blocked on web and mobile views
  ```
- **4. Expected Outcome:** All script and SQL injection payloads sanitized and stored safely as literal strings.

---

### `TC-SEC-010`: Security - Replay Attack Prevention on Signed Punch API Telemetry
- **1. Category & Tags:** Security & Replay Attack `[@security, @replay-attack]`
- **2. Pre-Conditions:** Attacker captures legitimate signed GPS payload from 09:00 AM.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given attacker captures a legitimate signed Punch In GPS payload from "09:00 AM"
  When attacker replays the identical payload at "11:00 AM"
  Then the server rejects the request with HTTP 401: "Nonce/Timestamp expired"
  ```
- **4. Expected Outcome:** Replayed telemetry payload rejected with expired nonce/timestamp error.

---

### `TC-ATT-009`: Late Arrival Tagging in Flexible Attendance (Late Report vs Duration)
- **1. Category & Tags:** Functional & Reporting `[@attendance, @late-punch]`
- **2. Pre-Conditions:** Employee assigned to Shift 1 (07:00 AM - 04:00 PM); flexible attendance active.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee assigned to Shift 1 punches in late at "08:30 AM" (90 minutes past shift start)
  When employee works full duration until "05:30 PM" (9.0 hours worked)
  Then daily regular hours are recorded as "9.00" hours with zero shortfall penalty
  And the Attendance Late Report records entry: "Late by 90 mins (Shift start: 07:00 AM)"
  ```
- **4. Expected Outcome:** Full 9.0h duration credited without shortfall; late arrival tagged in Late Report.

---

### `TC-SET-001`: Settings Module: Configure Shift Grace Periods & Annual Leave Quotas
- **1. Category & Tags:** Admin Settings `[@admin, @settings]`
- **2. Pre-Conditions:** HR Admin accesses Settings Module (Section 2.8).
- **3. Scenario (Gherkin):**
  ```gherkin
  Given Sowmya (HR Admin) navigates to "Settings > Leave Settings & Shift Settings"
  When she configures Casual Leave quota to 12 days and sets Shift 1 grace period to 15 minutes
  And clicks "Save All Settings"
  Then new employee leave allocations reflect 12 days Casual Leave
  And punch-ins at 07:14 AM are classified as on-time without late penalty
  ```
- **4. Expected Outcome:** Settings successfully updated and enforced on downstream workflows.

---

### `TC-SEC-011`: Web Self-Service Access Control for Field Marketing Employees
- **1. Category & Tags:** Security & RBAC `[@security, @rbac]`
- **2. Pre-Conditions:** HR Admin configures employee "EMP-MKT-03" with "Web Self-Service = DISABLED".
- **3. Scenario (Gherkin):**
  ```gherkin
  Given employee "EMP-MKT-03" has web portal access disabled by HR policy
  When employee navigates to web portal login page and logs in
  Then web dashboard displays: "Web self-service is disabled for your role. Please use the mobile application"
  And web punch-in and field visit recording actions are blocked
  ```
- **4. Expected Outcome:** Web portal access blocked for field employees with mobile-only policy.

---

### `TC-FVD-007`: Field Visit Follow-up Date Automated Reminder Trigger
- **1. Category & Tags:** Workflow & Notification `[@field-visit, @notification]`
- **2. Pre-Conditions:** Field visit scheduled with Next Follow-up Date "2026-09-15".
- **3. Scenario (Gherkin):**
  ```gherkin
  Given a field visit with Apollo Cradle has scheduled follow-up date "2026-09-15"
  When the system calendar advances to "2026-09-15 at 08:00 AM"
  Then the mobile application triggers a notification: "Follow-up reminder: Apollo Cradle visit scheduled today"
  And task is added to employee's daily field schedule
  ```
- **4. Expected Outcome:** Automated follow-up reminder dispatched on scheduled date.

---

### `TC-RPT-004`: Multi-Dimensional Report Aggregations (By Hospital & By Employee)
- **1. Category & Tags:** Reporting & Analytics `[@report, @analytics]`
- **2. Pre-Conditions:** Monthly historical data for Marketing Team across 10 client hospitals.
- **3. Scenario (Gherkin):**
  ```gherkin
  Given HR Admin opens "Reports Module"
  When she generates "Field Visits by Hospital" and "Timesheet Productivity by Employee"
  Then report renders aggregated visit counts per hospital, total doctor engagements, and total billing hours
  ```
- **4. Expected Outcome:** Multi-dimensional reports generated accurately with zero missing aggregated rows.

---

### `TC-SEC-012`: Non-Functional: Database Data-at-Rest Encryption (AES-256)
- **1. Category & Tags:** Non-Functional Security `[@security, @data-at-rest]`
- **2. Pre-Conditions:** Database storage volume inspection.
- **3. Scenario (Gherkin):**
  ```gherkin
  When database disk volumes and backup dumps are inspected for attendance and GPS tables
  Then all GPS telemetry coordinates, employee passwords, and salary figures are encrypted using AES-256
  And plain-text inspection reveals zero raw PII exposure
  ```
- **4. Expected Outcome:** AES-256 encryption verified at rest for database tables and backup archives.

---

## 🎯 Final Sign-Off & Verification

- **Master Coverage Verdict:** All **92 Scenarios** across 12 Dimensions strictly follow the **4-Part Standardized Test Case Schema** (`Category & Tags`, `Pre-Conditions`, `Scenario (Gherkin)`, `Expected Outcome`).
- **Traceability Verification:** 100% indexed in [knowledge/traceability-matrix.json](file:///e:/Projects/Orange%20HRMS/playwright_framework/knowledge/traceability-matrix.json).

