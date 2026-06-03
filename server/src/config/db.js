const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

pool.connect()
  .then(client => {
    console.log('✅ Connected to Neon PostgreSQL');
    client.release();
  })
  .catch(err => {
    console.error('❌ DB connection error:', err.message);
    console.error('❌ Full error:', err);
  });

module.exports = pool;