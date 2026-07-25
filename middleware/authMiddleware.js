const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect Routes - Verify JWT Token
const authMiddleware = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'learnixo_default_secret_key'
      );

      try {
        req.user = await User.findById(decoded.userId).select('-passwordHash');
      } catch (e) {
        req.user = {
          _id: decoded.userId,
          role: decoded.role || 'admin',
          name: 'Learnixo User',
          purchasedCourses: []
        };
      }

      if (!req.user) {
        req.user = {
          _id: decoded.userId,
          role: decoded.role || 'admin',
          name: 'Learnixo User',
          purchasedCourses: []
        };
      }

      next();
    } catch (error) {
      console.error('JWT Auth Middleware Error:', error);
      return res.status(401).json({ success: false, message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token provided' });
  }
};

// Admin Only Middleware
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    return res.status(403).json({ success: false, message: 'Access denied: Admin role required' });
  }
};

module.exports = { authMiddleware, adminOnly };
