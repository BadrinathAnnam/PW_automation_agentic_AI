import pg from 'pg';
const { Pool } = pg;
import type { PoolClient, QueryResultRow } from 'pg';

export interface DbConfig {
  host?: string;
  port?: number;
  user?: string;
  password?: string;
  database?: string;
  maxConnections?: number;
  idleTimeoutMillis?: number;
  connectionTimeoutMillis?: number;
}

/**
 * Enterprise Database Client for Playwright Test Framework.
 * Manages connection pooling, query execution, data assertions, and teardown operations.
 */
export class DbClient {
  private static pool: pg.Pool | null = null;

  /**
   * Returns or initializes the shared PostgreSQL connection pool.
   */
  public static getPool(config?: DbConfig): pg.Pool {
    if (!this.pool) {
      this.pool = new Pool({
        host: config?.host || process.env.DB_HOST || 'localhost',
        port: config?.port || Number(process.env.DB_PORT) || 5432,
        user: config?.user || process.env.DB_USER || 'postgres',
        password: config?.password || process.env.DB_PASSWORD || 'password123',
        database: config?.database || process.env.DB_NAME || 'orangehrm_practice',
        max: config?.maxConnections || 10,
        idleTimeoutMillis: config?.idleTimeoutMillis || 30000,
        connectionTimeoutMillis: config?.connectionTimeoutMillis || 5000,
      });

      this.pool.on('error', (err) => {
        console.error('[DbClient] Unexpected error on idle client:', err.message);
      });
    }
    return this.pool;
  }

  /**
   * Executes a parameterized SQL query and returns all matching rows typed.
   * 
   * @example
   * const employees = await DbClient.query<{ first_name: string, salary: number }>(
   *   'SELECT first_name, salary FROM employees WHERE department_id = $1',
   *   [1]
   * );
   */
  public static async query<T extends QueryResultRow = any>(
    sql: string,
    params?: any[]
  ): Promise<T[]> {
    const pool = this.getPool();
    const result = await pool.query<T>(sql, params);
    return result.rows;
  }

  /**
   * Executes a query and returns the first row, or null if no records found.
   */
  public static async queryOne<T extends QueryResultRow = any>(
    sql: string,
    params?: any[]
  ): Promise<T | null> {
    const rows = await this.query<T>(sql, params);
    return rows.length > 0 ? rows[0] : null;
  }

  /**
   * Executes an INSERT, UPDATE, or DELETE statement and returns the affected row count.
   */
  public static async execute(sql: string, params?: any[]): Promise<number> {
    const pool = this.getPool();
    const result = await pool.query(sql, params);
    return result.rowCount ?? 0;
  }

  /**
   * Executes a series of database operations within an atomic transaction.
   */
  public static async transaction<T>(
    callback: (client: PoolClient) => Promise<T>
  ): Promise<T> {
    const pool = this.getPool();
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const result = await callback(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Executes database operations inside an isolated transaction that is ALWAYS rolled back.
   * Guarantees 0% test data pollution in the database.
   */
  public static async isolatedTest(
    callback: (client: PoolClient) => Promise<void>
  ): Promise<void> {
    const pool = this.getPool();
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await callback(client);
    } finally {
      await client.query('ROLLBACK');
      client.release();
    }
  }

  /**
   * Verifies database connectivity (useful for test preconditions or CI health checks).
   */
  public static async isHealthy(): Promise<boolean> {
    try {
      const result = await this.queryOne<{ health: number }>('SELECT 1 as health');
      return result?.health === 1;
    } catch {
      return false;
    }
  }

  /**
   * Gracefully shuts down the connection pool (invoked in global teardown).
   */
  public static async close(): Promise<void> {
    if (this.pool) {
      await this.pool.end();
      this.pool = null;
    }
  }
}
