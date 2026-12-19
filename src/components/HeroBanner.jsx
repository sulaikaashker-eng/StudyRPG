import React from 'react';
import { motion } from 'framer-motion';
import { Award, Zap, Flame, Coins, Play, Target } from 'lucide-react';

const StatPill = ({ icon: Icon, label, value, color, bgColor }) => (
  <motion.div 
    whileHover={{ scale: 1.02 }} 
    className={`px-4 py-3 rounded-xl bg-white/70 backdrop-blur-sm border border-border/50 flex items-center gap-2 ${bgColor} dark:bg-slate-900/80 dark:border-slate-800/50`}
  >
    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color}`}>
      <Icon size={16} />
    </div>
    <div>
      <p className="text-xs font-medium text-text-secondary">{label}</p>
      <p className="text-base font-bold text-navy">{value}</p>
    </div>
  </motion.div>
);

export default function HeroBanner({ userState, onNavigate }) {
  const progress = userState.xp ? Math.min(100, (userState.xp / (userState.level * 100 + 50)) * 100) : 0;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} 
      animate={{ opacity: 1, y: 0 }} 
      className="dark:bg-gradient-to-r dark:from-primary-light dark:via-white dark:to-secondary-light relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary-light via-white to-white p-6 md:p-8 border border-border dark:text-text-primary"
    >
      {/* Subtle decorative elements */}
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary/10 rounded-full blur-3xl" />
      <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-success/10 rounded-full blur-3xl" />

      <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
        {/* Content */}
        <div className="flex-1 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-light text-primary text-xs font-semibold mb-4">
            <span className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
            New Study Session Ready
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-navy dark:text-text-primary leading-tight mb-3">
            Master Your Curriculum, <span className="text-primary">One Quest at a Time</span>
          </h1>
          <p className="text-text-secondary text-base md:text-lg dark:text-text-primary mb-6 max-w-md">
            Structured study plans, focused sessions, and AI-powered guidance to ace your exams.
          </p>
          
          <div className="flex flex-wrap gap-3">
            <button 
              onClick={() => onNavigate('timer')}
              className="group px-6 py-3 bg-primary text-white rounded-xl font-semibold shadow-sm hover:bg-primary-hover transition-all flex items-center gap-2"
            >
              <Play size={18} /> Start Focus Session
            </button>
            <button 
              onClick={() => onNavigate('tasks')}
              className="px-6 py-3 bg-white text-text-primary border border-border rounded-xl font-semibold hover:bg-background hover:border-primary transition-all flex items-center gap-2"
            >
              <Target size={18} /> View Quests
            </button>
          </div>
        </div>

        {/* Compact Stat Pills */}
        <div className="flex flex-wrap items-center gap-3 md:justify-end shrink-0">
          <StatPill 
            icon={Award} label="Level" value={userState.level} 
            color="bg-primary-light text-primary" bgColor="border-primary/20"
          />
          <StatPill 
            icon={Zap} label="XP" value={`${progress.toFixed(0)}%`} 
            color="bg-primary-light text-primary" bgColor=""
          />
          <StatPill 
            icon={Flame} label="Streak" value={`${userState.streak ?? 0}d`} 
            color="bg-warning-light text-warning" bgColor=""
          />
          <StatPill 
            icon={Coins} label="Coins" value={userState.coins ?? 0} 
            color="bg-success-light text-success" bgColor=""
          />
        </div>
      </div>
    </motion.div>
  );
}
