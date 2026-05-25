const express = require('express');
const router = express.Router();
const sal = require('../controllers/salaryController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/', sal.getAll);
router.get('/:id/payslip', sal.getPayslip);
router.post('/', authorize('admin', 'hr_manager'), sal.recordPayment);
router.put('/:id', authorize('admin', 'hr_manager'), sal.update);
router.delete('/:id', authorize('admin'), sal.remove);

module.exports = router;
