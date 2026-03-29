// backend/src/config/seed.js
// Run with: npm run seed
// Creates a default admin user for testing

require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize } = require('./db');
const User = require('../models/user.model');

const seed = async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });

    const existing = await User.findOne({ where: { email: 'admin@taskvault.com' } });
    if (existing) {
      console.log('Admin user already exists. Skipping seed.');
      process.exit(0);
    }

    const hash = await bcrypt.hash('admin123', 12);
    await User.create({
      email: 'admin@taskvault.com',
      password: hash,
      role: 'admin',
    });

    console.log('Admin user created!');
    console.log('Email: admin@taskvault.com');
    console.log('Password: admin123');
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  }
};

seed();
