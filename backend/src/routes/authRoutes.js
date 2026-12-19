const router = require('express').Router();
const { register, login, getMe, forgotPassword, resetPassword } = require('../controllers/authController');
const { verifyGoogle } = require('../controllers/googleAuthController');
const authMiddleware = require('../middleware/authMiddleware');
const { clearSession } = require('../utils/session');

router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/logout', (req, res) => { clearSession(res); res.json({ message: 'Signed out' }); });
router.get('/me', authMiddleware, getMe);
router.post('/google', verifyGoogle);
// Legacy redirect flow is retired: never issue bearer tokens in URLs.
router.get(['/google', '/google/redirect', '/google/callback'], (req, res) =>
  res.status(410).json({ message: 'Please use the Google sign-in button on the login page.' })
);
module.exports = router;
