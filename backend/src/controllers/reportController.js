const pool = require('../config/db');

exports.employeeReport = async (req, res, next) => {
  try {
    const [byDepartment] = await pool.query(
      `SELECT d.department_name, COUNT(e.employee_id) AS total,
              SUM(CASE WHEN e.status = 'active' THEN 1 ELSE 0 END) AS active_count,
              AVG(e.base_salary) AS avg_salary
       FROM departments d
       LEFT JOIN employees e ON d.department_id = e.department_id
       GROUP BY d.department_id
       ORDER BY d.department_name`
    );

    const [employees] = await pool.query(
      `SELECT e.employee_code, CONCAT(e.first_name, ' ', e.last_name) AS full_name,
              d.department_name, e.position, e.base_salary, e.status, e.hire_date
       FROM employees e
       JOIN departments d ON e.department_id = d.department_id
       ORDER BY d.department_name, e.last_name`
    );

    res.json({
      success: true,
      data: { generated_at: new Date().toISOString(), byDepartment, employees },
    });
  } catch (err) {
    next(err);
  }
};

exports.attendanceReport = async (req, res, next) => {
  try {
    const from = req.query.date_from || new Date().toISOString().slice(0, 10);
    const to = req.query.date_to || from;

    const [daily] = await pool.query(
      `SELECT attendance_date,
              COUNT(*) AS total_records,
              SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) AS present,
              SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) AS absent
       FROM attendance
       WHERE attendance_date BETWEEN ? AND ?
       GROUP BY attendance_date
       ORDER BY attendance_date`,
      [from, to]
    );

    const [byEmployee] = await pool.query(
      `SELECT e.employee_code, CONCAT(e.first_name, ' ', e.last_name) AS employee_name,
              SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) AS present,
              SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) AS absent
       FROM employees e
       LEFT JOIN attendance a ON e.employee_id = a.employee_id
         AND a.attendance_date BETWEEN ? AND ?
       GROUP BY e.employee_id`,
      [from, to]
    );

    res.json({
      success: true,
      data: { period: { from, to }, daily, byEmployee },
    });
  } catch (err) {
    next(err);
  }
};

exports.salaryReport = async (req, res, next) => {
  try {
    const from = req.query.date_from;
    const to = req.query.date_to;
    let sql = `
      SELECT s.salary_id, e.employee_code, CONCAT(e.first_name, ' ', e.last_name) AS employee_name,
             s.pay_period_start, s.pay_period_end, s.net_salary, s.status, s.payment_date
      FROM salary_payments s
      JOIN employees e ON s.employee_id = e.employee_id
      WHERE 1=1`;
    const params = [];
    if (from) { sql += ' AND s.payment_date >= ?'; params.push(from); }
    if (to) { sql += ' AND s.payment_date <= ?'; params.push(to); }
    sql += ' ORDER BY s.payment_date DESC';

    const [payments] = await pool.query(sql, params);
    const [totals] = await pool.query(
      `SELECT COUNT(*) AS total_payments,
              SUM(net_salary) AS total_disbursed,
              SUM(CASE WHEN status = 'paid' THEN net_salary ELSE 0 END) AS total_paid
       FROM salary_payments
       ${from ? 'WHERE payment_date >= ?' : ''}`,
      from ? [from] : []
    );

    res.json({
      success: true,
      data: { payments, totals: totals[0] },
    });
  } catch (err) {
    next(err);
  }
};
