/**
 * Run after schema.sql: npm run seed
 * Creates default admin with password: Admin@123
 */
require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const bcrypt = require('bcryptjs');
const pool = require('../config/db');

async function seed() {
  const hash = await bcrypt.hash('Admin@123', 10);

  await pool.query(`
    INSERT INTO roles (role_name, description) VALUES
      ('admin', 'Full system access'),
      ('hr_manager', 'HR management'),
      ('staff', 'Limited access')
    ON DUPLICATE KEY UPDATE description = VALUES(description)
  `);

  const [roles] = await pool.query('SELECT role_id, role_name FROM roles');
  const adminRole = roles.find((r) => r.role_name === 'admin')?.role_id || 1;

  await pool.query(
    `INSERT INTO users (username, email, password_hash, role_id)
     VALUES ('admin', 'admin@classicacademy.rw', ?, ?)
     ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)`,
    [hash, adminRole]
  );

  console.log('Seed complete. Login: admin / Admin@123');
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
