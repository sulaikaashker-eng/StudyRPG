import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, Bot, ArrowLeft } from 'lucide-react';

export default function AIHub() {
  const [activeAgent, setActiveAgent] = useState(null);
  
  // Per-agent state: { planner: { messages: [], input: '' }, quiz: {...}, exam: {...} }
  const [agentStates, setAgentStates] = useState({
    planner: { messages: [], input: '' },
    quiz: { messages: [], input: '' },
    exam: { messages: [], input: '' }
  });
  
  const [loading, setLoading] = useState(false);

  const agents = [
    { id: 'planner', name: 'Planner Agent' },
    { id: 'quiz', name: 'Quiz Agent' },
    { id: 'exam', name: 'Exam Agent' }
  ];

  const currentState = activeAgent ? agentStates[activeAgent.id] : { messages: [], input: '' };

  const handleInputChange = (e) => {
    if (!activeAgent) return;
    setAgentStates(prev => ({
      ...prev,
      [activeAgent.id]: { ...prev[activeAgent.id], input: e.target.value }
    }));
  };

  const sendMessage = async () => {
    if (!activeAgent || !currentState.input.trim()) return;
    
    const userMessage = currentState.input;
    const newUserMsg = { role: 'user', content: userMessage };
    
    // Optimistic update: add user message immediately
    setAgentStates(prev => ({
      ...prev,
      [activeAgent.id]: { 
        ...prev[activeAgent.id], 
        messages: [...prev[activeAgent.id].messages, newUserMsg],
        input: ''
      }
    }));
    
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agent: activeAgent.id, message: userMessage })
      });
      const data = await response.json();
      
      const aiMessage = { role: 'assistant', content: data.reply || data.error || 'Error: No response' };
      
      setAgentStates(prev => ({
        ...prev,
        [activeAgent.id]: { 
          ...prev[activeAgent.id], 
          messages: [...prev[activeAgent.id].messages, aiMessage]
        }
      }));
    } catch (e) {
      const errorMessage = { role: 'assistant', content: 'Failed to connect to AI service.' };
      setAgentStates(prev => ({
        ...prev,
        [activeAgent.id]: { 
          ...prev[activeAgent.id], 
          messages: [...prev[activeAgent.id].messages, errorMessage]
        }
      }));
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
        <div className="bg-slate-900 p-6 rounded-xl border border-slate-700 space-y-4 flex flex-col h-[60vh]">
          <div className="flex justify-between items-center">
            <button onClick={() => setActiveAgent(null)} className="text-slate-400 hover:text-white flex items-center gap-1">
              <ArrowLeft size={16} /> Back
            </button>
            <h3 className="text-xl font-bold">{activeAgent.name}</h3>
            <div className="w-20" /> {/* Spacer for centering */}
          </div>
          
          <div className="flex-1 overflow-y-auto space-y-3 pr-2">
            {currentState.messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-3 rounded-xl ${msg.role === 'user' ? 'bg-indigo-600 text-white rounded-br-none' : 'bg-slate-800 text-slate-100 rounded-bl-none'}`}>
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-slate-800 p-3 rounded-xl rounded-bl-none animate-pulse">Thinking...</div>
              </div>
            )}
          </div>
          
          <div className="flex gap-2 border-t border-slate-700 pt-4">
            <textarea 
              className="flex-1 bg-slate-800 p-3 rounded-lg border border-slate-700 resize-none h-20" 
              value={currentState.input}
              onChange={handleInputChange}
              placeholder="Ask anything..."
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }}}
            />
            <button 
              onClick={sendMessage} 
              disabled={loading || !currentState.input.trim()}
              className="bg-indigo-600 px-6 py-2 rounded-lg font-bold hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed self-end"
            >
              {loading ? 'Sending...' : 'Send'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
