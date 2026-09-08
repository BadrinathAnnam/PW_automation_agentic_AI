import { test, expect } from '@fixtures/page.fixture.js';

test.describe('Database Integration & Data Verification Suite', () => {

  test('TC-DB-001: Should successfully query departments and verify seed integrity @smoke @db', async ({ db }) => {
    // Execute query to retrieve departments
    const departments = await db.query<{ id: number; name: string; location: string }>(
      'SELECT id, name, location FROM departments ORDER BY id ASC'
    );

    expect(departments.length).toBeGreaterThanOrEqual(5);
    expect(departments[0].name).toBe('Engineering & QA');
    expect(departments[1].name).toBe('Human Resources');
  });

  test('TC-DB-002: Should perform relational JOIN across employees, departments, and jobs @regression @db', async ({ db }) => {
    const query = `
      SELECT 
        e.employee_code,
        e.first_name || ' ' || e.last_name AS full_name,
        j.title AS job_title,
        d.name AS department_name,
        e.salary
      FROM employees e
      INNER JOIN jobs j ON e.job_id = j.id
      INNER JOIN departments d ON e.department_id = d.id
      WHERE e.status = $1
      ORDER BY e.salary DESC
    `;

    const activeStaff = await db.query<{
      employee_code: string;
      full_name: string;
      job_title: string;
      department_name: string;
      salary: string;
    }>(query, ['ACTIVE']);

    expect(activeStaff.length).toBeGreaterThan(0);
    // Highest earner in seed data is VP of Technology
    expect(activeStaff[0].job_title).toBe('VP of Technology');
  });

  test('TC-DB-003: Should calculate department salary metrics with GROUP BY and HAVING @regression @db', async ({ db }) => {
    const query = `
      SELECT 
        d.name AS department,
        COUNT(e.id) AS total_employees,
        ROUND(AVG(e.salary), 2) AS average_salary
      FROM departments d
      JOIN employees e ON d.id = e.department_id
      GROUP BY d.name
      HAVING COUNT(e.id) >= 1
      ORDER BY average_salary DESC
    `;

    const metrics = await db.query<{
      department: string;
      total_employees: string;
      average_salary: string;
    }>(query);

    expect(metrics.length).toBeGreaterThan(0);
    metrics.forEach((metric) => {
      expect(Number(metric.total_employees)).toBeGreaterThanOrEqual(1);
      expect(Number(metric.average_salary)).toBeGreaterThan(0);
    });
  });

  test('TC-DB-004: Should safely perform atomic database operations in transactions @regression @db', async ({ db }) => {
    // Insert and rollback/verify in a single transaction
    const tempEmpCode = `TEST_${Date.now().toString().slice(-4)}`;

    await db.transaction(async (client) => {
      // 1. Insert temporary employee
      const insertResult = await client.query(
        `INSERT INTO employees (employee_code, first_name, last_name, email, hire_date, job_id, department_id, salary, status)
         VALUES ($1, $2, $3, $4, CURRENT_DATE, 1, 1, 95000.00, 'ACTIVE') RETURNING id`,
        [tempEmpCode, 'Temp', 'Tester', `${tempEmpCode}@test.internal`]
      );
      const newEmpId = insertResult.rows[0].id;

      // 2. Insert corresponding attendance punch
      await client.query(
        `INSERT INTO attendance_records (employee_id, punch_in, note)
         VALUES ($1, CURRENT_TIMESTAMP, 'Automated Test Punch')`,
        [newEmpId]
      );
    });

    // Verify row was committed successfully
    const created = await db.queryOne<{ employee_code: string }>(
      'SELECT employee_code FROM employees WHERE employee_code = $1',
      [tempEmpCode]
    );
    expect(created).not.toBeNull();
    expect(created?.employee_code).toBe(tempEmpCode);

    // Teardown: Clean up test entity
    await db.execute('DELETE FROM employees WHERE employee_code = $1', [tempEmpCode]);
  });
});
