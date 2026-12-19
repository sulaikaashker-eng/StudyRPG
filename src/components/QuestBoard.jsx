import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Plus } from 'lucide-react';
import { calculateLevelProgress } from '../lib/gameLogic';

export default function QuestBoard({ userState, onUpdate }) {
  const [taskTitle, setTaskTitle] = useState('');

  const addTask = () => {
    if (!taskTitle) return;
    const newTask = { id: Date.now(), title: taskTitle, xp: 10, completed: false };
    onUpdate({ ...userState, tasks: [...(userState.tasks || []), newTask] });
    setTaskTitle('');
  };

  const completeTask = (taskId) => {
    const task = userState.tasks.find(t => t.id === taskId);
    
    // Use new game logic for leveling
    const { newLevel, newXp, newCoins } = calculateLevelProgress(
        userState.level, 
        userState.xp || 0, 
        userState.coins || 0, 
        task.xp
    );

    const updatedTasks = userState.tasks.map(t => t.id === taskId ? {...t, completed: true} : t);
    onUpdate({ ...userState, tasks: updatedTasks, xp: newXp, level: newLevel, coins: newCoins });
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
      <div className="flex gap-2">
        <input 
          className="flex-1 bg-slate-900 p-3 rounded-lg border border-slate-700 focus:border-indigo-500 outline-none"
          placeholder="New Quest Title (Award: 10 XP)..."
          value={taskTitle}
          onChange={(e) => setTaskTitle(e.target.value)}
        />
        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={addTask} className="bg-indigo-600 px-6 py-2 rounded-lg flex items-center gap-2 font-bold shadow-lg shadow-indigo-500/20">
          <Plus size={20} /> Add
        </motion.button>
      </div>
      
      <div className="space-y-2">
        <AnimatePresence>
        {(userState.tasks || []).filter(t => !t.completed).map(task => (
          <motion.div key={task.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="bg-slate-900 p-4 rounded-xl border border-slate-700/50 flex justify-between items-center shadow-md">
            <span className="font-medium">{task.title}</span>
            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => completeTask(task.id)} className="text-emerald-400 hover:text-emerald-300">
              <CheckCircle2 size={24} />
            </motion.button>
          </motion.div>
        ))}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
