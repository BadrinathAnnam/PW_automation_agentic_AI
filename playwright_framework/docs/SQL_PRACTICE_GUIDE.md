# 🐘 PostgreSQL & SQL Hands-On Practice Guide

This guide provides everything you need to practice SQL using the containerized PostgreSQL environment and integrate database verification with your Playwright test framework.

---

## 1. Quick Start with Docker

### Start the Database
Run the helper npm script from the project root:
```bash
npm run db:up
```
*This starts the `orangehrms-postgres-db` container on port `5432` and automatically runs [`init.sql`](../docker/db-init/init.sql) to seed the database.*

### Reset the Database (Wipe & Re-seed)
```bash
npm run db:reset
```

### Stop the Database
```bash
npm run db:down
```

---

## 2. Viewing the Database in a Web Browser UI (Adminer)

Whenever the database is running (`npm run db:up`), you can open your browser to view tables, browse records, and execute SQL queries:

1. Open your browser and navigate to: **[http://localhost:8080](http://localhost:8080)**
2. Login with the following pre-configured credentials:
   * **System:** `PostgreSQL`
   * **Server:** `postgres-db`
   * **Username:** `postgres`
   * **Password:** `password123`
   * **Database:** `orangehrm_practice`
3. Click **Login** $\rightarrow$ You can now view table schemas, click **Select data** to see rows, or click **SQL command** to practice queries directly in your browser.

---

## 3. Connecting with DBeaver (Dedicated Desktop Client)

1. Download & install **[DBeaver Community](https://dbeaver.io/)**.
2. Click **New Database Connection** (Plug icon with `+`).
3. Select **PostgreSQL** and click **Next**.
4. Enter the connection settings:
   * **Host:** `localhost`
   * **Port:** `5432`
   * **Database:** `orangehrm_practice`
   * **Username:** `postgres`
   * **Password:** `password123`
5. Click **Test Connection ...** $\rightarrow$ Click **Finish**.
6. Open **SQL Editor** (`Ctrl + ]` or `Cmd + ]`) and start running queries!

---

## 3. Database Schema Overview

```
┌──────────────────┐       ┌────────────────────────┐       ┌─────────────────┐
│   departments    │       │       employees        │       │      jobs       │
├──────────────────┤       ├────────────────────────┤       ├─────────────────┤
│ id (PK)          │1     *│ id (PK)                │*     1│ id (PK)         │
│ name             ├───────┤ department_id (FK)     ├───────┤ title           │
│ location         │       │ job_id (FK)            │       │ min_salary      │
│ created_at       │       │ manager_id (FK -> self)│       │ max_salary      │
└──────────────────┘       │ employee_code          │       │ created_at      │
                           │ first_name, last_name  │       └─────────────────┘
                           │ email, phone_number    │
                           │ hire_date, salary      │
                           │ status                 │
                           └──────┬──────────┬──────┘
                                  │1         │1
                                  │*         │*
                   ┌──────────────┴───┐  ┌───┴────────────────────────┐
                   │  leave_requests  │  │     attendance_records     │
                   ├──────────────────┤  ├────────────────────────────┤
                   │ id (PK)          │  │ id (PK)                    │
                   │ employee_id (FK) │  │ employee_id (FK)           │
                   │ leave_type       │  │ punch_in, punch_out        │
                   │ start_date       │  │ work_duration_hours        │
                   │ end_date         │  │ note                       │
                   │ days_count       │  │ created_at                 │
                   │ status, reason   │  └────────────────────────────┘
                   └──────────────────┘
```

---

## 4. Hands-On SQL Practice Queries

### 🔹 Level 1: Basics & Filtering

#### 1. Retrieve all active employees
```sql
SELECT employee_code, first_name, last_name, email, salary 
FROM employees 
WHERE status = 'ACTIVE' 
ORDER BY salary DESC;
```

#### 2. Find employees with salary between $80,000 and $120,000
```sql
SELECT first_name, last_name, salary 
FROM employees 
WHERE salary BETWEEN 80000 AND 120000 
ORDER BY salary ASC;
```

#### 3. Search employees with email ending in `orangehrm.internal`
```sql
SELECT first_name, last_name, email 
FROM employees 
WHERE email LIKE '%@orangehrm.internal';
```

---

### 🔹 Level 2: Multi-Table Joins

#### 4. INNER JOIN: Employee details with Job Title and Department
```sql
SELECT 
    e.employee_code,
    e.first_name || ' ' || e.last_name AS full_name,
    j.title AS job_title,
    d.name AS department,
    d.location
FROM employees e
INNER JOIN jobs j ON e.job_id = j.id
INNER JOIN departments d ON e.department_id = d.id;
```

#### 5. SELF JOIN: List all employees with their Manager's name
```sql
SELECT 
    e.first_name || ' ' || e.last_name AS employee,
    COALESCE(m.first_name || ' ' || m.last_name, 'Top Level Executive') AS manager
FROM employees e
LEFT JOIN employees m ON e.manager_id = m.id;
```

#### 6. LEFT JOIN: Find departments that have no employees assigned
```sql
SELECT d.name AS department, COUNT(e.id) AS employee_count
FROM departments d
LEFT JOIN employees e ON d.id = e.department_id
GROUP BY d.name
HAVING COUNT(e.id) = 0;
```

---

### 🔹 Level 3: Aggregations & Grouping

#### 7. Department-wise total and average salary metrics
```sql
SELECT 
    d.name AS department,
    COUNT(e.id) AS total_headcount,
    ROUND(AVG(e.salary), 2) AS avg_salary,
    MIN(e.salary) AS min_salary,
    MAX(e.salary) AS max_salary
FROM departments d
JOIN employees e ON d.id = e.department_id
GROUP BY d.name
ORDER BY avg_salary DESC;
```

#### 8. Count of approved leave days per employee
```sql
SELECT 
    e.first_name || ' ' || e.last_name AS employee,
    SUM(l.days_count) AS total_leave_days_taken
FROM employees e
JOIN leave_requests l ON e.id = l.employee_id
WHERE l.status = 'APPROVED'
GROUP BY e.first_name, e.last_name;
```

---

### 🔹 Level 4: Subqueries & CTEs (Common Table Expressions)

#### 9. Find employees earning above their department average
```sql
WITH DeptAvg AS (
    SELECT department_id, AVG(salary) AS avg_dept_salary
    FROM employees
    GROUP BY department_id
)
SELECT 
    e.first_name || ' ' || e.last_name AS employee,
    e.salary,
    ROUND(da.avg_dept_salary, 2) AS dept_average
FROM employees e
JOIN DeptAvg da ON e.department_id = da.department_id
WHERE e.salary > da.avg_dept_salary;
```

#### 10. Subquery with `EXISTS`: Employees who have pending leave requests
```sql
SELECT e.first_name, e.last_name, e.email
FROM employees e
WHERE EXISTS (
    SELECT 1 
    FROM leave_requests l 
    WHERE l.employee_id = e.id AND l.status = 'PENDING'
);
```

---

### 🔹 Level 5: Window Functions (Analytical SQL)

#### 11. Rank employees by salary within each department (`DENSE_RANK`)
```sql
SELECT 
    d.name AS department,
    e.first_name || ' ' || e.last_name AS employee,
    e.salary,
    DENSE_RANK() OVER (PARTITION BY e.department_id ORDER BY e.salary DESC) AS salary_rank
FROM employees e
JOIN departments d ON e.department_id = d.id;
```

#### 12. Running cumulative work hours per employee
```sql
SELECT 
    e.first_name,
    a.punch_in::date AS work_date,
    a.work_duration_hours,
    SUM(a.work_duration_hours) OVER (
        PARTITION BY a.employee_id 
        ORDER BY a.punch_in
    ) AS cumulative_hours
FROM attendance_records a
JOIN employees e ON a.employee_id = e.id;
```

---

## 5. Running Database Tests via Playwright

To run the automated database assertions:
```bash
# 1. Start the DB
npm run db:up

# 2. Run the database test suite
npm run test:db
```
