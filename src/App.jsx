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
    <div className="min-h-screen bg-background text-text-primary flex">
      <aside className="w-72 bg-card border-r border-border flex flex-col hidden lg:flex">
        <div className="p-6 border-b border-border">
          <h1 className="text-2xl font-bold text-primary flex items-center gap-2">
            <span className="w-8 h-8 bg-primary rounded-xl flex items-center justify-center text-white font-black text-xl">S</span>
            StudyRPG
          </h1>
        </div>
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {tabs.map(tab => (
                <button 
                    key={tab.id} 
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl font-medium transition-all duration-200 ${
                        activeTab === tab.id 
                        ? 'bg-primary-light text-primary shadow-sm' 
                        : 'text-text-secondary hover:bg-background hover:text-text-primary'
                    }`}
                >
                    <tab.icon size={22} className="flex-shrink-0" />
                    {tab.name}
                </button>
            ))}
        </nav>
        <div className="p-4 border-t border-border">
            <div className="text-xs text-text-secondary px-2">EdTech Portal v1.0</div>
        </div>
      </aside>

      {/* Mobile Bottom Nav */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border z-50">
        <div className="grid grid-cols-5">
            {tabs.map(tab => (
                <button 
                    key={tab.id} 
                    onClick={() => setActiveTab(tab.id)}
                    className={`py-2 flex flex-col items-center gap-1 transition-colors ${
                        activeTab === tab.id ? 'text-primary' : 'text-text-secondary'
                    }`}
                >
                    <tab.icon size={24} />
                    <span className="text-xs">{tab.name}</span>
                </button>
            ))}
        </div>
      </div>

      <main className="flex-1 p-6 lg:p-10 overflow-auto pb-20 lg:pb-0">
        <header className="mb-8">
            <h2 className="text-3xl font-bold text-text-primary capitalize tracking-tight">{activeTab}</h2>
            <p className="text-text-secondary mt-1">Manage your study progress and achieve your goals.</p>
        </header>
        
        <AnimatePresence mode="wait">
            <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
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
