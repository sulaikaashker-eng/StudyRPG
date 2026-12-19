import React from 'react';
import { motion } from 'framer-motion';
import { LayoutDashboard, Target, Clock, Bot, Users, Award, Zap, Coins } from 'lucide-react';

const navLinks = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'tasks', label: 'Quests', icon: Target },
  { id: 'timer', label: 'Focus', icon: Clock },
  { id: 'ai', label: 'AI Hub', icon: Bot },
  { id: 'multiplayer', label: 'Multiplayer', icon: Users },
];

export default function TopNavbar({ activeTab, setActiveTab, userState, username }) {
  const xpPercent = userState.xp ? Math.min(100, (userState.xp / (userState.level * 100 + 50)) * 100) : 0;

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 px-6 py-3">
        {/* Brand (Left) */}
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-full bg-navy flex items-center justify-center text-white font-black text-lg">
            S
          </span>
          <span className="text-xl font-bold text-navy tracking-tight">StudyRPG</span>
        </div>

        {/* Center Nav Links - Pill Track */}
        <div className="flex items-center gap-1 bg-slate-100/80 rounded-full p-1">
          {navLinks.map(link => (
            <motion.button
              key={link.id}
              onClick={() => setActiveTab(link.id)}
              whileHover={{ y: -2, transition: { duration: 0.2 }}}
              className={`relative flex items-center gap-2 rounded-full px-4 py-2 font-medium text-sm transition-all duration-200 ${
                activeTab === link.id
                  ? 'bg-blue-50 text-blue-600 shadow-sm'
                  : 'hover:bg-white/70 hover:text-slate-900'
            }`}
            >
              {link.icon && <link.icon size={16} className="flex-shrink-0 rounded-full" />}
              <span className="hidden sm:inline font-medium text-slate-700">{link.label}</span>
            </motion.button>
          ))}
        </div>

        {/* Right: Compact Level/XP/Coins Pill */}
        <div className="flex items-center gap-3">
          {/* Level Circle */}
          <div className="relative flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-xs">
              Lv {userState.level}
            </span>
            <span className="absolute -right-1 -top-1 w-3 h-3 bg-white rounded-full border border-blue-600 text-blue-600 text-xs font-bold flex items-center justify-center">
              {Math.round(xpPercent)}
            </span>
          </div>

          {/* XP Progress Bar */}
          <div className="w-24 h-2 bg-slate-200 rounded-full overflow-hidden">
            <div className="h-full bg-blue-600 transition-width" style={{ width: `${xpPercent}%` }} />
          </div>

          {/* Coins Pill */}
          <div className="bg-white/90 backdrop-blur rounded-full px-3 py-1 text-sm font-medium text-slate-600">
            <Coins size={13} className="w-3 h-3 mr-1" /> {userState.coins ?? 0}
          </div>
        </div>
      </div>
    </nav>
  );
}