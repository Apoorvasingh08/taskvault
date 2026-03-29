// backend/src/server.js
// Entry point — connects to DB then starts the HTTP server

require('dotenv').config();
const app = require('./app');
const { connectDB } = require('./config/db');

// Must load models so Sequelize registers them before sync
require('./models/user.model');
require('./models/task.model');

const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`TaskVault API running on http://localhost:${PORT}`);
    console.log(`Swagger docs at http://localhost:${PORT}/api-docs`);
  });
};

start();
