const express = require('express');
const router = express.Router();
const att = require('../controllers/attendanceController');
const { authenticate, authorize } = require('../middleware/auth');

const canManage = authorize('admin', 'hr_manager', 'staff');

router.use(authenticate);

router.get('/', att.getAll);
router.get('/report/summary', att.generateReport);
router.get('/:id', att.getById);
router.post('/', canManage, att.record);
router.put('/:id', canManage, att.update);
router.delete('/:id', authorize('admin', 'hr_manager'), att.remove);

module.exports = router;
