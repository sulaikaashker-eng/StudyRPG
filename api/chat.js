import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

const systemInstructions = {
  planner: "You are a helpful study planner agent. Break topics into step-by-step daily study schedules and quests.",
  quiz: "You are a quiz generator agent. Create short interactive multiple-choice or recall questions with answers.",
  exam: "You are an exam prep agent. Give exam-style questions, tips, and structured revision notes."
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { agent, message } = req.body;

  if (!agent || !systemInstructions[agent]) {
    return res.status(400).json({ error: 'Invalid agent' });
  }

  try {
    const model = genAI.getGenerativeModel({ 
        model: "gemini-1.5-flash",
        systemInstruction: systemInstructions[agent]
    });

    const result = await model.generateContent(message);
    const reply = result.response.text();
    
    res.status(200).json({ reply });
  } catch (error) {
    console.error('AI Error:', error);
    res.status(500).json({ error: 'Failed to generate response' });
  }
}
