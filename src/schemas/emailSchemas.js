/**
 * Email validation schemas
 */
export const emailSchemas = {
  createEmail: {
    body: {
      type: 'object',
      required: ['to', 'subject', 'body'],
      properties: {
        to: { 
          type: 'string', 
          format: 'email',
          description: 'Recipient email address'
        },
        cc: { 
          anyOf: [
            { type: "string", format: "email" },
            { type: "string", maxLength: 0 },
            { type: "null" }
          ],
          description: 'CC email address (optional)'
        },
        bcc: { 
          anyOf: [
            { type: "string", format: "email" }, 
            { type: "string", maxLength: 0 },    
            { type: "null" }                     
          ],
          description: 'BCC email address (optional)'
        },
        subject: { 
          type: 'string', 
          minLength: 1,
          maxLength: 200,
          description: 'Email subject'
        },
        body: { 
          type: 'string', 
          minLength: 1,
          description: 'Email body content'
        }
      },
      additionalProperties: false
    },
    response: {
      201: {
        type: 'object',
        properties: {
          success: { type: 'boolean' },
          data: {
            type: 'object',
            properties: {
              id: { type: 'number' },
              to: { type: 'string' },
              cc: { type: ['string', 'null'] },
              bcc: { type: ['string', 'null'] },
              subject: { type: 'string' },
              body: { type: 'string' }
            }
          }
        }
      },
      400: {
        type: 'object',
        properties: {
          success: { type: 'boolean' },
          error: { type: 'string' },
          message: { type: 'string' }
        }
      }
    }
  },
  
  getEmail: {
    params: {
      type: 'object',
      required: ['id'],
      properties: {
        id: { type: 'number', minimum: 1 }
      }
    },
    response: {
      200: {
        type: 'object',
        properties: {
          success: { type: 'boolean' },
          data: {
            type: 'object',
            properties: {
              id: { type: 'number' },
              to: { type: 'string' },
              cc: { type: ['string', 'null'] },
              bcc: { type: ['string', 'null'] },
              subject: { type: 'string' },
              body: { type: 'string' }
            }
          }
        }
      },
      404: {
        type: 'object',
        properties: {
          success: { type: 'boolean' },
          error: { type: 'string' }
        }
      }
    }
  }
};
