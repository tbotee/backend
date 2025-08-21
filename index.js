import Fastify from 'fastify';
import cors from '@fastify/cors';
import knex from './src/db/index.js';
import EmailService from './src/services/emailService.js';
import routes from './src/routes/index.js';

const fastify = Fastify({
  logger: true
});

await fastify.register(cors, {
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
});

fastify.decorate('db', knex);
fastify.decorate('emailService', new EmailService(knex));

await fastify.register(routes);

fastify.setErrorHandler(function (error, request, reply) {
  if (error.validation) {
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
  fastify.log.error(error);
  return reply.status(500).send({
    success: false,
    error: 'Internal server error'
  });
});

try {
  await fastify.listen({ port: process.env.PORT || 3000, host: '0.0.0.0' });
} catch (err) {
  fastify.log.error(err);
  process.exit(1);
}
