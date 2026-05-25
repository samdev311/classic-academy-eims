const express = require('express');
const router = express.Router();
const auth = require('../controllers/authController');
const { authenticate, authorize } = require('../middleware/auth');

router.post('/signup', auth.signup);
router.post('/login', auth.login);
router.post('/register', authenticate, authorize('admin'), auth.register);
router.post('/logout', authenticate, auth.logout);
router.get('/profile', authenticate, auth.getProfile);

module.exports = router;
