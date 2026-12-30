const express = require('express');
const router = express.Router();
const { register, login, me, updateProfile } = require('../controllers/authController');
const { authRequired } = require('../middlewares/auth');
const { loginLimiter, loginIpLimiter, registerLimiter } = require('../middlewares/rateLimit');

router.post('/register', registerLimiter, register);
router.post('/login', loginIpLimiter, loginLimiter, login);
router.get('/me', authRequired, me);
router.patch('/me', authRequired, updateProfile);

module.exports = router;