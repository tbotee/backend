import knex from 'knex';

const db = knex({
  client: 'sqlite3',
  connection: {
    filename: './dev.sqlite3',
  },
  useNullAsDefault: true,
});

class DB {
  static async addLead(data) {
    return db('leads').insert(data);
  }
}

export default db;
export { DB };
