const LLM_BASE_URL = import.meta.env.VITE_LLM_BASE_URL;
const LLM_API_KEY = import.meta.env.VITE_LLM_API_KEY;
const LLM_MODEL = import.meta.env.VITE_LLM_MODEL;

async function callLLM(prompt) {
  if (!LLM_API_KEY) return "AI Service Placeholder: " + prompt.substring(0, 50) + "...";
  
  const response = await fetch(`${LLM_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${LLM_API_KEY}`
    },
    body: JSON.stringify({
      model: LLM_MODEL,
      messages: [{ role: 'user', content: prompt }]
    })
  });
  const data = await response.json();
  return data.choices[0].message.content;
}

export const aiAgents = {
  planner: (curriculum) => callLLM(`Create a study roadmap for ${curriculum}.`),
  quiz: (chapter) => callLLM(`Generate a cheat sheet and 3 MCQ questions for ${chapter}.`),
  exam: (subject) => callLLM(`Generate a 3-hour exam paper for ${subject}.`)
};
