import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Plus, Circle, Award } from 'lucide-react';
import { calculateLevelProgress } from '../lib/gameLogic';

export default function QuestBoard({ userState, onUpdate }) {
  const [taskTitle, setTaskTitle] = useState('');

  const addTask = () => {
    if (!taskTitle.trim()) return;
    const newTask = { id: Date.now(), title: taskTitle.trim(), xp: 10, completed: false };
    onUpdate({ ...userState, tasks: [...(userState.tasks || []), newTask] });
    setTaskTitle('');
  };

  const completeTask = (taskId) => {
    const task = userState.tasks.find(t => t.id === taskId);
    const { newLevel, newXp, newCoins } = calculateLevelProgress(
        userState.level, userState.xp || 0, userState.coins || 0, task.xp
    );
    const updatedTasks = userState.tasks.map(t => t.id === taskId ? {...t, completed: true} : t);
    onUpdate({ ...userState, tasks: updatedTasks, xp: newXp, level: newLevel, coins: newCoins });
  };

  const pendingTasks = (userState.tasks || []).filter(t => !t.completed);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
      {/* Add Quest Form */}
      <div className="bg-card p-5 rounded-2xl border border-border shadow-sm flex gap-3">
        <input 
          className="flex-1 bg-background border border-border rounded-xl px-4 py-3 text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          placeholder="New Quest Title (Reward: 10 XP)..."
          value={taskTitle}
          onChange={(e) => setTaskTitle(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addTask()}
        />
        <button 
          onClick={addTask}
          className="px-6 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-primary/90 transition-colors flex items-center gap-2 shadow-sm"
        >
          <Plus size={20} /> Add Quest
        </button>
      </div>
      
      {/* Quest List */}
      <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
        <AnimatePresence>
        {pendingTasks.length > 0 ? (
          <ul className="divide-y divide-border">
            {pendingTasks.map(task => (
              <motion.li 
                key={task.id} 
                initial={{ opacity: 0, x: -20 }} 
                animate={{ opacity: 1, x: 0 }} 
                exit={{ opacity: 0, x: 20 }}
                className="p-4 hover:bg-background/50 transition-colors flex items-center justify-between"
              >
                <div className="flex items-center gap-4 flex-1">
                  <button 
                    onClick={() => completeTask(task.id)}
                    className="w-10 h-10 rounded-xl border-2 border-primary bg-primary/5 text-primary flex items-center justify-center hover:bg-primary hover:text-white transition-all"
                  >
                    <CheckCircle2 size={20} />
                  </button>
                  <div>
                    <p className="font-medium text-text-primary">{task.title}</p>
                    <p className="text-xs text-text-secondary">+10 XP</p>
                  </div>
                </div>
                <Award className="text-amber-500" size={20} />
              </motion.li>
            ))}
          </ul>
        ) : (
          <div className="p-12 text-center text-text-secondary">
            <Circle className="mx-auto mb-3 text-border" size={48} />
            <h4 className="font-medium text-text-primary mb-1">No active quests</h4>
            <p className="text-sm">Add a new quest above to start earning XP.</p>
          </div>
        )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
