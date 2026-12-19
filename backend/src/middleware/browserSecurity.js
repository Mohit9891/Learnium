function browserSecurity(origins) {
  return (req, res, next) => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
    // Custom header forces a CORS preflight for cross-origin browser requests.
    // Reject form submissions and requests from origins outside our allowlist.
    if (req.get('X-Learnium-Request') !== '1' || (req.get('Origin') && !origins.includes(req.get('Origin')))) {
      return res.status(403).json({ message: 'Request origin could not be verified' });
    }
    next();
  };
}
module.exports = browserSecurity;
