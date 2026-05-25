const express = require('express');
const router = express.Router();
const att = require('../controllers/attendanceController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/', att.getAll);
router.get('/report/summary', att.generateReport);
router.post('/', authorize('admin', 'hr_manager'), att.record);
router.delete('/:id', authorize('admin', 'hr_manager'), att.remove);

module.exports = router;
