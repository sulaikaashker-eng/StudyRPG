import React from 'react';
import { motion } from 'framer-motion';
import { Award, Zap, Flame, Coins } from 'lucide-react';
import { getLevelProgress } from '../lib/gameLogic';

export default function Dashboard({ userState }) {
  const progress = getLevelProgress(userState.level, userState.xp || 0);

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Level', value: userState.level, icon: Award, color: 'text-yellow-400' },
          { label: 'Total XP', value: `${progress.current} / ${progress.target}`, icon: Zap, color: 'text-blue-400' },
          { label: 'Streak', value: `${userState.streak ?? 0} Days`, icon: Flame, color: 'text-orange-500' },
          { label: 'Coins', value: userState.coins ?? 0, icon: Coins, color: 'text-emerald-400' },
        ].map((stat, i) => (
          <motion.div key={i} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="bg-slate-900/50 backdrop-blur-md p-4 rounded-xl border border-slate-700/50 flex items-center gap-4 shadow-lg">
            <stat.icon className={`w-8 h-8 ${stat.color}`} />
            <div>
              <p className="text-slate-400 text-xs uppercase tracking-wider">{stat.label}</p>
              <p className="text-xl font-bold">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="bg-slate-900/50 backdrop-blur-md p-6 rounded-xl border border-slate-700/50">
        <h3 className="text-lg font-semibold mb-2 text-slate-300">Level {userState.level} Progress</h3>
        <div className="h-4 bg-slate-950 rounded-full overflow-hidden border border-slate-700/50">
          <motion.div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500" initial={{ width: 0 }} animate={{ width: `${progress.percent}%` }} transition={{ duration: 0.8 }} />
        </div>
        <p className="mt-1 text-xs text-slate-500 text-right">{progress.current} / {progress.target} Total XP</p>
      </div>
    </motion.div>
  );
}
