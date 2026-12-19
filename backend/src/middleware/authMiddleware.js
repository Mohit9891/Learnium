const jwt = require('jsonwebtoken');
const { getSessionToken } = require('../utils/session');

function normalizePayload(decoded) {
  // Support both legacy { id } and Google { userId } payloads.
  const id = decoded.id || decoded.userId || decoded.sub;
  return { ...decoded, id };
}

function authMiddleware(req, res, next) {
  res.set('Cache-Control', 'private, no-store');
  const token = getSessionToken(req);
  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }


  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = normalizePayload(decoded);
    if (!req.user.id) {
      return res.status(401).json({ message: 'Invalid token payload' });
    }
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

// Public routes: attach user when a valid token is present, otherwise
// continue as anonymous (req.user = null). Invalid tokens do NOT 401 here.
function optionalAuth(req, res, next) {
  res.vary('Cookie');
  const token = getSessionToken(req);
  if (!token) {
    req.user = null;
    return next();
  }


  res.set('Cache-Control', 'private, no-store');
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = normalizePayload(decoded);
    if (!req.user.id) req.user = null;
  } catch (err) {
    req.user = null;
  }
  next();
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden: insufficient role' });
    }
    next();
  };
}

module.exports = authMiddleware;
module.exports.authMiddleware = authMiddleware;
module.exports.optionalAuth = optionalAuth;
module.exports.requireRole = requireRole;
