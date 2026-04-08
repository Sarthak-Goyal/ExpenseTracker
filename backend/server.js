const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const entriesRouter = require('./routes/entries');
const pool = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

app.use('/api/entries', entriesRouter);

// SPA fallback — serve index.html for any non-API route
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Test DB connection then start server
pool.getConnection()
  .then(conn => {
    conn.release();
    console.log('✅ Connected to MySQL');
    app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));
  })
  .catch(err => {
    console.error('❌ MySQL connection error:', err.message);
    console.error('   → Make sure MySQL is running and your .env credentials are correct.');
    process.exit(1);
  });
