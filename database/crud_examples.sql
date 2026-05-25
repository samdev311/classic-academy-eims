-- ============================================================
-- Section B: CRUD Operations Examples
-- Classic Academy EIMS Database
-- ============================================================

USE classic_academy_eims_db;

-- ===================== CREATE =====================

INSERT INTO departments (department_name, description)
VALUES ('ICT', 'Computer science and IT education');

INSERT INTO employees
  (employee_code, first_name, last_name, email, phone, hire_date,
   department_id, position, base_salary)
VALUES
  ('CA-2026-010', 'Alice', 'Ingabire', 'alice.i@classicacademy.rw', '0788111111',
   '2026-01-15', 6, 'ICT Teacher', 480000.00);

INSERT INTO attendance (employee_id, attendance_date, check_in, check_out, status, recorded_by)
VALUES (4, CURDATE(), '08:00:00', '16:30:00', 'present', 1);

INSERT INTO salary_payments
  (employee_id, pay_period_start, pay_period_end, base_salary, allowances,
   deductions, net_salary, payment_date, status, processed_by)
VALUES
  (4, '2026-05-01', '2026-05-31', 480000.00, 15000.00, 48000.00, 447000.00, CURDATE(), 'pending', 1);

-- ===================== READ =====================

SELECT e.employee_id, e.employee_code,
       CONCAT(e.first_name, ' ', e.last_name) AS full_name,
       d.department_name, e.position, e.base_salary, e.status
FROM employees e
JOIN departments d ON e.department_id = d.department_id
WHERE e.status = 'active';

SELECT a.attendance_id, e.employee_code,
       CONCAT(e.first_name, ' ', e.last_name) AS employee_name,
       a.attendance_date, a.check_in, a.check_out, a.status
FROM attendance a
JOIN employees e ON a.employee_id = e.employee_id
WHERE a.attendance_date = CURDATE();

SELECT s.salary_id, e.employee_code,
       CONCAT(e.first_name, ' ', e.last_name) AS employee_name,
       s.pay_period_start, s.pay_period_end, s.net_salary, s.status
FROM salary_payments s
JOIN employees e ON s.employee_id = e.employee_id
ORDER BY s.payment_date DESC;

-- ===================== UPDATE =====================

UPDATE departments
SET description = 'Information and Communication Technology'
WHERE department_name = 'ICT';

UPDATE employees
SET position = 'Senior ICT Teacher', base_salary = 520000.00
WHERE employee_code = 'CA-2026-010';

UPDATE attendance
SET check_out = '17:00:00', status = 'present'
WHERE employee_id = 4 AND attendance_date = CURDATE();

UPDATE salary_payments
SET status = 'paid', payment_date = CURDATE()
WHERE salary_id = LAST_INSERT_ID();

-- ===================== DELETE =====================

-- Soft approach: mark employee inactive instead of hard delete
UPDATE employees SET status = 'inactive' WHERE employee_code = 'CA-2026-010';

DELETE FROM attendance WHERE employee_id = 4 AND attendance_date = CURDATE();

DELETE FROM salary_payments WHERE salary_id = LAST_INSERT_ID() AND status = 'pending';

DELETE FROM departments WHERE department_name = 'ICT'
  AND NOT EXISTS (SELECT 1 FROM employees WHERE department_id = departments.department_id);
