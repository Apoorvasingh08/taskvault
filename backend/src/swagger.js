// backend/src/swagger.js
// Swagger/OpenAPI documentation setup
// Visit http://localhost:5000/api-docs to see the interactive docs

const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'TaskVault API',
      version: '1.0.0',
      description: 'Secure REST API with JWT Authentication and Role-Based Access Control',
    },
    servers: [
      { url: 'http://localhost:5000', description: 'Development server' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Paste your JWT token here (get it from /auth/login)',
        },
      },
    },
  },
  // Scan these files for @swagger JSDoc comments
  apis: ['./src/routes/v1/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

const setupSwagger = (app) => {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customSiteTitle: 'TaskVault API Docs',
  }));
  console.log('Swagger docs available at http://localhost:5000/api-docs');
};

module.exports = setupSwagger;
