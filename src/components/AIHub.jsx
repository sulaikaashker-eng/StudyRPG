import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Bot, ArrowLeft, Sparkles, BookOpen, FileText, ArrowRight } from 'lucide-react';

const agentDetails = {
  planner: {
    name: 'Planner Agent',
    desc: 'Create structured study schedules, daily plans, and topic breakdowns tailored to your curriculum.',
    icon: Sparkles,
    tint: 'bg-blue-50 text-blue-600',
    badge: 'Study Plan',
    badgeColor: 'bg-blue-100 text-blue-600',
  },
  quiz: {
    name: 'Quiz Agent',
    desc: 'Generate recall questions, MCQs, and interactive quizzes with instant feedback and explanations.',
    icon: BookOpen,
    tint: 'bg-green-50 text-green-600',
    badge: 'Practice',
    badgeColor: 'bg-green-100 text-green-600',
  },
  exam: {
    name: 'Exam Agent',
    desc: 'Get exam-style questions, revision notes, and preparation tips for board & competitive exams.',
    icon: FileText,
    tint: 'bg-indigo-50 text-indigo-600',
    badge: 'Board Prep',
    badgeColor: 'bg-indigo-100 text-indigo-600',
  },
};

// Helper to render chemical formulas and subscripts cleanly
const renderMath = (text) => {
  if (!text) return '';
  // Replace $C_3$ / $CO_2$ patterns with span elements
  return text.replace(/\$([A-Za-z0-9_]+)_([A-Za-z0-9]+)\$/g, (match, element, subscript) => {
    return `<span class="relative inline-block"><span class="block">${element}</span><span class="absolute bottom--0.5 left:0 text-xs text-muted">${subscript}</span></span>`;
  });
};

export default function AIHub() {
  const [activeAgent, setActiveAgent] = useState(null);
  
  const [agentStates, setAgentStates] = useState({
    planner: { messages: [], input: '', loading: false },
    quiz: { messages: [], input: '', loading: false },
    exam: { messages: [], input: '', loading: false }
  });

  const agents = ['planner', 'quiz', 'exam'];

  const currentState = activeAgent ? agentStates[activeAgent] : { messages: [], input: '', loading: false };
  const agentInfo = activeAgent ? agentDetails[activeAgent] : null;

  const handleInputChange = (e) => {
    if (!activeAgent) return;
    setAgentStates(prev => ({
      ...prev,
      [activeAgent]: { ...prev[activeAgent], input: e.target.value }
    }));
  };

  const renderContent = (text) => {
    if (!text) return <span />;
    const lines = text.split('\n');
    return (
      <div className="prose prose-slate max-w-none bg-white dark:bg-slate-900 dark:text-text-primary">
        {lines.map((line, i) => {
          const trimmed = line.trim();
          if (trimmed.startsWith('### ')) return <h3 key={i} className="text-lg font-bold text-navy dark:text-text-primary mt-4 mb-2">{trimmed.slice(4)}</h3>;
          if (trimmed.startsWith('## ')) return <h2 key={i} className="text-xl font-bold text-navy dark:text-text-primary mt-4 mb-2">{trimmed.slice(3)}</h2>;
          if (trimmed.startsWith('# ')) return <h1 key={i} className="text-2xl font-bold text-navy dark:text-text-primary mt-4 mb-2">{trimmed.slice(2)}</h1>;
          if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) return <li key={i} className="ml-6 list-disc my-1 dark:text-text-primary">{renderInline(trimmed.slice(2))}</li>;
          if (trimmed.match(/^\d+\. /)) return <li key={i} className="ml-6 list-decimal my-1 dark:text-text-primary">{renderInline(trimmed.replace(/^\d+\.\s/, ''))}</li>;
          if (trimmed === '') return <div key={i} className="h-4" />;
          
          // Render with math support
          const processed = renderMath(trimmed);
          return <p key={i} className="my-2 dark:text-text-primary" dangerouslySetInnerHTML={{ __html: processed }} />;
        })}
      </div>
    );
  };

  const renderInline = (text) => {
    const parts = text.split(/(\*\*.*?\*\*|\*.*?\*)/);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>;
      if (part.startsWith('*') && part.endsWith('*')) return <em key={i}>{part.slice(1, -1)}</em>;
      return <span key={i}>{part}</span>;
    });
  };

  const sendMessage = async () => {
    if (!activeAgent) return;
    const agentId = activeAgent;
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

  const AgentSelectionCard = ({ agent, isSelected }) => {
    const info = agentDetails[agent];
    return (
      <motion.button
        key={agent}
        whileHover={{ y: -4, boxShadow: 'card-hover' }}
        onClick={() => setActiveAgent(agent)}
        className={`relative bg-white rounded-card border border-border shadow-sm dark:bg-slate-900 dark:text-text-primary flex flex-col h-full transition-all ${
          isSelected ? 'border-primary ring-2 ring-primary/20' : ''
        }`}
      >
        {isSelected && <div className="absolute inset-0 bg-primary/5 rounded-xl pointer-events-none" />}
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${info.tint} mb-4`}>
          <info.icon size={24} />
        </div>
        <div className="flex items-center gap-2 mb-2">
          <h3 className="text-lg font-bold text-navy dark:text-text-primary">{info.name}</h3>
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${info.badgeColor}`}>{info.badge}</span>
        </div>
        <p className="text-secondary text-sm leading-relaxed flex-1 mb-4 dark:text-text-primary">{info.desc}</p>
        <div className="flex items-center justify-between pt-3 border-t border-border dark:border-slate-800">
          <span className="text-sm font-medium text-primary flex items-center gap-1">
            Open Agent <ArrowRight size={14} />
          </span>
        </div>
      </motion.button>
    );
  };

  return (
    <div className="space-y-6">
      {!activeAgent ? (
        <div>
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-navy">AI Study Hub</h2>
            <p className="text-secondary mt-1">Choose an agent to get personalized study assistance</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {agents.map(agent => (
              <AgentSelectionCard agent={agent} isSelected={false} />
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[270px_minmax(0,1fr)] gap-5 items-start min-h-[600px] max-h-[760px] overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {/* Left Sidebar */}
          <div className="w-72 shrink-0 overflow-y-auto border-r border-slate-200 p-5">
            <button onClick={() => setActiveAgent(null)} className="mb-4 text-secondary hover:text-primary flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-primaryLight transition-colors">
              <ArrowLeft size={18} /> Back
              <span className="font-medium">Back to Agents</span>
            </button>
            
            <div className="mb-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${agentInfo.tint} mb-3`}>
                <agentInfo.icon size={28} />
              </div>
              <h3 className="text-xl font-bold text-navy">{agentInfo.name}</h3>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${agentInfo.badgeColor}`}>{agentInfo.badge}</span>
            </div>
            
            <p className="text-secondary text-sm leading-relaxed mb-4">{agentInfo.desc}</p>
            
            <div className="mb-4">
              <h4 className="text-sm font-medium text-primary mb-2">TRY ASKING</h4>
              <div className="flex flex-wrap gap-2">
                <button className="px-3 py-1.5 rounded-xl border border-border bg-primaryLight text-primary text-xs font-medium hover:bg-primary/10 transition-all">
                  Create a study schedule for CBSE Chemistry
                </button>
                <button className="px-3 py-1.5 rounded-xl border border-border bg-primaryLight text-primary text-xs font-medium hover:bg-primary/10 transition-all">
                  Generate 5 MCQ questions from Chapter 3
                </button>
                <button className="px-3 py-1.5 rounded-xl border border-border bg-primaryLight text-primary text-xs font-medium hover:bg-primary/10 transition-all">
                  Explain chemical bonding concepts
                </button>
              </div>
            </div>
          </div>

          {/* Right chat pane */}
          <div className="flex flex-col overflow-hidden">
            {/* Top header */}
            <div className="shrink-0 flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-white">
              <div>
                <h3 className="text-xl font-bold text-navy">{agentInfo.name}</h3>
              </div>
              <button className="text-secondary hover:text-primary text-sm">Clear chat</button>
            </div>

            {/* Messages area */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {currentState.messages.length === 0 && (
                <div className="text-center text-gray-500 py-8">
                  <div className="w-12 h-12 mx-auto mb-3 opacity-50">
                    <BookOpen className="w-6 h-6 text-gray-300" />
                  </div>
                  <p className="font-medium text-navy">No messages yet</p>
                  <p className="text-xs text-gray-400">Start by asking a question</p>
                </div>
              )}
              {currentState.messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} mb-4`}
                >
                  <div className={`max-w-[85%] ${msg.role === 'user' ? 'bg-primary text-white rounded-2xl rounded-br-none' : 'bg-background text-navy rounded-2xl rounded-bl-none border border-border'}`}>
                    <div className="p-4">
                      {msg.role === 'assistant' ? (
                        <div dangerouslySetInnerHTML={{ __html: renderContent(msg.content) }} />
                      ) : (
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Composer */}
            <div className="shrink-0 border-t border-slate-200 p-4 bg-white">
              <div className="flex gap-3">
                <textarea
                  className="flex-1 bg-white border border-border rounded-xl px-4 py-3 resize-none h-20 text-primary placeholder-secondary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  value={currentState.input}
                  onChange={handleInputChange}
                  placeholder="Ask a question..."
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                />
                <button
                  onClick={sendMessage}
                  disabled={currentState.loading || !currentState.input.trim()}
                  className="bg-primary px-6 py-3 rounded-xl font-semibold hover:bg-primary-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed self-end whitespace-nowrap"
                >
                  {currentState.loading ? 'Sending...' : 'Send'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}