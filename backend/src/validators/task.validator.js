// backend/src/validators/task.validator.js
// Input validation rules for task creation and update

const { body, validationResult } = require('express-validator');

const validateTask = [
  body('title')
    .notEmpty().withMessage('Title is required')
    .isLength({ max: 200 }).withMessage('Title must be under 200 characters')
    .trim(),

  body('description')
    .optional()
    .isLength({ max: 1000 }).withMessage('Description must be under 1000 characters')
    .trim(),

  body('status')
    .optional()
    .isIn(['todo', 'in_progress', 'done'])
    .withMessage('Status must be one of: todo, in_progress, done'),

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

module.exports = { validateTask };
