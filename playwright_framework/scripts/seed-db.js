/**
 * Cross-Platform Database Seeding Utility.
 * Reads docker/db-init/init.sql and executes it against the active PostgreSQL database instance.
 */

import fs from 'fs';
import path from 'path';
import pg from 'pg';
const { Client } = pg;

async function seedDatabase() {
  const sqlPath = path.resolve('docker/db-init/init.sql');
  if (!fs.existsSync(sqlPath)) {
    console.error(`❌ init.sql not found at ${sqlPath}`);
    process.exit(1);
  }

  const sqlContent = fs.readFileSync(sqlPath, 'utf8');

  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 5432,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password123',
    database: process.env.DB_NAME || 'orangehrm_practice',
  });

  try {
    console.log(`📡 Connecting to PostgreSQL at ${client.host}:${client.port}/${client.database}...`);
    await client.connect();
    console.log('⚡ Executing init.sql schema creation and data seeding...');
    await client.query(sqlContent);
    console.log('✅ Database schema and seed data successfully initialized!');
  } catch (error) {
    console.error('❌ Database seeding failed:', error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

seedDatabase();
