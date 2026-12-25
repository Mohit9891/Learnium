const jwt = require('jsonwebtoken');

const COOKIE_NAME = 'learnium_session';
function cookieOptions() {
  return { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/api' };
}
function setSession(res, user, authMethod = 'password') {
  const token = jwt.sign({ id: user._id, email: user.email, role: user.role, authMethod }, process.env.JWT_SECRET, { expiresIn: '8h' });
  res.set('Cache-Control', 'no-store');
  res.cookie(COOKIE_NAME, token, { ...cookieOptions(), maxAge: 8 * 60 * 60 * 1000 });
}
function clearSession(res) {
  res.set('Cache-Control', 'no-store');
  res.clearCookie(COOKIE_NAME, cookieOptions());
}
function getSessionToken(req) {
  const cookie = (req.headers.cookie || '').split(';').map((s) => s.trim()).find((s) => s.startsWith(`${COOKIE_NAME}=`));
  if (!cookie) return null;
  try { return decodeURIComponent(cookie.slice(COOKIE_NAME.length + 1)); } catch { return null; }
}
module.exports = { setSession, clearSession, getSessionToken };
