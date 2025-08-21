import { emailSchemas } from '../schemas/emailSchemas.js';

export default async function routes(fastify, options) {
  fastify.get('/ping', async function (request, reply) {
    return 'pong\n';
  });

  fastify.get('/emails', async function (request, reply) {
    try {
      const emails = await fastify.emailService.getAllEmails();
      return { success: true, data: emails };
    } catch (error) {
      fastify.log.error('Failed to fetch emails');
      fastify.log.error(error);
      return reply.status(500).send({ success: false, error: 'Failed to fetch emails' });
    }
  });

  fastify.get('/emails/:id', {
    schema: emailSchemas.getEmail
  }, async function (request, reply) {
    try {
      const email = await fastify.emailService.getEmailById(request.params.id);
      if (!email) {
        return reply.status(404).send({ success: false, error: 'Email not found' });
      }
      return { success: true, data: email };
    } catch (error) {
      fastify.log.error('Failed to fetch email');
      fastify.log.error(error);
      return reply.status(500).send({ success: false, error: 'Failed to fetch email' });
    }
  });

  fastify.post('/emails', {
    schema: emailSchemas.createEmail
  }, async function (request, reply) {
    try {
      const newEmail = await fastify.emailService.createEmail(request.body);
      return reply.status(201).send({ success: true, data: newEmail });
    } catch (error) {
      fastify.log.error('Failed to create email');
      fastify.log.error(error);
      return reply.status(500).send({ success: false, error: 'Failed to create email' });
    }
  });
}
