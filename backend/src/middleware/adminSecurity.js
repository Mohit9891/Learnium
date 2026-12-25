const { User } = require('../models');
const { isAdminEmail } = require('../utils/adminAllowlist');

async function requireAdminGoogle(req, res, next) {
  try {
    if (req.user?.authMethod !== 'google') return res.status(403).json({ message: 'Administrators must sign in with Google' });
    // Check current database state and allowlist on every request, not a stale JWT role.
    const user = await User.findById(req.user.id).select('email role googleId');
    if (!user || user.role !== 'admin' || !user.googleId || !isAdminEmail(user.email)) {
      return res.status(403).json({ message: 'Administrator access required' });
    }
    next();
  } catch (err) { next(err); }
}
function auditAdmin(req, res, next) {
  if (!['POST', 'PATCH', 'DELETE'].includes(req.method)) return next();
  res.once('finish', () => {
    console.info(JSON.stringify({
      event: 'admin_action', timestamp: new Date().toISOString(), actorId: String(req.user.id),
      method: req.method, route: req.route?.path || 'unmatched', targetId: req.params.id || null,
      status: res.statusCode, outcome: res.statusCode < 400 ? 'success' : 'failed',
      ...(req.route?.path === '/users/:id/role' && ['student', 'admin'].includes(req.body?.role) ? { requestedRole: req.body.role } : {}),
    }));
  });
  next();
}
module.exports = { requireAdminGoogle, auditAdmin };
