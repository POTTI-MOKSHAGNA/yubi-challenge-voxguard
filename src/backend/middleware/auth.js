const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'voxguard-dev-secret-change-in-production-2026';

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required. Missing Bearer token.' });
  }
  const token = authHeader.slice(7);
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }
}

function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: `Forbidden. Required role: ${roles.join(' or ')}` });
    }
    return next();
  };
}

module.exports = { authenticate, authorize, JWT_SECRET };
