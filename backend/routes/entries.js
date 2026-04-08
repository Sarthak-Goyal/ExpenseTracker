const express = require('express');
const router = express.Router();
const pool = require('../db');

const VALID_TYPES = ['income', 'expense'];
const VALID_CATEGORIES = ['salary', 'groceries', 'utilities', 'entertainment', 'other'];

// READ
router.get('/', async (req, res) => {
  try {
    let query = 'SELECT * FROM entries WHERE 1=1';
    const params = [];
    if (req.query.type && req.query.type !== 'all') { query += ' AND type = ?'; params.push(req.query.type); }
    if (req.query.category && req.query.category !== 'all') { query += ' AND category = ?'; params.push(req.query.category); }
    query += ' ORDER BY date DESC';
    const [rows] = await pool.query(query, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch entries', error: err.message });
  }
});

// CREATE
router.post('/', async (req, res) => {
  try {
    const { description, amount, type, category, date } = req.body;
    if (!description || !amount || !type || !category || !date)
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    if (!VALID_TYPES.includes(type))
      return res.status(400).json({ success: false, message: 'Invalid type value.' });
    if (!VALID_CATEGORIES.includes(category))
      return res.status(400).json({ success: false, message: 'Invalid category value.' });
    if (isNaN(amount) || Number(amount) <= 0)
      return res.status(400).json({ success: false, message: 'Amount must be a positive number.' });

    const [result] = await pool.query(
      'INSERT INTO entries (description, amount, type, category, date) VALUES (?, ?, ?, ?, ?)',
      [description.trim(), Number(amount), type, category, date]
    );
    const [rows] = await pool.query('SELECT * FROM entries WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(400).json({ success: false, message: 'Failed to create entry', error: err.message });
  }
});

// UPDATE
router.put('/:id', async (req, res) => {
  try {
    const { description, amount, type, category, date } = req.body;
    const { id } = req.params;
    if (!description || !amount || !type || !category || !date)
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    if (!VALID_TYPES.includes(type))
      return res.status(400).json({ success: false, message: 'Invalid type value.' });
    if (!VALID_CATEGORIES.includes(category))
      return res.status(400).json({ success: false, message: 'Invalid category value.' });
    if (isNaN(amount) || Number(amount) <= 0)
      return res.status(400).json({ success: false, message: 'Amount must be a positive number.' });

    const [result] = await pool.query(
      'UPDATE entries SET description=?, amount=?, type=?, category=?, date=? WHERE id=?',
      [description.trim(), Number(amount), type, category, date, id]
    );
    if (result.affectedRows === 0)
      return res.status(404).json({ success: false, message: 'Entry not found.' });
    const [rows] = await pool.query('SELECT * FROM entries WHERE id = ?', [id]);
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(400).json({ success: false, message: 'Failed to update entry', error: err.message });
  }
});

// DELETE
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM entries WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0)
      return res.status(404).json({ success: false, message: 'Entry not found.' });
    res.json({ success: true, message: 'Entry deleted successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to delete entry', error: err.message });
  }
});

module.exports = router;
