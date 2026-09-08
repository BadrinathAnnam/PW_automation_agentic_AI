-- ==============================================================================
-- OrangeHRMS Practice Database Initialization Script
-- Auto-executed by PostgreSQL Docker container on first startup
-- ==============================================================================

-- Drop existing tables if re-initializing
DROP TABLE IF EXISTS attendance_records CASCADE;
DROP TABLE IF EXISTS leave_requests CASCADE;
DROP TABLE IF EXISTS employees CASCADE;
DROP TABLE IF EXISTS jobs CASCADE;
DROP TABLE IF EXISTS departments CASCADE;

-- 1. Departments Table
CREATE TABLE departments (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    location VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Job Titles Table
CREATE TABLE jobs (
    id SERIAL PRIMARY KEY,
    title VARCHAR(100) NOT NULL UNIQUE,
    min_salary NUMERIC(12, 2) NOT NULL,
    max_salary NUMERIC(12, 2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Employees Table
CREATE TABLE employees (
    id SERIAL PRIMARY KEY,
    employee_code VARCHAR(20) UNIQUE NOT NULL,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone_number VARCHAR(20),
    hire_date DATE NOT NULL,
    job_id INT NOT NULL REFERENCES jobs(id) ON DELETE RESTRICT,
    department_id INT NOT NULL REFERENCES departments(id) ON DELETE RESTRICT,
    manager_id INT REFERENCES employees(id) ON DELETE SET NULL,
    salary NUMERIC(12, 2) NOT NULL,
    status VARCHAR(20) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'PROBATION', 'TERMINATED', 'ON_LEAVE')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Leave Requests Table
CREATE TABLE leave_requests (
    id SERIAL PRIMARY KEY,
    employee_id INT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    leave_type VARCHAR(50) NOT NULL CHECK (leave_type IN ('ANNUAL', 'MEDICAL', 'CASUAL', 'UNPAID', 'MATERNITY', 'PATERNITY')),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    days_count INT NOT NULL CHECK (days_count > 0),
    status VARCHAR(20) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED')),
    reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Attendance Records Table
CREATE TABLE attendance_records (
    id SERIAL PRIMARY KEY,
    employee_id INT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    punch_in TIMESTAMP WITH TIME ZONE NOT NULL,
    punch_out TIMESTAMP WITH TIME ZONE,
    work_duration_hours NUMERIC(5, 2),
    note VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ==============================================================================
-- Seed Data for SQL Practice and Framework Assertions
-- ==============================================================================

-- Insert Departments
INSERT INTO departments (id, name, location) VALUES
(1, 'Engineering & QA', 'San Francisco, USA'),
(2, 'Human Resources', 'London, UK'),
(3, 'Finance & Accounting', 'Singapore'),
(4, 'Sales & Marketing', 'New York, USA'),
(5, 'Product Management', 'Berlin, Germany');

ALTER SEQUENCE departments_id_seq RESTART WITH 6;

-- Insert Jobs
INSERT INTO jobs (id, title, min_salary, max_salary) VALUES
(1, 'QA Automation Lead', 90000.00, 140000.00),
(2, 'Senior SDET', 85000.00, 130000.00),
(3, 'HR Business Partner', 60000.00, 95000.00),
(4, 'Financial Analyst', 65000.00, 105000.00),
(5, 'Software Engineer', 80000.00, 125000.00),
(6, 'VP of Technology', 150000.00, 220000.00);

ALTER SEQUENCE jobs_id_seq RESTART WITH 7;

-- Insert Employees (Hierarchical Data for SQL Self-Joins)
INSERT INTO employees (id, employee_code, first_name, last_name, email, phone_number, hire_date, job_id, department_id, manager_id, salary, status) VALUES
(1, 'EMP001', 'Alexander', 'Wright', 'alex.wright@orangehrm.internal', '+1-555-0101', '2021-01-15', 6, 1, NULL, 185000.00, 'ACTIVE'),
(2, 'EMP002', 'Sarah', 'Connor', 'sarah.c@orangehrm.internal', '+1-555-0102', '2021-03-01', 1, 1, 1, 125000.00, 'ACTIVE'),
(3, 'EMP003', 'John', 'Doe', 'john.doe@orangehrm.internal', '+1-555-0103', '2022-06-10', 2, 1, 2, 105000.00, 'ACTIVE'),
(4, 'EMP004', 'Emily', 'Clark', 'emily.c@orangehrm.internal', '+44-20-7946-0911', '2022-08-20', 3, 2, 1, 85000.00, 'ACTIVE'),
(5, 'EMP005', 'Michael', 'Tan', 'michael.tan@orangehrm.internal', '+65-6789-0123', '2023-01-10', 4, 3, 1, 95000.00, 'ACTIVE'),
(6, 'EMP006', 'Jessica', 'Alba', 'jessica.a@orangehrm.internal', '+1-555-0106', '2023-04-12', 5, 1, 1, 115000.00, 'ACTIVE'),
(7, 'EMP007', 'David', 'Miller', 'david.m@orangehrm.internal', '+49-30-123456', '2023-09-01', 5, 5, 1, 110000.00, 'PROBATION'),
(8, 'EMP008', 'Rachel', 'Green', 'rachel.g@orangehrm.internal', '+1-555-0108', '2024-02-15', 3, 2, 4, 68000.00, 'ACTIVE');

ALTER SEQUENCE employees_id_seq RESTART WITH 9;

-- Insert Leave Requests
INSERT INTO leave_requests (employee_id, leave_type, start_date, end_date, days_count, status, reason) VALUES
(3, 'ANNUAL', '2026-07-01', '2026-07-05', 5, 'APPROVED', 'Summer vacation'),
(4, 'MEDICAL', '2026-08-10', '2026-08-12', 3, 'APPROVED', 'Dental surgery'),
(2, 'CASUAL', '2026-09-15', '2026-09-16', 2, 'PENDING', 'Personal errands'),
(6, 'ANNUAL', '2026-10-01', '2026-10-10', 10, 'PENDING', 'Family trip'),
(7, 'UNPAID', '2026-06-01', '2026-06-03', 3, 'REJECTED', 'Probation policy limitation');

-- Insert Attendance Records
INSERT INTO attendance_records (employee_id, punch_in, punch_out, work_duration_hours, note) VALUES
(1, '2026-09-07 08:30:00+00', '2026-09-07 17:30:00+00', 9.00, 'Regular on-time shift'),
(2, '2026-09-07 09:00:00+00', '2026-09-07 18:00:00+00', 9.00, 'Daily sprint planning'),
(3, '2026-09-07 09:15:00+00', '2026-09-07 17:45:00+00', 8.50, 'Automation execution review'),
(4, '2026-09-07 08:45:00+00', '2026-09-07 16:45:00+00', 8.00, 'HR onboarding session'),
(5, '2026-09-07 09:30:00+00', '2026-09-07 18:30:00+00', 9.00, 'Financial month-end closing');
