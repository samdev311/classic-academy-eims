const express = require('express');
const router = express.Router();
const report = require('../controllers/reportController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate, authorize('admin', 'hr_manager'));

router.get('/employees', report.employeeReport);
router.get('/attendance', report.attendanceReport);
router.get('/salary', report.salaryReport);

module.exports = router;
