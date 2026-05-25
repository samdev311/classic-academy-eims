const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const generateToken = (user) => {
  if (!process.env.JWT_SECRET) {
    const err = new Error('JWT_SECRET is not configured on the server');
    err.statusCode = 500;
    throw err;
  }
  return jwt.sign(
    { userId: user.user_id, username: user.username, role: user.role_name },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
  );
};

const validateSignupInput = ({ username, email, password }) => {
  const trimmedUser = username?.trim();
  const trimmedEmail = email?.trim().toLowerCase();

  if (!trimmedUser || !trimmedEmail || !password) {
    return { error: 'Username, email, and password are required' };
  }
  if (trimmedUser.length < 3) {
    return { error: 'Username must be at least 3 characters' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    return { error: 'Please enter a valid email address' };
  }
  if (password.length < 6) {
    return { error: 'Password must be at least 6 characters' };
  }
  return { username: trimmedUser, email: trimmedEmail };
};

/** Public signup — new users get "staff" role only */
exports.signup = async (req, res, next) => {
  try {
    const validated = validateSignupInput(req.body);
    if (validated.error) {
      return res.status(400).json({ success: false, message: validated.error });
    }

    const { username, email } = validated;
    const { password } = req.body;

    const [existing] = await pool.query(
      'SELECT user_id FROM users WHERE username = ? OR email = ?',
      [username, email]
    );
    if (existing.length) {
      return res.status(409).json({
        success: false,
        message: 'Username or email is already registered. Try logging in instead.',
      });
    }

    const [roles] = await pool.query("SELECT role_id FROM roles WHERE role_name = 'staff' LIMIT 1");
    const staffRoleId = roles[0]?.role_id || 3;

    const hash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      'INSERT INTO users (username, email, password_hash, role_id, is_active) VALUES (?, ?, ?, ?, 1)',
      [username, email, hash, staffRoleId]
    );

    res.status(201).json({
      success: true,
      message: 'Account created successfully. You can now sign in.',
      data: { userId: result.insertId, username, email, role: 'staff' },
    });
  } catch (err) {
    if (err.code === 'ECONNREFUSED' || err.code === 'ER_ACCESS_DENIED_ERROR') {
      return res.status(503).json({
        success: false,
        message: 'Database connection failed. Check MySQL is running and .env settings.',
      });
    }
    next(err);
  }
};

/** Admin-only: create users with any role */
exports.register = async (req, res, next) => {
  try {
    const validated = validateSignupInput(req.body);
    if (validated.error) {
      return res.status(400).json({ success: false, message: validated.error });
    }

    const { username, email } = validated;
    const { password, role_id } = req.body;

    const [existing] = await pool.query(
      'SELECT user_id FROM users WHERE username = ? OR email = ?',
      [username, email]
    );
    if (existing.length) {
      return res.status(409).json({ success: false, message: 'Username or email already exists' });
    }

    const hash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      'INSERT INTO users (username, email, password_hash, role_id) VALUES (?, ?, ?, ?)',
      [username, email, hash, role_id || 3]
    );

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: { userId: result.insertId, username, email },
    });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const username = req.body.username?.trim();
    const password = req.body.password;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please enter both username and password',
      });
    }

    const [rows] = await pool.query(
      `SELECT u.user_id, u.username, u.email, u.password_hash, u.is_active, r.role_name
       FROM users u JOIN roles r ON u.role_id = r.role_id
       WHERE u.username = ? OR u.email = ?`,
      [username, username.toLowerCase()]
    );

    if (!rows.length) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password',
      });
    }

    const user = rows[0];

    if (!user.password_hash || !user.password_hash.startsWith('$2')) {
      return res.status(500).json({
        success: false,
        message: 'Account password is invalid. Run: cd backend && npm run seed',
      });
    }

    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        message: 'Your account is deactivated. Contact the administrator.',
      });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password',
      });
    }

    const token = generateToken(user);
    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          userId: user.user_id,
          username: user.username,
          email: user.email,
          role: user.role_name,
        },
      },
    });
  } catch (err) {
    if (err.code === 'ECONNREFUSED' || err.code === 'ER_ACCESS_DENIED_ERROR' || err.code === 'ER_BAD_DB_ERROR') {
      return res.status(503).json({
        success: false,
        message: 'Database unavailable. Start MySQL and run database/schema.sql',
      });
    }
    if (err.statusCode === 500) {
      return res.status(500).json({ success: false, message: err.message });
    }
    next(err);
  }
};

exports.logout = (req, res) => {
  res.json({ success: true, message: 'Logout successful. Discard the JWT token on client.' });
};

exports.getProfile = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT u.user_id, u.username, u.email, u.is_active, r.role_name
       FROM users u JOIN roles r ON u.role_id = r.role_id WHERE u.user_id = ?`,
      [req.user.userId]
    );
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    const p = rows[0];
    res.json({
      success: true,
      data: {
        userId: p.user_id,
        username: p.username,
        email: p.email,
        role: p.role_name,
        is_active: p.is_active,
      },
    });
  } catch (err) {
    next(err);
  }
};
