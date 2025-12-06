const generateText = require('../controllers/ai/generateText.controller');
const chatCompletion = require('../controllers/ai/chatCompletion.controller');
const summarizeContent = require('../controllers/ai/summarizeContent.controller');
const analyzeText = require('../controllers/ai/analyzeText.controller');
const streamText = require('../controllers/ai/streamText.controller');

const router = require('express').Router();

// Generate text from prompt
router.route('/generate').post(generateText);

// Chat completion with conversation history
router.route('/chat').post(chatCompletion);

// Summarize content
router.route('/summarize').post(summarizeContent);

// Analyze and classify text
router.route('/analyze').post(analyzeText);

// Stream text generation (Server-Sent Events)
router.route('/stream').post(streamText);

module.exports = router;
