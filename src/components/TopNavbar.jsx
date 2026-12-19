import React from 'react';
import { motion } from 'framer-motion';
import { LayoutDashboard, Target, Clock, Bot, Users, Award, Zap, Coins } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const navLinks = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'tasks', label: 'Quests', icon: Target },
  { id: 'timer', label: 'Focus', icon: Clock },
  { id: 'ai', label: 'AI Hub', icon: Bot },
  { id: 'multiplayer', label: 'Multiplayer', icon: Users },
];

export default function TopNavbar({ activeTab, setActiveTab, userState, username }) {
  const xpPercent = userState.xp ? Math.min(100, (userState.xp / (userState.level * 100 + 50)) * 100) : 0;
  const { theme } = useTheme();

  return (
    <nav className="sticky top-0 z-50 bg-white dark:bg-slate-950/90 backdrop-blur border-b border-border">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 px-6 py-3">
        {/* Brand (Left) */}
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-full bg-navy flex items-center justify-center text-white font-black text-lg">
            S
          </span>
          <span className="text-xl font-bold text-navy dark:text-slate-100 tracking-tight">StudyRPG</span>
        </div>

        {/* Center Nav Links - Pill Track */}
        <div className="flex items-center gap-1 bg-slate-100/80 rounded-full p-1 dark:bg-slate-900/80">
          {navLinks.map(link => (
            <motion.button
              key={link.id}
              onClick={() => setActiveTab(link.id)}
              whileHover={{ y: -2, transition: { duration: 0.2 }}}
              className={`relative flex items-center gap-2 rounded-full px-4 py-2 font-medium text-sm transition-all duration-200 ${
                activeTab === link.id
                  ? 'bg-blue-50 text-blue-600 shadow-sm dark:bg-blue-900/50 dark:text-blue-400'
                  : 'hover:bg-white/70 hover:text-slate-900 dark:hover:bg-white/50 dark:hover:text-slate-100'
            }`}
            >
              {link.icon && <link.icon size={16} className="flex-shrink-0 rounded-full" />}
              <span className="hidden sm:inline font-medium text-slate-700 dark:text-slate-300">{link.label}</span>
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
            <span className="absolute -right-1 -top-1 w-3 h-3 bg-white dark:bg-slate-900 rounded-full border border-blue-600 text-blue-600 text-xs font-bold flex items-center justify-center">
              {Math.round(xpPercent)}
            </span>
          </div>

          {/* XP Progress Bar */}
          <div className="w-24 h-2 bg-slate-200 rounded-full overflow-hidden dark:border-slate-800">
            <div className="h-full bg-blue-600 transition-width" style={{ width: `${xpPercent}%` }} />
          </div>

          {/* Coins Pill */}
          <div className="bg-white dark:bg-slate-900/90 backdrop-blur rounded-full px-3 py-1 text-sm font-medium text-slate-600 dark:text-slate-400">
            <Coins size={13} className="w-3 h-3 mr-1" /> {userState.coins ?? 0}
          </div>

          {/* Theme Toggle */}
          <button
            aria-label="Toggle color theme"
            onClick={() => useTheme().toggleTheme()}
            className="flex items-center gap-2 p-2 rounded-lg shrink-0 w-9 h-9 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
          >
            <svg
              className={`w-4 h-4 text-slate-900 dark:hidden dark:block`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {theme === 'dark' ? (
                <path d="M20.845 15.193a2.5 2.5 0 0 1-1.58.198 11.5 11.5 0 0 0-6.473-.658c-.33-.146-.682-.198-1.033-.198-.314 0-.654.04-.992.117a11.52 11.52 0 0 0-6.657 2.513 2.5 2.5 0 0 1-1.997-1.005c-.31-.316-.55.65-.55 1.058a9.5 9.5 0 0 0 4.065 6.898l.027.014a2.5 2.5 0 0 1 1.485.363 9.5 9.5 0 0 0 6.78 2.281 9.5 9.5 0 0 0 2.227-6.768 9.5 9.5 0 0 0-6.867-2.361 2.5 2.5 0 0 1-1.028-2.093 11.5 11.5 0 0 0-6.392.719 2.5 2.5 0 0 1-1.57-.208m-11.268.958c.053.208.078.426.078.653s-.025.445-.078.653a9.5 9.5 0 0 1-4.066 6.898l-.027.014a2.5 2.5 0 0 1-1.485.363 9.5 9.5 0 0 0-6.78 2.281 9.5 9.5 0 0 0-2.227-6.768 9.5 9.5 0 0 0-6.867 2.361 2.5 2.5 0 0 1-1.028 2.093 11.5 11.5 0 0 0-6.392-.719 2.5 2.5 0 0 1-1.58.208 11.5 11.5 0 0 0 6.473.658c.33.146.682.198 1.033.198.38 0 .714-.05.992-.117a11.52 11.52 0 0 0 6.657-2.513 2.5 2.5 0 0 1 1.997 1.005c.31.316.55.65.55 1.058a9.5 9.5 0 0 0-4.065 6.898l-.027.014a2.5 2.5 0 0 1-1.485.363 9.5 9.5 0 0 0-6.78-2.281 9.5 9.5 0 0 0-2.227 6.768 9.5 9.5 0 0 0-6.867-2.361 2.5 2.5 0 0 1 1.028-2.093 11.5 11.5 0 0 0 6.392.719 2.5 2.5 0 0 1 1.58-.208m11.508-.778a7.5 7.5 0 0 1-6.197 1.51 2.5 2.5 0 1 0 3.997 4.897 2.5 2.5 0 0 0 1.487-2.21 7.5 7.5 0 0 1 6.197-1.51c.13-.146.128-.33.128-.516s-.002-.37-.128-.516" />
              ) : (
                <path d="M12 2c5.523 0 10 4.477 10 10s-4.477 10-10 10S2 15.523 2 10 6.477 2 12 2zm0 2c.828 0 1.681.145 2.414.41L18.172 7H9.5a.5.5 0 0 0-.414.707l3.076 3.171a.5.5 0 0 0 .688-.197h2.318a.5.5 0 0 0 .395-.576L15.11 8.59L12 4.59zm0 5.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zm0 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z" />
              )}
            </svg>
            <span className="sr-only">Toggle color theme</span>
          </button>
        </div>
      </div>
    </nav>
  );
}