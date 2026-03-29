// backend/src/middleware/role.middleware.js
// Restricts routes to specific roles
// Usage: router.delete('/:id', authMiddleware, roleMiddleware('admin'), controller)
// Must always be used AFTER authMiddleware (needs req.user to be set)

const roleMiddleware = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Not authenticated.',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${allowedRoles.join(' or ')}.`,
      });
    }

    next();
  };
};

module.exports = roleMiddleware;
