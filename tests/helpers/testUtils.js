export function createTestEmailData(overrides = {}) {
  return {
    to: 'test@example.com',
    subject: 'Test Subject',
    body: 'Test body content',
    ...overrides
  };
}

export async function createTestEmails(db, count = 3) {
  const emails = [];
  
  for (let i = 1; i <= count; i++) {
    const emailData = {
      to: `test${i}@example.com`,
      subject: `Test Subject ${i}`,
      body: `Test body content ${i}`,
      created_at: new Date(),
      updated_at: new Date()
    };
    
    const [id] = await db('emails').insert(emailData);
    emails.push({ id, ...emailData });
  }
  
  return emails;
}

export async function cleanupEmails(db) {
  await db('emails').del();
}

export function expectEmailStructure(email) {
  expect(email).toHaveProperty('id');
  expect(email).toHaveProperty('to');
  expect(email).toHaveProperty('subject');
  expect(email).toHaveProperty('body');
  expect(email).toHaveProperty('created_at');
  expect(email).toHaveProperty('updated_at');
  expect(typeof email.id).toBe('number');
  expect(typeof email.to).toBe('string');
  expect(typeof email.subject).toBe('string');
  expect(typeof email.body).toBe('string');
}

export function expectSuccessResponse(response, statusCode = 200) {
  expect(response.status).toBe(statusCode);
  expect(response.body).toHaveProperty('success', true);
}

export function expectErrorResponse(response, statusCode = 400) {
  expect(response.status).toBe(statusCode);
  expect(response.body).toHaveProperty('success', false);
  expect(response.body).toHaveProperty('error');
}
