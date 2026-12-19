import React from 'react';
import { motion } from 'framer-motion';
import { Award, Zap, Flame, Coins } from 'lucide-react';
import { getLevelProgress } from '../lib/gameLogic';

export default function Dashboard({ userState }) {
  const progress = getLevelProgress(userState.level, userState.xp || 0);

  const stats = [
    { label: 'Level', value: userState.level, icon: Award, color: 'bg-amber-100 text-amber-600' },
    { label: 'Total XP', value: `${progress.current.toLocaleString()} / ${progress.target.toLocaleString()}`, icon: Zap, color: 'bg-blue-100 text-blue-600' },
    { label: 'Streak', value: `${userState.streak ?? 0} Days`, icon: Flame, color: 'bg-orange-100 text-orange-600' },
    { label: 'Coins', value: userState.coins ?? 0, icon: Coins, color: 'bg-emerald-100 text-emerald-600' },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat, i) => (
          <motion.div key={i} whileHover={{ y: -2, boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1)' }} className="bg-card p-6 rounded-2xl border border-border flex items-center gap-4 shadow-sm">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.color}`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-text-secondary">{stat.label}</p>
              <p className="text-2xl font-bold text-text-primary">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="bg-card p-6 rounded-2xl border border-border shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-text-primary">Level {userState.level} Progress</h3>
          <span className="text-sm font-medium text-primary">{progress.percent.toFixed(1)}%</span>
        </div>
        <div className="h-3 bg-background rounded-full overflow-hidden border border-border">
          <motion.div className="h-full bg-primary rounded-full" initial={{ width: 0 }} animate={{ width: `${progress.percent}%` }} transition={{ duration: 0.8, ease: 'easeOut' }} />
        </div>
        <p className="mt-2 text-sm text-text-secondary text-right">{progress.current.toLocaleString()} / {progress.target.toLocaleString()} Total XP</p>
      </div>
    </motion.div>
  );
}
