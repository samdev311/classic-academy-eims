const path = require('path');
const pool = require('../config/db');

exports.getAll = async (req, res, next) => {
  try {
    const { department_id, status } = req.query;
    let sql = `
      SELECT e.*, d.department_name
      FROM employees e
      JOIN departments d ON e.department_id = d.department_id
      WHERE 1=1`;
    const params = [];
    if (department_id) { sql += ' AND e.department_id = ?'; params.push(department_id); }
    if (status) { sql += ' AND e.status = ?'; params.push(status); }
    sql += ' ORDER BY e.last_name, e.first_name';
    const [rows] = await pool.query(sql, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT e.*, d.department_name FROM employees e
       JOIN departments d ON e.department_id = d.department_id
       WHERE e.employee_id = ?`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ success: false, message: 'Employee not found' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const {
      employee_code, first_name, last_name, email, phone, gender,
      date_of_birth, hire_date, department_id, position, base_salary, status,
    } = req.body;

    if (!employee_code || !first_name || !last_name || !email || !hire_date || !department_id || !position) {
      return res.status(400).json({ success: false, message: 'Required fields missing' });
    }

    const photo_url = req.file ? `/uploads/${req.file.filename}` : null;

    const [result] = await pool.query(
      `INSERT INTO employees
        (employee_code, first_name, last_name, email, phone, gender, date_of_birth,
         hire_date, department_id, position, base_salary, photo_url, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        employee_code, first_name, last_name, email, phone || null, gender || 'Male',
        date_of_birth || null, hire_date, department_id, position,
        base_salary || 0, photo_url, status || 'active',
      ]
    );

    res.status(201).json({
      success: true,
      message: 'Employee registered',
      data: { employee_id: result.insertId },
    });
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const fields = req.body;
    if (req.file) fields.photo_url = `/uploads/${req.file.filename}`;

    const allowed = [
      'employee_code', 'first_name', 'last_name', 'email', 'phone', 'gender',
      'date_of_birth', 'hire_date', 'department_id', 'position', 'base_salary', 'photo_url', 'status',
    ];
    const updates = [];
    const values = [];
    for (const key of allowed) {
      if (fields[key] !== undefined) {
        updates.push(`${key} = ?`);
        values.push(fields[key]);
      }
    }
    if (!updates.length) {
      return res.status(400).json({ success: false, message: 'No fields to update' });
    }
    values.push(req.params.id);
    const [result] = await pool.query(
      `UPDATE employees SET ${updates.join(', ')} WHERE employee_id = ?`,
      values
    );
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Employee not found' });
    res.json({ success: true, message: 'Employee updated' });
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const [result] = await pool.query('DELETE FROM employees WHERE employee_id = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Employee not found' });
    res.json({ success: true, message: 'Employee deleted' });
  } catch (err) {
    next(err);
  }
};
