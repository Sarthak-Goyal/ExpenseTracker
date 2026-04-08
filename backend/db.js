const mysql = require('mysql2/promise');

/**
 * Creates a connection pool to MySQL.
 * A pool reuses connections rather than opening a new one for every request,
 * which is faster and more efficient.
 */
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'expensetracker',
  waitForConnections: true,
  connectionLimit: 10,
});

module.exports = pool;
