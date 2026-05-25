const bcrypt = require('bcryptjs');
const pool = require('../config/db');

/**
 * Ensures default admin exists with a valid bcrypt password on every server start.
 * Login: admin / Admin@123
 */
async function ensureAdmin() {
  await pool.query(`
    INSERT INTO roles (role_name, description) VALUES
      ('admin', 'Full system access'),
      ('hr_manager', 'HR management'),
      ('staff', 'Limited access')
    ON DUPLICATE KEY UPDATE description = VALUES(description)
  `);

  const [roles] = await pool.query('SELECT role_id, role_name FROM roles');
  const adminRoleId = roles.find((r) => r.role_name === 'admin')?.role_id;
  if (!adminRoleId) throw new Error('Admin role not found');

  const hash = await bcrypt.hash('Admin@123', 10);

  await pool.query(
    `INSERT INTO users (username, email, password_hash, role_id, is_active)
     VALUES ('admin', 'admin@classicacademy.rw', ?, ?, 1)
     ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), is_active = 1`,
    [hash, adminRoleId]
  );

  console.log('Admin account ready → username: admin | password: Admin@123');
}

module.exports = ensureAdmin;
