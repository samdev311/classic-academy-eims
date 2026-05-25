-- ============================================================
-- Classic Academy EIMS - Seed Data
-- Default password for all users: Admin@123
-- (bcrypt hash generated for backend compatibility)
-- ============================================================

USE classic_academy_eims_db;

INSERT INTO roles (role_name, description) VALUES
  ('admin', 'Full system access'),
  ('hr_manager', 'HR and payroll management'),
  ('staff', 'Limited read access')
ON DUPLICATE KEY UPDATE description = VALUES(description);

-- Users: run `npm run seed` in backend/ to create admin (Admin@123)

INSERT INTO departments (department_name, description) VALUES
  ('Administration', 'School administration and management'),
  ('Sciences', 'Mathematics, Physics, Chemistry, Biology'),
  ('Languages', 'English, French, Kinyarwanda'),
  ('Social Studies', 'History, Geography, Economics'),
  ('Sports & Arts', 'Physical education and creative arts')
ON DUPLICATE KEY UPDATE description = VALUES(description);

INSERT INTO employees
  (employee_code, first_name, last_name, email, phone, gender,
   date_of_birth, hire_date, department_id, position, base_salary, status)
VALUES
  ('CA-2024-001', 'Jean', 'Mukamana', 'jean.mukamana@classicacademy.rw', '0788000001', 'Male',
   '1985-03-15', '2020-01-10', 1, 'Principal', 850000.00, 'active'),
  ('CA-2024-002', 'Marie', 'Uwase', 'marie.uwase@classicacademy.rw', '0788000002', 'Female',
   '1990-07-22', '2021-09-01', 2, 'Mathematics Teacher', 450000.00, 'active'),
  ('CA-2024-003', 'Patrick', 'Niyonzima', 'patrick.n@classicacademy.rw', '0788000003', 'Male',
   '1988-11-05', '2019-02-14', 3, 'English Teacher', 420000.00, 'active')
ON DUPLICATE KEY UPDATE position = VALUES(position);

INSERT INTO attendance (employee_id, attendance_date, check_in, check_out, status, recorded_by)
VALUES
  (1, CURDATE(), '07:30:00', '16:00:00', 'present', 1),
  (2, CURDATE(), '07:45:00', '15:30:00', 'present', 1),
  (3, CURDATE(), NULL, NULL, 'absent', 1)
ON DUPLICATE KEY UPDATE status = VALUES(status);

INSERT INTO salary_payments
  (employee_id, pay_period_start, pay_period_end, base_salary, allowances,
   deductions, net_salary, payment_date, status, processed_by)
VALUES
  (1, '2026-04-01', '2026-04-30', 850000.00, 50000.00, 85000.00, 815000.00, '2026-05-05', 'paid', 1),
  (2, '2026-04-01', '2026-04-30', 450000.00, 20000.00, 45000.00, 425000.00, '2026-05-05', 'paid', 1)
ON DUPLICATE KEY UPDATE status = VALUES(status);
