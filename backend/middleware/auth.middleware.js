const jwt  = require('jsonwebtoken');
const User = require('../models/User');

// ── verifyToken ───────────────────────────────────────────────────────────────
// Checks if a valid JWT token is present — REQUIRED
const verifyToken = async (req, res, next) => {
  let token;
  if (req.headers.authorization?.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token' });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) return res.status(401).json({ success: false, message: 'User not found' });
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Token invalid or expired' });
  }
};

// ── optionalAuth ──────────────────────────────────────────────────────────────
// Attaches user to req IF token is present — does NOT block if no token
const optionalAuth = async (req, res, next) => {
  let token;
  if (req.headers.authorization?.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
    } catch {
      // invalid token — just ignore, treat as guest
    }
  }
  next();
};

// ── requireAdmin ──────────────────────────────────────────────────────────────
const requireAdmin = (req, res, next) => {
  if (req.user?.role === 'admin') return next();
  return res.status(403).json({ success: false, message: 'Admin access required' });
};

module.exports = { verifyToken, optionalAuth, requireAdmin };
