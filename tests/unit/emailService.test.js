import { jest } from '@jest/globals';
import EmailService from '../../src/services/emailService.js';

describe('EmailService', () => {
  let emailService;
  let mockDb;
  let mockQueryBuilder;

  beforeEach(() => {
    mockQueryBuilder = {
      select: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      insert: jest.fn().mockReturnThis(),
      returning: jest.fn().mockReturnThis(),
      first: jest.fn(),
      del: jest.fn().mockReturnThis()
    };

    mockDb = jest.fn(() => mockQueryBuilder);

    emailService = new EmailService(mockDb);
  });

  describe('getAllEmails', () => {
    it('should return all emails ordered by created_at desc', async () => {
      const mockEmails = [
        { id: 1, to: 'test1@example.com', subject: 'Test 1' },
        { id: 2, to: 'test2@example.com', subject: 'Test 2' }
      ];

      mockQueryBuilder.orderBy.mockResolvedValue(mockEmails);

      const result = await emailService.getAllEmails();

      expect(mockDb).toHaveBeenCalledWith('emails');
      expect(mockQueryBuilder.select).toHaveBeenCalledWith('*');
      expect(mockQueryBuilder.orderBy).toHaveBeenCalledWith('created_at', 'desc');
      expect(result).toEqual(mockEmails);
    });
  });

  describe('getEmailById', () => {
    it('should return email by id', async () => {
      const mockEmail = { id: 1, to: 'test@example.com', subject: 'Test' };
      mockQueryBuilder.first.mockResolvedValue(mockEmail);

      const result = await emailService.getEmailById(1);

      expect(mockDb).toHaveBeenCalledWith('emails');
      expect(mockQueryBuilder.where).toHaveBeenCalledWith('id', 1);
      expect(mockQueryBuilder.first).toHaveBeenCalled();
      expect(result).toEqual(mockEmail);
    });
  });

  describe('createEmail', () => {
    it('should create a new email with timestamps', async () => {
      const emailData = {
        to: 'test@example.com',
        subject: 'Test',
        body: 'Test body'
      };

      const mockNewEmail = { id: 1, ...emailData, created_at: new Date(), updated_at: new Date() };
      mockQueryBuilder.returning.mockResolvedValue([mockNewEmail]);

      const result = await emailService.createEmail(emailData);

      expect(mockDb).toHaveBeenCalledWith('emails');
      expect(mockQueryBuilder.insert).toHaveBeenCalledWith(
        expect.objectContaining({
          ...emailData,
          created_at: expect.any(Date),
          updated_at: expect.any(Date)
        })
      );
      expect(mockQueryBuilder.returning).toHaveBeenCalledWith('*');
      expect(result).toEqual(mockNewEmail);
    });
  });

  describe('validateEmailData', () => {
    it('should return valid for correct data', () => {
      const validData = {
        to: 'test@example.com',
        subject: 'Test Subject',
        body: 'Test body content'
      };

      const result = emailService.validateEmailData(validData);

      expect(result.isValid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it('should return invalid for missing required fields', () => {
      const invalidData = {
        subject: 'Test Subject'
      };

      const result = emailService.validateEmailData(invalidData);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('to field is required');
      expect(result.errors).toContain('body field is required');
    });

    it('should return invalid for empty required fields', () => {
      const invalidData = {
        to: '',
        subject: '',
        body: ''
      };

      const result = emailService.validateEmailData(invalidData);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('to field is required');
      expect(result.errors).toContain('subject field is required');
      expect(result.errors).toContain('body field is required');
    });
  });
});
