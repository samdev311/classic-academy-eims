const pool = require('../config/db');

exports.getAll = async (req, res, next) => {
  try {
    const { employee_id, date_from, date_to, status } = req.query;
    let sql = `
      SELECT a.*, e.employee_code, CONCAT(e.first_name, ' ', e.last_name) AS employee_name
      FROM attendance a
      JOIN employees e ON a.employee_id = e.employee_id
      WHERE 1=1`;
    const params = [];
    if (employee_id) { sql += ' AND a.employee_id = ?'; params.push(employee_id); }
    if (date_from) { sql += ' AND a.attendance_date >= ?'; params.push(date_from); }
    if (date_to) { sql += ' AND a.attendance_date <= ?'; params.push(date_to); }
    if (status) { sql += ' AND a.status = ?'; params.push(status); }
    sql += ' ORDER BY a.attendance_date DESC';
    const [rows] = await pool.query(sql, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
};

exports.record = async (req, res, next) => {
  try {
    const { employee_id, attendance_date, check_in, check_out, status, notes } = req.body;
    if (!employee_id || !attendance_date) {
      return res.status(400).json({ success: false, message: 'employee_id and attendance_date are required' });
    }

    const [result] = await pool.query(
      `INSERT INTO attendance (employee_id, attendance_date, check_in, check_out, status, notes, recorded_by)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         check_in = VALUES(check_in), check_out = VALUES(check_out),
         status = VALUES(status), notes = VALUES(notes), recorded_by = VALUES(recorded_by)`,
      [employee_id, attendance_date, check_in || null, check_out || null, status || 'present', notes || null, req.user.userId]
    );

    res.status(201).json({
      success: true,
      message: 'Attendance recorded',
      data: { attendance_id: result.insertId },
    });
  } catch (err) {
    next(err);
  }
};

exports.generateReport = async (req, res, next) => {
  try {
    const { date_from, date_to } = req.query;
    const from = date_from || new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10);
    const to = date_to || new Date().toISOString().slice(0, 10);

    const [summary] = await pool.query(
      `SELECT e.employee_id, e.employee_code,
              CONCAT(e.first_name, ' ', e.last_name) AS employee_name,
              COUNT(a.attendance_id) AS total_days,
              SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) AS present_days,
              SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) AS absent_days,
              SUM(CASE WHEN a.status = 'late' THEN 1 ELSE 0 END) AS late_days,
              SUM(CASE WHEN a.status = 'leave' THEN 1 ELSE 0 END) AS leave_days
       FROM employees e
       LEFT JOIN attendance a ON e.employee_id = a.employee_id
         AND a.attendance_date BETWEEN ? AND ?
       WHERE e.status = 'active'
       GROUP BY e.employee_id
       ORDER BY e.last_name`,
      [from, to]
    );

    res.json({
      success: true,
      data: { period: { from, to }, summary },
    });
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const [result] = await pool.query('DELETE FROM attendance WHERE attendance_id = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Attendance record not found' });
    res.json({ success: true, message: 'Attendance record deleted' });
  } catch (err) {
    next(err);
  }
};
