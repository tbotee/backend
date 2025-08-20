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
}

export default EmailService;
