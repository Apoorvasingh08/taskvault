// backend/src/validators/auth.validator.js
// Input validation rules for register and login
// Uses express-validator library

const { body, validationResult } = require('express-validator');

// Validation rules for registration
const validateRegister = [
  body('email')
    .isEmail().withMessage('Please provide a valid email address')
    .normalizeEmail(), // converts to lowercase, trims spaces

  body('password')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
    .matches(/\d/).withMessage('Password must contain at least one number'),

  // Middleware to check results and return errors if any
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array().map(e => ({ field: e.path, message: e.msg })),
      });
    }
    next();
  },
];

// Validation rules for login
const validateLogin = [
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array().map(e => ({ field: e.path, message: e.msg })),
      });
    }
    next();
  },
];

module.exports = { validateRegister, validateLogin };
