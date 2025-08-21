import knex from 'knex';

const testDb = knex({
  client: 'sqlite3',
  connection: {
    filename: ':memory:',
  },
  useNullAsDefault: true,
  migrations: {
    directory: './migrations'
  }
});

beforeAll(async () => {
  await testDb.migrate.latest();
});

afterAll(async () => {
  await testDb.destroy();
});

global.testDb = testDb;
