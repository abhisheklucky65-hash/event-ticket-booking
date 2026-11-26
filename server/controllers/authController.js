const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Sign a JWT for a user (valid 7 days by default)
const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });

// POST /api/auth/register
const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }
    if (await User.findOne({ email })) {
      return res.status(400).json({ message: 'Email already registered' });
    }
    // Never let a public signup create an admin — only user/organizer.
    const safeRole = role === 'organizer' ? 'organizer' : 'user';
    const user = await User.create({ name, email, password, role: safeRole });
    res.status(201).json({ user, token: signToken(user) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    res.json({ user, token: signToken(user) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/auth/me — who is logged in (token required)
const me = (req, res) => res.json({ user: req.user });

module.exports = { register, login, me };
