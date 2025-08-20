// ESM
import Fastify from 'fastify';
import knex from './src/db/index.js';
import EmailService from './src/services/emailService.js';
import routes from './src/routes/index.js';

/**
 * @type {import('fastify').FastifyInstance} Instance of Fastify
 */
const fastify = Fastify({
  logger: true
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
