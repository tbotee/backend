# Testing Guide

This project includes comprehensive tests for the email API using Jest and Supertest.

## Test Structure

```
tests/
├── setup.js                 # Global test setup and teardown
├── helpers/
│   └── testUtils.js        # Common test utilities
├── unit/
│   └── emailService.test.js # Unit tests for EmailService
└── integration/
    └── emailRoutes.test.js  # Integration tests for API endpoints
```

## Running Tests

### All Tests
```bash
yarn test
```

### Watch Mode (for development)
```bash
yarn test:watch
```

### Coverage Report
```bash
yarn test:coverage
```

### Unit Tests Only
```bash
yarn test:unit
```

### Integration Tests Only
```bash
yarn test:integration
```

## Test Types

### Unit Tests (`tests/unit/`)
- Test individual service methods in isolation
- Use mocked dependencies
- Fast execution
- Focus on business logic

### Integration Tests (`tests/integration/`)
- Test full API endpoints
- Use real database (in-memory SQLite)
- Test request/response cycle
- Validate schema validation and error handling

## Test Database

- Uses in-memory SQLite database for tests
- Automatically runs migrations before tests
- Cleans up data between tests
- Isolated from development database

## Test Utilities

The `tests/helpers/testUtils.js` file provides common utilities:

- `createTestEmailData()` - Create test email data
- `createTestEmails()` - Create multiple test emails in DB
- `cleanupEmails()` - Clean up test data
- `expectEmailStructure()` - Assert email object structure
- `expectSuccessResponse()` - Assert success response format
- `expectErrorResponse()` - Assert error response format

## Writing New Tests

### Unit Test Example
```javascript
import EmailService from '../../src/services/emailService.js';

describe('EmailService', () => {
  let emailService;
  let mockDb;

  beforeEach(() => {
    mockDb = { /* mock methods */ };
    emailService = new EmailService(mockDb);
  });

  it('should do something', async () => {
    // Test implementation
  });
});
```

### Integration Test Example
```javascript
import request from 'supertest';
import { createTestEmailData } from '../helpers/testUtils.js';

describe('Email API', () => {
  it('should create email', async () => {
    const emailData = createTestEmailData();
    
    const response = await request(app.server)
      .post('/emails')
      .send(emailData)
      .expect(201);

    expect(response.body.success).toBe(true);
  });
});
```

## Best Practices

1. **Isolation**: Each test should be independent
2. **Cleanup**: Always clean up test data
3. **Descriptive Names**: Use clear test descriptions
4. **Arrange-Act-Assert**: Structure tests clearly
5. **Mock External Dependencies**: Use mocks for unit tests
6. **Test Edge Cases**: Include error scenarios and validation

## Coverage Goals

- **Lines**: >90%
- **Functions**: >90%
- **Branches**: >80%
- **Statements**: >90%

Run `yarn test:coverage` to see current coverage.
