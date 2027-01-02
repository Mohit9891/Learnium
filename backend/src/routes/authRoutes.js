const router = require('express').Router();
const { register, login, getMe, forgotPassword, resetPassword } = require('../controllers/authController');
const { verifyGoogle } = require('../controllers/googleAuthController');
const authMiddleware = require('../middleware/authMiddleware');
const { optionalAuth } = require('../middleware/authMiddleware');
const { clearSession } = require('../utils/session');
const { schemas: s, validateBody: body } = require('../middleware/requestSchemas');

router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
router.post('/register', body(s.register), register);
router.post('/login', body(s.login), login);
router.post('/forgot-password', body(s.forgot), forgotPassword);
router.post('/reset-password', body(s.reset), resetPassword);
router.post('/logout', body(s.empty), (req, res) => { clearSession(res); res.json({ message: 'Signed out' }); });
router.get('/me', optionalAuth, getMe);
router.post('/google', body(s.google), verifyGoogle);
// Legacy redirect flow is retired: never issue bearer tokens in URLs.
router.get(['/google', '/google/redirect', '/google/callback'], (req, res) =>
  res.status(410).json({ message: 'Please use the Google sign-in button on the login page.' })
);
module.exports = router;
