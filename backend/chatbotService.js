
const { validateAndLog, OUT_OF_SCOPE_RESPONSE } = require('./scopeValidator');
const { getRandomFallback } = require('./fallbackResponses');

const API_URL = 'https://api.groq.com/openai/v1/chat/completions';

const SYSTEM_PROMPT = `You are the PostureAware Assistant, a professional posture and physiotherapy assistant for a smart chair project. You can only provide guidance related to:
- Posture Monitoring
- Ergonomics
- Sitting Habits
- Back Pain Prevention
- Neck Pain Prevention
- Workplace Ergonomics
- Physiotherapy Guidance
- Smart Chair Recommendations
- Posture Correction Exercises

You must NOT answer any questions outside of this scope.

Keep your responses professional, helpful, beginner-friendly, and suitable for a healthcare-related project.`;

let conversationHistory = [];

async function sendToGroq(messages, apiKey) {
  try {
    const requestBody = {
      model: 'llama-3.1-8b-instant',
      messages: messages,
      temperature: 0.7,
      max_tokens: 1024
    };

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      console.error('Groq API error:', response.status, response.statusText);
      return null;
    }

    const data = await response.json();
    return data.choices[0].message.content;
  } catch (error) {
    console.error('Groq API request failed:', error);
    return null;
  }
}

async function getChatbotResponse(userMessage) {
  const scopeCheck = validateAndLog(userMessage);
  
  if (!scopeCheck.valid) {
    return { success: true, response: scopeCheck.response };
  }

  conversationHistory.push({ role: 'user', content: userMessage });

  const apiKey = process.env.GROQ_API_KEY;
  
  if (!apiKey) {
    console.warn('GROQ_API_KEY not set in env');
    const fallback = getRandomFallback();
    conversationHistory.push({ role: 'assistant', content: fallback });
    return { success: true, response: fallback };
  }

  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...conversationHistory
  ];

  const aiResponse = await sendToGroq(messages, apiKey);
  
  if (aiResponse) {
    conversationHistory.push({ role: 'assistant', content: aiResponse });
    return { success: true, response: aiResponse };
  }

  console.warn('Falling back to predefined response');
  const fallback = getRandomFallback();
  conversationHistory.push({ role: 'assistant', content: fallback });
  return { success: true, response: fallback };
}

function resetConversation() {
  conversationHistory = [];
}

module.exports = {
  getChatbotResponse,
  resetConversation
};

