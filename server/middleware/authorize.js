// Role-based access control (RBAC).
// Usage: router.post('/', protect, authorize('organizer', 'admin'), ...)
const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'Forbidden: your role cannot do this' });
  }
  next();
};

module.exports = authorize;
