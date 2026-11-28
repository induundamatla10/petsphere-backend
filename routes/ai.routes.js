const express = require('express');
const router = express.Router();
const Groq = require('groq-sdk');

const client = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

router.post('/chat', async (req, res) => {
  try {
    const { message, conversationHistory = [] } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const messages = [
      {
        role: 'system',
        content: 'You are a helpful AI assistant for PetSphere. Help users with pet health, adoption advice, nutrition, and animal care questions.',
      },
      ...conversationHistory,
      {
        role: 'user',
        content: message,
      },
    ];

    const response = await client.chat.completions.create({
      model: 'qwen/qwen3.8-27b',
      messages: messages,
      max_tokens: 1024,
      temperature: 0.7,
    });

    const reply = response.choices[0]?.message?.content;
    res.json({ reply });

  } catch (error) {
    console.error('Groq error:', error.message);
    res.status(500).json({ error: 'AI service error: ' + error.message });
  }
});

module.exports = router;