const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'student_management',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
});

const initDB = async () => {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS students (
        id SERIAL PRIMARY KEY,
        admission_number VARCHAR(20) UNIQUE NOT NULL,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(150) UNIQUE NOT NULL,
        mobile VARCHAR(15) NOT NULL,
        gender VARCHAR(10) NOT NULL,
        date_of_birth DATE NOT NULL,
        course VARCHAR(100) NOT NULL,
        year INTEGER NOT NULL CHECK (year BETWEEN 1 AND 6),
        address TEXT NOT NULL,
        photo_url VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await client.query(`
      CREATE SEQUENCE IF NOT EXISTS admission_seq START 1001;
    `);

    await client.query(`
      CREATE OR REPLACE FUNCTION generate_admission_number()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.admission_number := 'ADM-' || TO_CHAR(CURRENT_DATE, 'YYYY') || '-' || LPAD(nextval('admission_seq')::TEXT, 4, '0');
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;
    `);

    await client.query(`
      DROP TRIGGER IF EXISTS set_admission_number ON students;
      CREATE TRIGGER set_admission_number
      BEFORE INSERT ON students
      FOR EACH ROW
      WHEN (NEW.admission_number IS NULL OR NEW.admission_number = '')
      EXECUTE FUNCTION generate_admission_number();
    `);

    console.log("DB PASSWORD:", process.env.DB_PASSWORD);

    console.log('✅ Database initialized successfully');
  } catch (err) {
    console.error('❌ Database initialization error:', err.message);
  } finally {
    client.release();
  }
};

module.exports = { pool, initDB };
