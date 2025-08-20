// ESM
import Fastify from 'fastify';
import cors from '@fastify/cors';
import knex from './src/db/index.js';
import EmailService from './src/services/emailService.js';
import routes from './src/routes/index.js';

/**
 * @type {import('fastify').FastifyInstance} Instance of Fastify
 */
const fastify = Fastify({
  logger: true
});

// Register CORS plugin
fastify.register(cors, {
  origin: true, // Allow all origins in development
  credentials: true, // Allow credentials
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
});

// Custom error handler for validation errors
fastify.setErrorHandler(function (error, request, reply) {
  if (error.validation) {
    // Handle validation errors
    const messages = error.validation.map(err => {
      const field = err.instancePath.replace('/', '');
      return `${field || 'body'} ${err.message}`;
    });
    
    return reply.status(400).send({
      success: false,
      error: 'Validation failed',
      message: messages.join(', ')
    });
  }
  
  // Handle other errors
  fastify.log.error(error);
  return reply.status(500).send({
    success: false,
    error: 'Internal server error'
  });
});

fastify.decorate('db', knex);
fastify.decorate('emailService', new EmailService(knex));

fastify.register(routes);

fastify.listen({ port: Number(process.env.PORT) || 3001 }, function (err, address) {
  if (err) {
    fastify.log.error(err)
    process.exit(1)
  }
})
