const express = require('express');
const router = express.Router();
const dept = require('../controllers/departmentController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/', dept.getAll);
router.get('/:id', dept.getById);
router.post('/', authorize('admin', 'hr_manager'), dept.create);
router.put('/:id', authorize('admin', 'hr_manager'), dept.update);
router.delete('/:id', authorize('admin'), dept.remove);

module.exports = router;
