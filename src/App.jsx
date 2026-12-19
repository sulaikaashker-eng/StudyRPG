import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import TopNavbar from './components/TopNavbar';
import HeroBanner from './components/HeroBanner';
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
      level: 1, xp: 0, coins: 0, streak: 1, tasks: [], username: '', grade: '10', curriculum: 'CBSE'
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
  const handleNavigate = (tab) => setActiveTab(tab);

  // Emoji mapping for mobile nav
  const navEmojis = {
    dashboard: '📊',
    tasks: '🎯',
    timer: '⏱️',
    ai: '🤖',
    multiplayer: '👥'
  };

  // Mobile button labels
  const tabLabels = {
    dashboard: 'Dashboard',
    tasks: 'Quests',
    timer: 'Focus',
    ai: 'AI Hub',
    multiplayer: 'Multiplayer'
  };

  // Tab icons
  const tabIcons = {
    dashboard: 'Dashboard',
    tasks: 'Quests',
    timer: 'Focus',
    ai: 'AI Hub',
    multiplayer: 'Multiplayer'
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top Navbar */}
      <TopNavbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        userState={userState} 
        username={userState.username} 
      />

      {/* Mobile Bottom Nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-background border-t border-border z-40 dark:text-text-primary">
        <div className="grid grid-cols-5">
          {[
            { id: 'dashboard' },
            { id: 'tasks' },
            { id: 'timer' },
            { id: 'ai' },
            { id: 'multiplayer' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="py-2 flex flex-col items-center gap-1 transition-colors dark:text-text-primary"
            >
              <span className="text-xl">{navEmojis[tab.id]}</span>
              <span className="text-xs font-medium">{tabLabels[tab.id]}</span>
            </button>
          ))}
        </div>
      </div>

      <main className="flex-1 max-w-7xl mx-auto px-6 py-6 pb-20 md:pb-0">
        {/* Hero Banner - Only on Dashboard */}
        {activeTab === 'dashboard' && (
          <HeroBanner userState={userState} onNavigate={handleNavigate} />
        )}

        <div className="mt-6 md:mt-8 space-y-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'dashboard' && <Dashboard userState={userState} />}
              {activeTab === 'tasks' && <QuestBoard userState={userState} onUpdate={updateState} />}
              {activeTab === 'timer' && <FocusTimer onComplete={(xpGain) => {
                const { newLevel, newXp, newCoins } = calculateLevelProgress(
                  userState.level, userState.xp, userState.coins, xpGain
                );
                updateState({ ...userState, xp: newXp, level: newLevel, coins: newCoins });
              }} setStatus={setTimerStatus} />}
              {activeTab === 'ai' && <AIHub />}
              {activeTab === 'multiplayer' && <Multiplayer userState={userState} currentStatus={getStatus()} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}