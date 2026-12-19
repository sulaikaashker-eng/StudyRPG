import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutDashboard, Target, Clock, Bot, Users } from 'lucide-react';
import Dashboard from './components/Dashboard';
import QuestBoard from './components/QuestBoard';
import FocusTimer from './components/FocusTimer';
import AIHub from './components/AIHub';
import Multiplayer from './components/Multiplayer';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import { calculateLevelProgress } from './lib/gameLogic';

export default function App() {
  const [userState, setUserState] = useState(() => {
    const saved = localStorage.getItem('studyRPGState');
    return saved ? JSON.parse(saved) : { 
        level: 1, xp: 0, coins: 0, streak: 1, tasks: [], grade: '10', curriculum: 'CBSE' 
    };
  });
  const [activeTab, setActiveTab] = useState('dashboard');
  const [timerStatus, setTimerStatus] = useState('Idle');

  const getStatus = () => {
    if (activeTab === 'timer') return timerStatus;
    if (activeTab === 'multiplayer') return 'In Multiplayer';
    return 'Idle';
  };

  useEffect(() => {
    localStorage.setItem('studyRPGState', JSON.stringify(userState));
    
    // Sync to Supabase
    if (isSupabaseConfigured) {
      const username = localStorage.getItem('studyRPG_username');
      if (username) {
        supabase.from('profiles').upsert({ 
          username, level: userState.level, xp: userState.xp, 
          streak: userState.streak, coins: userState.coins 
        }, { onConflict: 'username' }).then(() => {});
      }
    }
  }, [userState]);

  const updateState = (newState) => setUserState(newState);

  const tabs = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'tasks', name: 'Quests', icon: Target },
    { id: 'timer', name: 'Focus', icon: Clock },
    { id: 'ai', name: 'AI Hub', icon: Bot },
    { id: 'multiplayer', name: 'Multiplayer', icon: Users },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white flex font-sans">
      <aside className="w-64 bg-slate-900 border-r border-slate-700/50 p-6 flex flex-col gap-8">
        <h1 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">StudyRPG</h1>
        <nav className="flex flex-col gap-2">
            {tabs.map(tab => (
                <button 
                    key={tab.id} 
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-3 p-4 rounded-xl font-bold transition-colors ${activeTab === tab.id ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
                >
                    <tab.icon size={22} />
                    {tab.name}
                </button>
            ))}
        </nav>
      </aside>

      <main className="flex-1 p-10 overflow-hidden">
        <header className="mb-8">
            <h2 className="text-4xl font-black capitalize tracking-tight">{activeTab}</h2>
        </header>
        
        <AnimatePresence mode="wait">
            <motion.div key={activeTab} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
                {activeTab === 'dashboard' && <Dashboard userState={userState} />}
                {activeTab === 'tasks' && <QuestBoard userState={userState} onUpdate={updateState} />}
                {activeTab === 'timer' && <FocusTimer onComplete={(xpGain) => {
                    const { newLevel, newXp, newCoins } = calculateLevelProgress(
                        userState.level, userState.xp, userState.coins, xpGain
                    );
                    updateState({...userState, xp: newXp, level: newLevel, coins: newCoins});
                }} setStatus={setTimerStatus} />}
                {activeTab === 'ai' && <AIHub />}
                {activeTab === 'multiplayer' && <Multiplayer userState={userState} currentStatus={getStatus()} />}
            </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
