import { test, expect } from '@fixtures/page.fixture.js';

test.describe('Database Isolation & Zero-Pollution Suite', () => {

  test('TC-DB-ISO-001: Should isolate test inserts and guarantee automatic rollback @db @regression', async ({ db }) => {
    const isolatedEmpCode = `ISO_${Date.now().toString().slice(-4)}`;

    // Execute operations in isolated mode (auto-rollback)
    await db.isolatedTest(async (client) => {
      await client.query(
        `INSERT INTO employees (employee_code, first_name, last_name, email, hire_date, job_id, department_id, salary, status)
         VALUES ($1, 'IsoFirst', 'IsoLast', $2, CURRENT_DATE, 1, 1, 99000.00, 'ACTIVE')`,
        [isolatedEmpCode, `${isolatedEmpCode}@isolated.internal`]
      );

      // Verify row exists INSIDE transaction
      const innerCheck = await client.query(
        'SELECT employee_code FROM employees WHERE employee_code = $1',
        [isolatedEmpCode]
      );
      expect(innerCheck.rows.length).toBe(1);
    });

    // Verify row was completely rolled back OUTSIDE transaction
    const outerCheck = await db.queryOne<{ employee_code: string }>(
      'SELECT employee_code FROM employees WHERE employee_code = $1',
      [isolatedEmpCode]
    );
    expect(outerCheck).toBeNull();
  });
});
