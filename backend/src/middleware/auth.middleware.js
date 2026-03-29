// backend/src/middleware/auth.middleware.js
// Protects routes by verifying the JWT token in the Authorization header
// Usage: router.get('/protected', authMiddleware, controller)

const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  // Token must come as:  Authorization: Bearer <token>
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. No token provided.',
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    // Verify and decode the token using the secret key
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, email, role } is now available in all next handlers
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token. Please login again.',
    });
  }
};

module.exports = authMiddleware;
