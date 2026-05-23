const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const { getQuery } = require('../db/database');

const router = express.Router();

// Get user profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const user = await getQuery('SELECT id, username, email, created_at FROM users WHERE id = ?', [req.user.id]);
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
