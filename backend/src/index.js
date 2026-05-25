const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { errorHandler, notFound } = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const departmentRoutes = require('./routes/departmentRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const salaryRoutes = require('./routes/salaryRoutes');
const reportRoutes = require('./routes/reportRoutes');

const ensureAdmin = require('./utils/ensureAdmin');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.get('/api/health', (_, res) => {
  res.json({
    success: true,
    message: 'Classic Academy EIMS API is running',
    school: 'Classic Academy School — Ntarabana, Rulindo',
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/salaries', salaryRoutes);
app.use('/api/reports', reportRoutes);

app.use(notFound);
app.use(errorHandler);

async function start() {
  try {
    await ensureAdmin();
  } catch (err) {
    console.error('Failed to initialize admin account:', err.message);
    console.error('Ensure MySQL is running and database/schema.sql has been executed.');
  }

  app.listen(PORT, () => {
    console.log(`Classic Academy EIMS API → http://localhost:${PORT}`);
  });
}

start();
