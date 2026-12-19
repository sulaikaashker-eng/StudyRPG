import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, Bot } from 'lucide-react';

export default function AIHub() {
  const [activeAgent, setActiveAgent] = useState(null);
  const [message, setMessage] = useState('');
  const [reply, setReply] = useState('');
  const [loading, setLoading] = useState(false);

  const agents = [
    { id: 'planner', name: 'Planner Agent' },
    { id: 'quiz', name: 'Quiz Agent' },
    { id: 'exam', name: 'Exam Agent' }
  ];

  const sendMessage = async () => {
    if (!message) return;
    setLoading(true);
    setReply('');
    
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agent: activeAgent.id, message })
      });
      const data = await response.json();
      setReply(data.reply || data.error);
    } catch (e) {
      setReply('Failed to connect to AI service.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {!activeAgent ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {agents.map(agent => (
            <motion.button 
              key={agent.id} 
              whileHover={{ scale: 1.05 }} 
              onClick={() => setActiveAgent(agent)}
              className="bg-slate-900 p-8 rounded-xl border border-slate-700 text-left hover:border-indigo-500"
            >
              <Bot size={40} className="text-indigo-400 mb-4" />
              <h3 className="text-xl font-bold">{agent.name}</h3>
            </motion.button>
          ))}
        </div>
      ) : (
        <div className="bg-slate-900 p-6 rounded-xl border border-slate-700 space-y-4">
          <button onClick={() => setActiveAgent(null)} className="text-slate-400 hover:text-white">← Back</button>
          <h3 className="text-xl font-bold">{activeAgent.name}</h3>
          <textarea 
            className="w-full bg-slate-800 p-4 rounded-lg border border-slate-700" 
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Ask anything..."
          />
          <button onClick={sendMessage} className="bg-indigo-600 px-6 py-2 rounded-lg font-bold">
            {loading ? 'Thinking...' : 'Send'}
          </button>
          {reply && (
            <div className="p-4 bg-slate-800 rounded-lg whitespace-pre-wrap">{reply}</div>
          )}
        </div>
      )}
    </div>
  );
}
