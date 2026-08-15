# Requirement: HRMS Attendance and Location Tracking
- Source: Mercure_Hospitals_HRMS_Requirement.pdf
- Status: Exhaustive Mapping (Ready for Final Validation)

---
## Phase 1: Structural Map
1. **Overview**
2. **Functional Requirements**
   - 2.1 Roles & Responsibilities
   - 2.2 Attendance Management
     - 2.2.1 Shift Configuration
     - 2.2.2 Flexible Attendance Rules
   - 2.3 Working Hour & Overtime Calculation
   - 2.4 Mobile Attendance & Location Tracking
   - 2.5 Field Visit Recording
   - 2.6 Leave Management
   - 2.7 Timesheet Module
   - 2.8 Settings Module
   - 2.9 Reports
   - 2.10 Payroll-Ready Attendance Data
3. **Business Rules (Consolidated)**
4. **Non-Functional Requirements**

---
## Phase 2: Raw Ingestion
(Captured content from source document)
- Mercure Hospitals - dataqHR HRMS implementation for the Marketing Team.
- Roles: Sowmya (HR/Admin), CEO (HR/Admin), Employees (Mobile App/Optional Web Portal).
- Shifts: 5 shifts (7a-4p, 9a-6p, 10a-7p, 12p-9p, 4p-1a).
- Flexible attendance, hours based on punch-in/out.
- 9h/day required, 234h/month required.
- Sunday OT is priority.
- GPS captured at Punch-In, Hourly, Punch-Out.
- Geofencing: 500m.
- Fields for visit: Time, Client/Hospital, Location, Purpose, Notes, Outcome/Status.
- Leave Types: Casual, Sick, Earned, Permission, Half Day, LOP.
- Timesheet: Client, Project, Task fields.
- Payroll data: Regular, Monthly, OT, Sunday OT, Leave, LOP.

---
## Phase 3: Exhaustive Data Mapping

### 1. Overview
Mercure Hospitals - dataqHR HRMS implementation for the Marketing Team to manage attendance, working hours, overtime, leave, timesheets, field visits, and location tracking.

### 2. Functional Requirements

#### 2.1 Roles & Responsibilities
| Role | Access | Responsibilities |
| :--- | :--- | :--- |
| Sowmya - HR/Admin | HR/Admin Web Portal | Employee management, attendance, leave, OT, location monitoring, field visits, timesheet approvals and reports. |
| CEO - HR/Admin | HR/Admin Web Portal | Administrative oversight, approvals, reports and monitoring. |
| Employees | Mobile Application | Punch in/out, location tracking, field visits, leave applications and daily timesheets. |
| Employees - Optional | Web Portal | Employee self-service where enabled. |

#### 2.2 Attendance Management
##### 2.2.1 Shift Configuration (9h nominal)
| Shift | Timing |
| :--- | :--- |
| Shift 1 | 7:00 AM – 4:00 PM |
| Shift 2 | 9:00 AM – 6:00 PM |
| Shift 3 | 10:00 AM – 7:00 PM |
| Shift 4 | 12:00 PM – 9:00 PM |
| Shift 5 | 4:00 PM – 1:00 AM (next day) |

##### 2.2.2 Flexible Attendance Rules
- Punch in/out at any time (not blocked by shift timings).
- Employees may work beyond shift timings.
- Working hours calculated from actual punch-in/punch-out duration.

#### 2.3 Working Hour & Overtime Calculation
| Metric | Requirement |
| :--- | :--- |
| Daily Required | 9 hours |
| < 9 hours | Shortfall reflected in reports. |
| Exactly 9 hours | Regular working day. |
| > 9 hours | Excess daily hours = OT. |
| Monthly Target | 26 working days = 234 hours. |
| Monthly OT | Hours > 234. |
| Sunday OT | Treated as OT, regardless of daily/monthly limits. |

#### 2.4 Mobile Attendance & Location Tracking
- GPS captured at: Punch In, Hourly, Punch Out.
- **Interval:** 1 hour precisely.
- **Geofencing:** Radius = 500m.
- Admin Dashboard: Current location, Timeline, Route history, Last update.

#### 2.5 Field Visit Recording
- **Mandatory:** Visit Time, Client/Hospital Name, Location, Purpose, Meeting Notes, Outcome/Status.
- **Optional:** Next Follow-up Date.
- **Auto:** GPS Location.

#### 2.6 Leave Management
- **Types:** Casual, Sick, Earned, Permission, Half Day, LOP (Leave Without Pay).
- **Workflow:** Submit -> Review -> Approve/Reject.
- **Note:** Non-approved leave = LOP.

#### 2.7 Timesheet Module
- **Configuration:** Client: Mercure Hospitals, Project: Hospitality.
- **Mandatory:** Date, Project, Task Title, Task Description, Hours Worked, Description.
- **Workflow:** Submit -> Review -> Approve/Request Changes.

#### 2.8 Settings Module
- Employee Management, Shift Management, Attendance Settings, Leave Settings, Timesheet Settings, Location Settings.

#### 2.9 Reports
- Attendance (Daily/Monthly, OT, Sunday OT, Late).
- Location (History, Tracking, Field).
- Field Visits (Summary, Hospital, Employee).
- Timesheet (Productivity, Project, Client, Task).

#### 2.10 Payroll-Ready Attendance Data
- Regular working hours, Monthly worked hours, Monthly OT hours, Sunday OT hours, Leave days, LOP days.

---
### 3. Business Rules (Consolidated)
| ID | Rule |
| :--- | :--- |
| BR01 | Nominal shift 9h; flexible attendance. |
| BR02 | Punch-in/out never blocked by shift time. |
| BR03 | Actual duration is basis for calculation. |
| BR04 | Daily > 9h = OT. |
| BR05 | Monthly > 234h = Monthly OT. |
| BR06 | Sunday = OT (Priority 1). |
| BR07 | Location captured: Punch-in, Hourly, Punch-out. |
| BR08 | Multiple field visits allowed. |
| BR09 | Leave not approved = LOP. |
| BR10 | Timesheets submitted daily; requires HR review. |

---
### 4. Non-Functional Requirements
- **Performance:** Location sync < 30s hourly trigger.
- **Security:** Data encrypted in transit (TLS 1.2+) and at rest.
