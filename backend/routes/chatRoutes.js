
const express = require('express');
const router = express.Router();
const { getChatbotResponse } = require('../chatbotService');
const { getRandomFallback } = require('../fallbackResponses');

async function streamResponse(res, text) {
  res.setHeader('Content-Type', 'text/plain');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  for (const char of text) {
    res.write(char);
    await new Promise(resolve => setTimeout(resolve, 30));
  }

  res.end();
}

router.post('/', async (req, res) => {
  try {
    const { message } = req.body;
    console.log('Received chat request:', message);

    const result = await getChatbotResponse(message);
    console.log('Chatbot result:', result);

    await streamResponse(res, result.response);
  } catch (error) {
    console.error('Chat route error:', error);
    const fallback = getRandomFallback();
    await streamResponse(res, fallback);
  }
});

module.exports = router;

