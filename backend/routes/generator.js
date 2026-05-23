const express = require('express');
const axios = require('axios');
const { authenticateToken } = require('../middleware/auth');
const { runQuery, allQuery } = require('../db/database');

const router = express.Router();

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

// Generate item design using AI
router.post('/generate', authenticateToken, async (req, res) => {
  try {
    const { prompt, itemType, imageUrl } = req.body;
    const userId = req.user.id;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    // Call OpenRouter API
    const aiPrompt = `You are an expert Roblox clothing designer. Create a detailed description for a ${itemType || 'clothing item'} based on: ${prompt}. Include texture details, colors, and design elements suitable for Roblox.`;

    const response = await axios.post(
      OPENROUTER_API_URL,
      {
        model: 'openrouter/auto',
        messages: [
          {
            role: 'user',
            content: aiPrompt
          }
        ],
        temperature: 0.7,
        max_tokens: 500
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'HTTP-Referer': process.env.OPENROUTER_SITE_URL,
          'X-Title': process.env.OPENROUTER_SITE_NAME
        }
      }
    );

    const description = response.data.choices[0].message.content;

    // Save to database
    const result = await runQuery(
      'INSERT INTO items (user_id, name, description, image_url, item_type, ai_prompt) VALUES (?, ?, ?, ?, ?, ?)',
      [userId, `${itemType || 'Item'} #${Date.now()}`, description, imageUrl, itemType, prompt]
    );

    res.json({
      id: result.id,
      prompt,
      description,
      itemType,
      imageUrl,
      message: 'Item generated successfully'
    });
  } catch (error) {
    console.error('Generation error:', error.response?.data || error.message);
    res.status(500).json({ error: 'Failed to generate item', details: error.message });
  }
});

// Get user's items
router.get('/items', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const items = await allQuery('SELECT * FROM items WHERE user_id = ? ORDER BY created_at DESC', [userId]);
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single item
router.get('/items/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const item = await runQuery('SELECT * FROM items WHERE id = ? AND user_id = ?', [id, userId]);
    if (!item) return res.status(404).json({ error: 'Item not found' });
    res.json(item);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
