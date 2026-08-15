# Feature: User Login

## Test Plan Objective
Verify the user authentication functionality of the OrangeHRMS application.

---

### Test Case: TC-01 - Successful Login
- **1. Test Case ID & Description:** TC-01: Verify user can log in with valid credentials.
- **2. Pre-Conditions:**
  - User has a valid account.
  - Browser is opened to the login page.
- **3. Scenario (Gherkin):**
  - Given the login page is open
  - When the user enters valid username and password
  - And clicks the login button
  - Then the user should be redirected to the Dashboard page
- **4. Expected Outcome:** User is successfully authenticated and redirected to the Dashboard.

### Test Case: TC-02 - Unsuccessful Login
- **1. Test Case ID & Description:** TC-02: Verify error message on invalid login.
- **2. Pre-Conditions:**
  - Browser is opened to the login page.
- **3. Scenario (Gherkin):**
  - Given the login page is open
  - When the user enters invalid username or password
  - And clicks the login button
  - Then the application should display "Invalid credentials" error message
- **4. Expected Outcome:** Error message is visible and login is blocked.

### Test Case: TC-03 - Password Masking
- **1. Test Case ID & Description:** TC-03: Verify password input masking.
- **2. Pre-Conditions:**
  - Browser is opened to the login page.
- **3. Scenario (Gherkin):**
  - Given the login page is open
  - When the user enters characters into the password field
  - Then the input characters should be masked (dots or asterisks)
- **4. Expected Outcome:** Password is not visible in plain text.
