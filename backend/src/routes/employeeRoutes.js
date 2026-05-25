const express = require('express');
const router = express.Router();
const emp = require('../controllers/employeeController');
const upload = require('../middleware/upload');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/', emp.getAll);
router.get('/:id', emp.getById);
router.post('/', authorize('admin', 'hr_manager'), upload.single('photo'), emp.create);
router.put('/:id', authorize('admin', 'hr_manager'), upload.single('photo'), emp.update);
router.delete('/:id', authorize('admin'), emp.remove);

module.exports = router;
