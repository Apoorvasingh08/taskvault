// backend/src/controllers/auth.controller.js
// Handles user registration and login logic

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const { sendSuccess, sendError } = require('../utils/response.utils');

/**
 * POST /api/v1/auth/register
 * Public route — creates a new user account
 */
const register = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check if email already in use
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return sendError(res, 'Email is already registered. Please login.', 409);
    }

    // Hash password with cost factor 12 (good security/performance balance)
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user in database (role defaults to 'user')
    const user = await User.create({ email, password: hashedPassword });

    return sendSuccess(res, 'Account created successfully', {
      id: user.id,
      email: user.email,
      role: user.role,
    }, 201);

  } catch (err) {
    console.error('Register error:', err);
    return sendError(res, 'Registration failed. Please try again.');
  }
};

/**
 * POST /api/v1/auth/login
 * Public route — returns a signed JWT token on success
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({ where: { email } });
    if (!user) {
      // Use same message for both wrong email and wrong password (security best practice)
      return sendError(res, 'Invalid email or password.', 401);
    }

    // Compare plain password with stored hash
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return sendError(res, 'Invalid email or password.', 401);
    }

    // Sign JWT — payload contains user id, email, role
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' } // Token expires in 7 days
    );

    return sendSuccess(res, 'Login successful', {
      token,
      user: { id: user.id, email: user.email, role: user.role },
    });

  } catch (err) {
    console.error('Login error:', err);
    return sendError(res, 'Login failed. Please try again.');
  }
};

/**
 * GET /api/v1/auth/me
 * Protected route — returns the currently logged-in user's info
 */
const getMe = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: ['id', 'email', 'role', 'createdAt'],
    });
    if (!user) return sendError(res, 'User not found.', 404);
    return sendSuccess(res, 'User fetched', user);
  } catch (err) {
    return sendError(res, 'Could not fetch user.');
  }
};

module.exports = { register, login, getMe };
