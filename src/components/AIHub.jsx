import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Bot, ArrowLeft, Sparkles, BookOpen, FileText } from 'lucide-react';

export default function AIHub() {
  const [activeAgent, setActiveAgent] = useState(null);
  
  const [agentStates, setAgentStates] = useState({
    planner: { messages: [], input: '', loading: false },
    quiz:    { messages: [], input: '', loading: false },
    exam:    { messages: [], input: '', loading: false }
  });

  const agents = [
    { id: 'planner', name: 'Planner Agent', desc: 'Create structured study schedules, daily plans, and topic breakdowns.', icon: Sparkles, tint: 'bg-purple-100 text-purple-600' },
    { id: 'quiz', name: 'Quiz Agent', desc: 'Generate recall questions, MCQs, and interactive quizzes.', icon: BookOpen, tint: 'bg-emerald-100 text-emerald-600' },
    { id: 'exam', name: 'Exam Agent', desc: 'Get exam-style questions, revision notes, and preparation tips.', icon: FileText, tint: 'bg-blue-100 text-blue-600' },
  ];

  const currentState = activeAgent ? agentStates[activeAgent.id] : { messages: [], input: '', loading: false };

  const handleInputChange = (e) => {
    if (!activeAgent) return;
    setAgentStates(prev => ({
      ...prev,
      [activeAgent.id]: { ...prev[activeAgent.id], input: e.target.value }
    }));
  };

  // Simple Markdown renderer for basic formatting
  const renderContent = (text) => {
    if (!text) return <span />;
    // Split by lines, handle basic markdown
    const lines = text.split('\n');
    return (
      <div className="prose prose-slate max-w-none text-text-secondary">
        {lines.map((line, i) => {
          const trimmed = line.trim();
          if (trimmed.startsWith('### ')) return <h3 key={i} className="text-lg font-bold text-text-primary mt-4 mb-2">{trimmed.slice(4)}</h3>;
          if (trimmed.startsWith('## ')) return <h2 key={i} className="text-xl font-bold text-text-primary mt-4 mb-2">{trimmed.slice(3)}</h2>;
          if (trimmed.startsWith('# ')) return <h1 key={i} className="text-2xl font-bold text-text-primary mt-4 mb-2">{trimmed.slice(2)}</h1>;
          if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) return <li key={i} className="ml-6 list-disc my-1">{renderInline(trimmed.slice(2))}</li>;
          if (trimmed.match(/^\d+\. /)) return <li key={i} className="ml-6 list-decimal my-1">{renderInline(trimmed.replace(/^\d+\.\s/, ''))}</li>;
          if (trimmed === '') return <div key={i} className="h-4" />;
          return <p key={i} className="my-2">{renderInline(line)}</p>;
        })}
      </div>
    );
  };

  const renderInline = (text) => {
    // Handle **bold** and *italic*
    const parts = text.split(/(\*\*.*?\*\*|\*.*?\*)/);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>;
      if (part.startsWith('*') && part.endsWith('*')) return <em key={i}>{part.slice(1, -1)}</em>;
      return <span key={i}>{part}</span>;
    });
  };

  const sendMessage = async () => {
    if (!activeAgent) return;
    const agentId = activeAgent.id;
    const userMessage = agentStates[agentId].input.trim();
    if (!userMessage) return;

    const newUserMsg = { role: 'user', content: userMessage };

    setAgentStates(prev => ({
      ...prev,
      [agentId]: { ...prev[agentId], messages: [...prev[agentId].messages, newUserMsg], input: '', loading: true }
    }));

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agent: agentId, message: userMessage })
      });
      const data = await response.json();
      const aiMessage = { role: 'assistant', content: data.reply || data.error || 'Error: No response' };

      setAgentStates(prev => ({
        ...prev,
        [agentId]: { ...prev[agentId], messages: [...prev[agentId].messages, aiMessage], loading: false }
      }));
    } catch (e) {
      const errorMessage = { role: 'assistant', content: 'Failed to connect to AI service.' };
      setAgentStates(prev => ({
        ...prev,
        [agentId]: { ...prev[agentId], messages: [...prev[agentId].messages, errorMessage], loading: false }
      }));
    }
  };

  return (
    <div className="space-y-8">
      {!activeAgent ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {agents.map(agent => (
            <motion.button 
              key={agent.id} 
              whileHover={{ y: -4, boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }} 
              onClick={() => setActiveAgent(agent)}
              className="bg-card p-7 rounded-2xl border border-border text-left hover:border-primary/50 transition-all"
            >
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${agent.tint} mb-4`}>
                <agent.icon size={28} />
              </div>
              <h3 className="text-xl font-bold text-text-primary mb-2">{agent.name}</h3>
              <p className="text-text-secondary text-sm leading-relaxed">{agent.desc}</p>
            </motion.button>
          ))}
        </div>
      ) : (
        <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden flex flex-col h-[70vh]">
          <div className="p-4 border-b border-border flex justify-between items-center">
            <button onClick={() => setActiveAgent(null)} className="text-text-secondary hover:text-text-primary flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-background">
              <ArrowLeft size={16} /> Back
            </button>
            <h3 className="text-xl font-bold text-text-primary">{activeAgent.name}</h3>
            <div className="w-20" />
          </div>
          
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {currentState.messages.map((msg, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] ${msg.role === 'user' ? 'bg-primary text-white rounded-2xl rounded-br-none' : 'bg-background text-text-primary rounded-2xl rounded-bl-none border border-border'}`}>
                  <div className="p-4">
                    {msg.role === 'assistant' ? renderContent(msg.content) : <p className="whitespace-pre-wrap">{msg.content}</p>}
                  </div>
                </div>
              </motion.div>
            ))}
            {currentState.loading && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                <div className="bg-background p-4 rounded-2xl rounded-bl-none border border-border animate-pulse text-text-secondary">Thinking...</div>
              </motion.div>
            )}
          </div>
          
          <div className="p-4 border-t border-border bg-background/50">
            <div className="flex gap-3">
              <textarea 
                className="flex-1 bg-white border border-border rounded-xl px-4 py-3 resize-none h-20 text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                value={currentState.input}
                onChange={handleInputChange}
                placeholder="Ask a question..."
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }}}
              />
              <button 
                onClick={sendMessage} 
                disabled={currentState.loading || !currentState.input.trim()}
                className="bg-primary px-6 py-3 rounded-xl font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed self-end whitespace-nowrap"
              >
                {currentState.loading ? 'Sending...' : 'Send'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
