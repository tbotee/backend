class EmailService {
  constructor(db) {
    this.db = db;
  }

  async getAllEmails() {
    return this.db('emails').select('*').orderBy('created_at', 'desc');
  }

  async getEmailById(id) {
    return this.db('emails').where('id', id).first();
  }

  async createEmail(emailData) {
    const [newEmail] = await this.db('emails').insert({
      ...emailData,
      created_at: new Date(),
      updated_at: new Date()
    }).returning('*');
    
    return newEmail;
  }

  validateEmailData(data) {
    const errors = [];
    
    if (!data.to) errors.push('to field is required');
    if (!data.subject) errors.push('subject field is required');
    if (!data.body) errors.push('body field is required');
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }
}

export default EmailService;
