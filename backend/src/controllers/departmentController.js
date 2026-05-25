const pool = require('../config/db');

exports.getAll = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT d.*, COUNT(e.employee_id) AS employee_count
       FROM departments d
       LEFT JOIN employees e ON d.department_id = e.department_id AND e.status = 'active'
       GROUP BY d.department_id
       ORDER BY d.department_name`
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM departments WHERE department_id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Department not found' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { department_name, description } = req.body;
    if (!department_name) {
      return res.status(400).json({ success: false, message: 'department_name is required' });
    }
    const [result] = await pool.query(
      'INSERT INTO departments (department_name, description) VALUES (?, ?)',
      [department_name, description || null]
    );
    res.status(201).json({
      success: true,
      message: 'Department created',
      data: { department_id: result.insertId, department_name, description },
    });
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const { department_name, description } = req.body;
    const [result] = await pool.query(
      'UPDATE departments SET department_name = COALESCE(?, department_name), description = COALESCE(?, description) WHERE department_id = ?',
      [department_name, description, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Department not found' });
    res.json({ success: true, message: 'Department updated' });
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const [result] = await pool.query('DELETE FROM departments WHERE department_id = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Department not found' });
    res.json({ success: true, message: 'Department deleted' });
  } catch (err) {
    next(err);
  }
};
