const express = require('express');
const router = express.Router();
const { recommend, chat } = require('../controllers/aiController');

// POST /api/ai/recommend
router.post('/recommend', recommend);

// POST /api/ai/chat
router.post('/chat', chat);

module.exports = router;
