const pool = require('../config/db');

const formatTime = (t) => {
  if (!t || t === '') return null;
  return t.length === 5 ? `${t}:00` : t;
};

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
    sql += ' ORDER BY a.attendance_date DESC, e.last_name';
    const [rows] = await pool.query(sql, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT a.*, e.employee_code, CONCAT(e.first_name, ' ', e.last_name) AS employee_name
       FROM attendance a
       JOIN employees e ON a.employee_id = e.employee_id
       WHERE a.attendance_id = ?`,
      [req.params.id]
    );
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Attendance record not found' });
    }
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
};

exports.record = async (req, res, next) => {
  try {
    const employee_id = parseInt(req.body.employee_id, 10);
    const attendance_date = req.body.attendance_date;
    const status = req.body.status || 'present';
    const notes = req.body.notes || null;

    if (!employee_id || !attendance_date) {
      return res.status(400).json({
        success: false,
        message: 'Employee and attendance date are required',
      });
    }

    const [emp] = await pool.query(
      "SELECT employee_id FROM employees WHERE employee_id = ? AND status = 'active'",
      [employee_id]
    );
    if (!emp.length) {
      return res.status(400).json({
        success: false,
        message: 'Employee not found or is not active',
      });
    }

    const isPresent = status === 'present' || status === 'late';
    const check_in = isPresent ? formatTime(req.body.check_in) : null;
    const check_out = isPresent ? formatTime(req.body.check_out) : null;

    const recorded_by = req.user?.userId || null;

    const [result] = await pool.query(
      `INSERT INTO attendance (employee_id, attendance_date, check_in, check_out, status, notes, recorded_by)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         check_in = VALUES(check_in),
         check_out = VALUES(check_out),
         status = VALUES(status),
         notes = VALUES(notes),
         recorded_by = VALUES(recorded_by)`,
      [employee_id, attendance_date, check_in, check_out, status, notes, recorded_by]
    );

    const attendance_id = result.insertId || result.affectedRows;

    const [saved] = await pool.query(
      `SELECT a.*, CONCAT(e.first_name, ' ', e.last_name) AS employee_name
       FROM attendance a
       JOIN employees e ON a.employee_id = e.employee_id
       WHERE a.employee_id = ? AND a.attendance_date = ?`,
      [employee_id, attendance_date]
    );

    res.status(201).json({
      success: true,
      message: result.insertId ? 'Attendance recorded successfully' : 'Attendance updated successfully',
      data: saved[0] || { attendance_id, employee_id, attendance_date },
    });
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const { check_in, check_out, status, notes, attendance_date } = req.body;
    const isPresent = status === 'present' || status === 'late';

    const [result] = await pool.query(
      `UPDATE attendance SET
         attendance_date = COALESCE(?, attendance_date),
         check_in = ?,
         check_out = ?,
         status = COALESCE(?, status),
         notes = COALESCE(?, notes),
         recorded_by = ?
       WHERE attendance_id = ?`,
      [
        attendance_date || null,
        isPresent ? formatTime(check_in) : null,
        isPresent ? formatTime(check_out) : null,
        status || null,
        notes !== undefined ? notes : null,
        req.user?.userId || null,
        req.params.id,
      ]
    );

    if (!result.affectedRows) {
      return res.status(404).json({ success: false, message: 'Attendance record not found' });
    }

    res.json({ success: true, message: 'Attendance updated successfully' });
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
    if (!result.affectedRows) {
      return res.status(404).json({ success: false, message: 'Attendance record not found' });
    }
    res.json({ success: true, message: 'Attendance record deleted' });
  } catch (err) {
    next(err);
  }
};
