const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect a route: require a valid JWT in the Authorization header.
// Usage: router.get('/me', protect, ...)
const protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization || '';
    // Expected format: "Bearer <token>"
    const token = header.startsWith('Bearer ') ? header.split(' ')[1] : null;
    if (!token) return res.status(401).json({ message: 'Not authorized, no token' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) return res.status(401).json({ message: 'Not authorized, user not found' });

    req.user = user; // available to the next middleware / controller
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

module.exports = protect;
