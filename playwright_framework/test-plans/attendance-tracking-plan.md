# Test Plan: Attendance and Location Tracking

## 1. Overview
Gherkin-style scenarios for HRMS Attendance and Location Tracking.

## 2. Scenarios

### Feature: Attendance Punch In/Out

Scenario: Successful Punch In
  Given the user is on the dashboard
  And the user is in an 'Idle' state
  When the user clicks 'Punch In'
  Then the system should transition to 'Active' state
  And the system should start the background location service

Scenario: Reject Duplicate Punch In
  Given the user is in an 'Active' state
  When the user clicks 'Punch In'
  Then the system should reject the action
  And show error: "Already punched in."

Scenario: Successful Punch Out
  Given the user is in an 'Active' state
  When the user clicks 'Punch Out'
  Then the system should transition to 'Idle' state
  And stop the location service
  And compute total duration
  And update timesheet

### Feature: Location Tracking

Scenario: GPS Permission Denied
  Given the user is on the dashboard
  And GPS permissions are denied
  When the user attempts to 'Punch In'
  Then the action should be blocked
  And show error: "GPS permission required for attendance."

### Feature: Working Hours Calculation

Scenario: Daily Overtime
  Given the user has worked for 10 hours
  Then the system should record 1 hour as daily OT

Scenario: Monthly Overtime
  Given the user has worked for 240 hours in a month
  Then the system should record 6 hours as monthly OT
