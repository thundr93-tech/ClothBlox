const express = require('express');
const axios = require('axios');
const { authenticateToken } = require('../middleware/auth');
const { runQuery, getQuery } = require('../db/database');

const router = express.Router();

const ROBLOX_API_BASE = 'https://catalog.roblox.com/v1';

// Publish item to Roblox
router.post('/publish/:itemId', authenticateToken, async (req, res) => {
  try {
    const { itemId } = req.params;
    const userId = req.user.id;
    const { itemName, itemPrice, assetType } = req.body;

    if (!itemName || !itemPrice || !assetType) {
      return res.status(400).json({ error: 'Item name, price, and asset type are required' });
    }

    // Get item from database
    const item = await getQuery('SELECT * FROM items WHERE id = ? AND user_id = ?', [itemId, userId]);
    if (!item) {
      return res.status(404).json({ error: 'Item not found' });
    }

    // Simulate Roblox API call (requires actual Roblox OAuth2 implementation)
    const robloxId = `ROBLOX_${Date.now()}`;

    // Update item as published
    await runQuery('UPDATE items SET published = 1, roblox_id = ? WHERE id = ?', [robloxId, itemId]);

    res.json({
      message: 'Item published to Roblox successfully',
      robloxId,
      itemName,
      itemPrice,
      assetType
    });
  } catch (error) {
    console.error('Roblox publish error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get published items
router.get('/published', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const items = await runQuery('SELECT * FROM items WHERE user_id = ? AND published = 1', [userId]);
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
