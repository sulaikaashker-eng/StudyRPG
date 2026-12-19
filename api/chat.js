import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = (process.env.GEMINI_API_KEY || '').trim();
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

const systemInstructions = {
  planner: "You are a helpful study planner agent. Break topics into step-by-step daily study schedules and quests.",
  quiz: "You are a quiz generator agent. Create short interactive multiple-choice or recall questions with answers.",
  exam: "You are an exam prep agent. Give exam-style questions, tips, and structured revision notes."
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!genAI) {
    console.error('Missing GEMINI_API_KEY environment variable');
    return res.status(500).json({ error: 'Missing GEMINI_API_KEY' });
  }

  const { agent, message } = req.body;

  if (!agent || !systemInstructions[agent]) {
    return res.status(400).json({ error: 'Invalid agent' });
  }

  try {
    // Using a current stable model
    const model = genAI.getGenerativeModel({ 
        model: "gemini-3.5-flash-lite",
        systemInstruction: systemInstructions[agent]
    });

    const result = await model.generateContent(message);
    const reply = result.response.text();
    
    res.status(200).json({ reply });
  } catch (error) {
    // Log detailed error info for debugging
    console.error('Gemini API Error:', {
      status: error.status,
      statusText: error.statusText,
      message: error.message,
      stack: error.stack
    });

    // Return upstream status code if available, otherwise 500
    const statusCode = error.status || 500;
    const errorMessage = error.message || 'Failed to generate response';
    
    res.status(statusCode).json({ error: errorMessage });
  }
}
