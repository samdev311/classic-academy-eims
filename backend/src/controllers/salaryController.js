const pool = require('../config/db');

const calcNet = (base, allowances, deductions) =>
  Number(base) + Number(allowances || 0) - Number(deductions || 0);

exports.getAll = async (req, res, next) => {
  try {
    const { employee_id, status } = req.query;
    let sql = `
      SELECT s.*, e.employee_code, CONCAT(e.first_name, ' ', e.last_name) AS employee_name
      FROM salary_payments s
      JOIN employees e ON s.employee_id = e.employee_id
      WHERE 1=1`;
    const params = [];
    if (employee_id) { sql += ' AND s.employee_id = ?'; params.push(employee_id); }
    if (status) { sql += ' AND s.status = ?'; params.push(status); }
    sql += ' ORDER BY s.payment_date DESC';
    const [rows] = await pool.query(sql, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
};

exports.getPayslip = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT s.*, e.employee_code, e.first_name, e.last_name, e.email, e.position,
              d.department_name
       FROM salary_payments s
       JOIN employees e ON s.employee_id = e.employee_id
       JOIN departments d ON e.department_id = d.department_id
       WHERE s.salary_id = ?`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ success: false, message: 'Payslip not found' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
};

exports.recordPayment = async (req, res, next) => {
  try {
    const {
      employee_id, pay_period_start, pay_period_end,
      base_salary, allowances, deductions, payment_date, status, notes,
    } = req.body;

    if (!employee_id || !pay_period_start || !pay_period_end || !base_salary || !payment_date) {
      return res.status(400).json({ success: false, message: 'Required salary fields missing' });
    }

    const net_salary = calcNet(base_salary, allowances, deductions);

    const [result] = await pool.query(
      `INSERT INTO salary_payments
        (employee_id, pay_period_start, pay_period_end, base_salary, allowances,
         deductions, net_salary, payment_date, status, notes, processed_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        employee_id, pay_period_start, pay_period_end, base_salary,
        allowances || 0, deductions || 0, net_salary, payment_date,
        status || 'pending', notes || null, req.user.userId,
      ]
    );

    res.status(201).json({
      success: true,
      message: 'Salary payment recorded',
      data: { salary_id: result.insertId, net_salary },
    });
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const { status, payment_date, notes, allowances, deductions, base_salary } = req.body;
    const [existing] = await pool.query('SELECT * FROM salary_payments WHERE salary_id = ?', [req.params.id]);
    if (!existing.length) return res.status(404).json({ success: false, message: 'Salary record not found' });

    const row = existing[0];
    const net = calcNet(
      base_salary ?? row.base_salary,
      allowances ?? row.allowances,
      deductions ?? row.deductions
    );

    await pool.query(
      `UPDATE salary_payments SET
         status = COALESCE(?, status), payment_date = COALESCE(?, payment_date),
         notes = COALESCE(?, notes), allowances = COALESCE(?, allowances),
         deductions = COALESCE(?, deductions), base_salary = COALESCE(?, base_salary),
         net_salary = ?
       WHERE salary_id = ?`,
      [status, payment_date, notes, allowances, deductions, base_salary, net, req.params.id]
    );

    res.json({ success: true, message: 'Salary payment updated' });
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const [result] = await pool.query('DELETE FROM salary_payments WHERE salary_id = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Salary record not found' });
    res.json({ success: true, message: 'Salary record deleted' });
  } catch (err) {
    next(err);
  }
};
