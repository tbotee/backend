import { jest } from '@jest/globals';
import request from 'supertest';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import knex from 'knex';
import EmailService from '../../src/services/emailService.js';
import routes from '../../src/routes/index.js';

describe('Email Routes Integration Tests', () => {
  let app;
  let testDb;

  beforeAll(async () => {
    testDb = knex({
      client: 'sqlite3',
      connection: {
        filename: ':memory:',
      },
      useNullAsDefault: true,
      migrations: {
        directory: './migrations'
      }
    });

    await testDb.migrate.latest();
  });

  beforeEach(async () => {
    app = Fastify({ logger: false });

    await app.register(cors, {
      origin: true,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization']
    });

    app.decorate('db', testDb);
    app.decorate('emailService', new EmailService(testDb));

    await app.register(routes);

    app.setErrorHandler(function (error, request, reply) {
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
      
      app.log.error(error);
      return reply.status(500).send({
        success: false,
        error: 'Internal server error'
      });
    });

    await app.ready();
  });

  afterEach(async () => {
    await testDb('emails').del();
    await app.close();
  });

  afterAll(async () => {
    await testDb.destroy();
  });

  describe('GET /ping', () => {
    it('should return pong', async () => {
      const response = await request(app.server)
        .get('/ping')
        .expect(200);

      expect(response.text).toBe('pong\n');
    });
  });

  describe('GET /emails', () => {
    it('should return empty array when no emails exist', async () => {
      const response = await request(app.server)
        .get('/emails')
        .expect(200);

      expect(response.body).toEqual({
        success: true,
        data: []
      });
    });

    it('should return all emails', async () => {
      await testDb('emails').insert([
        {
          to: 'test1@example.com',
          subject: 'Test 1',
          body: 'Body 1',
          created_at: new Date(),
          updated_at: new Date()
        },
        {
          to: 'test2@example.com',
          subject: 'Test 2',
          body: 'Body 2',
          created_at: new Date(),
          updated_at: new Date()
        }
      ]);

      const response = await request(app.server)
        .get('/emails')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(2);
      const emails = response.body.data;
      const emailTos = emails.map(e => e.to);
      expect(emailTos).toContain('test1@example.com');
      expect(emailTos).toContain('test2@example.com');
    });
  });

  describe('GET /emails/:id', () => {
    it('should return 404 for non-existent email', async () => {
      const response = await request(app.server)
        .get('/emails/999')
        .expect(404);

      expect(response.body).toEqual({
        success: false,
        error: 'Email not found'
      });
    });

    it('should return email by id', async () => {
      const [emailId] = await testDb('emails').insert({
        to: 'test@example.com',
        subject: 'Test',
        body: 'Test body',
        created_at: new Date(),
        updated_at: new Date()
      });

      const response = await request(app.server)
        .get(`/emails/${emailId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(emailId);
      expect(response.body.data.to).toBe('test@example.com');
    });
  });

  describe('POST /emails', () => {
    it('should create a new email with valid data', async () => {
      const emailData = {
        to: 'test@example.com',
        subject: 'Test Subject',
        body: 'Test body content'
      };

      const response = await request(app.server)
        .post('/emails')
        .send(emailData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.to).toBe(emailData.to);
      expect(response.body.data.subject).toBe(emailData.subject);
      expect(response.body.data.body).toBe(emailData.body);
      expect(response.body.data.id).toBeDefined();
    });

    it('should create email with optional cc and bcc fields', async () => {
      const emailData = {
        to: 'test@example.com',
        cc: 'cc@example.com',
        bcc: 'bcc@example.com',
        subject: 'Test Subject',
        body: 'Test body content'
      };

      const response = await request(app.server)
        .post('/emails')
        .send(emailData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.cc).toBe(emailData.cc);
      expect(response.body.data.bcc).toBe(emailData.bcc);
    });

    it('should handle empty strings for optional fields', async () => {
      const emailData = {
        to: 'test@example.com',
        cc: '',
        bcc: '',
        subject: 'Test Subject',
        body: 'Test body content'
      };

      const response = await request(app.server)
        .post('/emails')
        .send(emailData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.cc).toBeDefined();
      expect(response.body.data.bcc).toBeDefined();
    });

    it('should return validation error for missing required fields', async () => {
      const invalidData = {
        subject: 'Test Subject'
      };

      const response = await request(app.server)
        .post('/emails')
        .send(invalidData)
        .expect(400);

      expect(response.status).toBe(400);
      expect(response.body).toBeDefined();
    });

    it('should return validation error for invalid email format', async () => {
      const invalidData = {
        to: 'invalid-email',
        subject: 'Test Subject',
        body: 'Test body'
      };

      const response = await request(app.server)
        .post('/emails')
        .send(invalidData)
        .expect(400);

      expect(response.status).toBe(400);
      expect(response.body).toBeDefined();
    });

    it('should return validation error for invalid cc email format', async () => {
      const invalidData = {
        to: 'test@example.com',
        cc: 'invalid-cc-email',
        subject: 'Test Subject',
        body: 'Test body'
      };

      const response = await request(app.server)
        .post('/emails')
        .send(invalidData)
        .expect(400);

      expect(response.status).toBe(400);
      expect(response.body).toBeDefined();
    });
  });
});
