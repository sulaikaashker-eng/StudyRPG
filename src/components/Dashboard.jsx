import React from 'react';
import { motion } from 'framer-motion';
import { Award, Zap, Flame, Coins, Target, Clock, Bot, Shield, TrendingUp } from 'lucide-react';
import { getLevelProgress } from '../lib/gameLogic';

export default function Dashboard({ userState }) {
  const progress = getLevelProgress(userState.level, userState.xp || 0);

  // Stat cards data
  const stats = [
    {
      label: 'Level',
      value: userState.level,
      icon: Award,
      trend: `Progress: ${progress.percent.toFixed(1)}%`,
      bg: 'bg-primaryLight',
      color: 'text-primary',
    },
    {
      label: 'Total XP',
      value: `${progress.current.toLocaleString()} / ${progress.target.toLocaleString()}`,
      icon: Zap,
      trend: `${progress.current >= progress.target ? 'Level Up!' : 'Keep studying'}`,
      bg: 'bg-primaryLight',
      color: 'text-primary',
    },
    {
      label: 'Streak',
      value: `${userState.streak ?? 0} Days`,
      icon: Flame,
      trend: 'Keep it going!',
      bg: 'bg-warningLight',
      color: 'text-warning',
    },
    {
      label: 'Coins',
      value: userState.coins ?? 0,
      icon: Coins,
      trend: '10 per level up',
      bg: 'bg-successLight',
      color: 'text-success',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="dark:bg-gradient-to-r dark:from-primary-light dark:via-white dark:to-secondary-light relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary-light via-white to-white p-6 md:p-8 border border-border"
    >
      {/* Stat Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            whileHover={{ y: -2, boxShadow: 'card-hover' }}
            className={`bg-white p-5 rounded-card border border-border shadow-sm flex items-start gap-4 transition-all bg-background dark:bg-slate-900 dark:border-border dark:text-text-primary`}
          >
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${stat.bg}`}>
              <stat.icon className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-secondary dark:text-text-muted">{stat.label}</p>
              <p className="text-2xl font-bold text-navy dark:text-text-primary mt-1">{stat.value}</p>
              <p className="text-xs text-muted-rose dark:text-text-muted mt-1">{stat.trend}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Progress Section */}
      <motion.div
        whileHover={{ y: -2, boxShadow: 'card-hover' }}
        className="dark:bg-slate-900 dark:border-slate-800"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
          <div>
            <h3 className="text-lg font-semibold text-navy dark:text-text-primary">Level {userState.level} Progress</h3>
            <p className="text-sm text-secondary dark:text-text-muted">Complete quests and focus sessions to advance</p>
          </div>
          <div className="flex items-center gap-4 sm:ml-auto">
            <span className="text-sm font-semibold text-primary">
              {progress.percent.toFixed(1)}%
            </span>
            <span className="text-sm text-secondary">
              {progress.current.toLocaleString()} / {progress.target.toLocaleString()} XP
            </span>
          </div>
        </div>
        <div className="h-4 bg-primaryLight rounded-full overflow-hidden border border-border dark:bg-slate-800 dark:border-slate-600">
          <motion.div
            className="h-full bg-primary rounded-full"
            animate={{ width: `${progress.percent}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />
        </div>
      </motion.div>

      {/* Quick Actions / Bottom Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Today's Quests Card */}
        <motion.div
          whileHover={{ y: -2, boxShadow: 'card-hover' }}
          className="bg-white rounded-card border border-border shadow-sm p-5 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold text-navy">Today's Quests</h3>
            <Target size={18} className="text-primary" />
          </div>
          <p className="text-sm text-secondary">Add a study task (+10 XP)</p>
        </motion.div>

        {/* Focus Timer Card */}
        <motion.div
          whileHover={{ y: -2, boxShadow: 'card-hover' }}
          className="bg-white rounded-card border border-border shadow-sm p-5 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold text-navy">Focus Timer</h3>
            <Clock size={18} className="text-primary" />
          </div>
          <p className="text-sm text-secondary">Start a timed study block</p>
        </motion.div>

        {/* AI Hub Quick Card */}
        <motion.div
          whileHover={{ y: -2, boxShadow: 'card-hover' }}
          className="bg-white rounded-card border border-border shadow-sm p-5 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold text-navy">AI Hub</h3>
            <Bot size={18} className="text-primary" />
          </div>
          <p className="text-sm text-secondary">Get study plans & quizzes</p>
        </motion.div>
      </div>
    </motion.div>
  );
}