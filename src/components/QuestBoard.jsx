import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Plus, Circle, Award, Clock, BookOpen, Dumbbell, Brain, Trophy } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

const categoryOptions = [
  { id: 'daily', label: 'Daily', color: 'bg-primaryLight text-primary', icon: Clock },
  { id: 'study', label: 'Study Plan', color: 'bg-infoLight text-info', icon: BookOpen },
  { id: 'practice', label: 'Practice', color: 'bg-successLight text-success', icon: Dumbbell },
  { id: 'board', label: 'Board Prep', color: 'bg-warningLight text-warning', icon: Award },
  { id: 'revision', label: 'Revision', color: 'bg-purpleLight text-purple', icon: Brain },
];

const categoryIcons = {
  daily: Clock,
  study: BookOpen,
  practice: Dumbbell,
  board: Award,
  revision: Brain,
};

export default function QuestBoard({ userState, onUpdate }) {
  const [taskTitle, setTaskTitle] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('daily');
  const [filter, setFilter] = useState('all');
  const [editingQuestId, setEditingQuestId] = useState(null);
  const [editingFields, setEditingFields] = useState({ title: '', category: 'daily' });

  const addTask = () => {
    if (!taskTitle.trim()) return;
    const newTask = {
      id: Date.now(),
      title: taskTitle.trim(),
      xp: 10,
      completed: false,
      category: selectedCategory
    };
    onUpdate({ ...userState, tasks: [...(userState.tasks || []), newTask] });
    setTaskTitle('');
  };

  const completeTask = (taskId) => {
    const task = userState.tasks.find(t => t.id === taskId);
    const { newLevel, newXp, newCoins } = calculateLevelProgress(
      userState.level, userState.xp || 0, userState.coins || 0, task.xp
    );
    const updatedTasks = userState.tasks.map(t => t.id === taskId ? { ...t, completed: true } : t);
    onUpdate({ ...userState, tasks: updatedTasks, xp: newXp, level: newLevel, coins: newCoins });
  };

  const pendingTasks = (userState.tasks || []).filter(t => !t.completed && (filter === 'all' || t.category === filter));
  const completedTasks = (userState.tasks || []).filter(t => t.completed);

  const handleUpdateQuest = (id, updatedFields) => {
    // Trim title and prevent saving empty
    if (updatedFields.title && updatedFields.title.trim()) {
      const trimmedTitle = updatedFields.title.trim();
      const updatedTasks = userState.tasks.map(t => t.id === id ? { ...t, title: trimmedTitle } : t);
      onUpdate({ ...userState, tasks: updatedTasks });
      
      // Supabase sync if configured — only write fields that exist on the row
      if (typeof supabase !== 'undefined' && isSupabaseConfigured) {
        const updatePayload = {};
        if (trimmedTitle) updatePayload.title = trimmedTitle;
        if (updatedFields.category) updatePayload.category = updatedFields.category;
        
        supabase.from('quests').update(updatePayload).eq('id', id).then(({ data, error }) => {
          if (error) {
            console.error('Supabase update error:', error);
            // Revert optimistic update on failure
            onUpdate({ ...userState, tasks: userState.tasks });
            return;
          }
          // Success: data confirms the update; keep optimistic update
        }).catch((err) => {
          console.error('Supabase update exception:', err);
          onUpdate({ ...userState, tasks: userState.tasks });
        });
      }
    } else {
      // Empty title — revert local state
      onUpdate({ ...userState, tasks: userState.tasks });
    }
    setEditingQuestId(null);
    setEditingFields({ title: '', category: 'daily' });
  };

  const handleDeleteQuest = (id) => {
    if (!window.confirm('Delete this quest?')) return;
    const updatedTasks = userState.tasks.filter(t => t.id !== id);
    onUpdate({ ...userState, tasks: updatedTasks });
    
    // Supabase sync if configured
    if (typeof supabase !== 'undefined' && isSupabaseConfigured) {
      supabase.from('quests').delete().eq('id', id).then(({ data, error }) => {
        if (error) {
          console.error('Supabase delete error:', error);
          // Revert optimistic update on failure
          onUpdate({ ...userState, tasks: userState.tasks });
          return;
        }
        // Deletion confirmed on server; optimistic update already applied above
      }).catch((err) => {
        console.error('Supabase delete exception:', err);
        onUpdate({ ...userState, tasks: userState.tasks });
      });
    }
    setEditingQuestId(null);
    setEditingFields({ title: '', category: 'daily' });
  };

  const CategoryBadge = ({ category }) => {
    const cat = categoryOptions.find(c => c.id === category) || categoryOptions[0];
    const Icon = categoryIcons[category] || Circle;
    return (
      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${cat.color}`}>
        <Icon size={10} />
        {cat.label}
      </span>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-5"
    >
      {/* Add Quest Form */}
      <motion.div
        className="dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
      >
        <h3 className="text-lg font-semibold text-navy mb-4 flex items-center gap-2">
          <Plus className="w-5 h-5 text-primary" /> Add New Quest
        </h3>

        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-secondary mb-1">Quest Title</label>
            <input
              className="w-full bg-white border border-border rounded-xl px-4 py-3 text-navy placeholder-secondary dark:border-slate-800 dark:bg-slate-900 dark:text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              placeholder="e.g., Complete Physics Chapter 3 exercises..."
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addTask()}
            />
          </div>

          <div className="sm:w-48">
            <label className="block text-sm font-medium text-secondary mb-1">Category</label>
            <select
              className="w-full bg-white border border-border rounded-xl px-4 py-3 text-navy dark:border-slate-800 dark:bg-slate-900 dark:text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary appearance-none"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              {categoryOptions.map(c => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
          </div>

          <button
            onClick={addTask}
            className="px-6 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-blue-800 transition-colors flex items-center justify-center gap-2 shadow-sm self-end"
          >
            <Plus size={20} /> Add Quest
          </button>
        </div>
      </motion.div>

      {/* Filter Pills */}
      <motion.div className="dark:bg-slate-900 dark:border-slate-800">
        <div className="px-5 py-3 border-b border-gray-200 flex items-center justify-between">
          <h3 className="font-semibold text-navy flex items-center gap-2">
            <Trophy size={18} /> Quests
          </h3>
          <span className="text-xs text-gray-500">Filter:</span>
        </div>
        <div className="px-5 py-2 divide-y divide-gray-200 dark:divide-slate-800">
          {['all', 'daily', 'study', 'practice', 'board', 'revision'].map(f => (
            <motion.button
              key={f}
              onClick={() => setFilter(f)}
              whileHover={{ y: -2, transition: { duration: 0.2 }}}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-colors dark:text-slate-100 ${
                filter === f
                  ? 'bg-blue-100 dark:text-slate-900 text-blue-800'
                  : 'text-gray-600 dark:hover:bg-slate-700 hover:bg-blue-50'
              }`}
            >
              {f === 'all' ? 'All' : categoryOptions.find(c => c.id === f)?.label}
              <span className="hidden sm:inline text-xs text-gray-400">({Math.max(0, (userState.tasks || []).filter(t => filter === 'all' ? t : t.category === filter).length)})</span>
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Quest Lists - Two Column Layout */}
      <motion.div className="space-y-5">
        {/* Active Quests (Left) */}
        <motion.div className="dark:bg-slate-900 dark:border-slate-800">
          <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="font-semibold text-navy flex items-center gap-2">
              <Circle className="w-5 h-5 text-primary" /> Active Quests
            </h3>
            <span className="text-xs text-gray-500">({pendingTasks.length})</span>
          </div>

          {pendingTasks.length === 0 && filter !== 'all' ? (
            <div className="p-8 text-center text-gray-500">
              <Circle className="mx-auto mb-3 text-border" size={48} />
              <h4 className="font-medium text-navy mb-1">No active quests</h4>
              <p className="text-sm">Add a new quest above to start earning XP.</p>
            </div>
          ) : pendingTasks.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <Circle className="mx-auto mb-3 text-border" size={48} />
              <h4 className="font-medium text-navy mb-1">No active {filter === 'all' ? 'quests' : filter} quests</h4>
              <p className="text-sm">Add a new quest above to start earning XP.</p>
            </div>
          ) : (
            <motion.ul className="divide-y divide-gray-200 max-h-80 overflow-y-auto">
              {pendingTasks.map(task => {
                const Icon = categoryIcons[task.category] || Circle;
                const cat = categoryOptions.find(c => c.id === task.category) || categoryOptions[0];
                const isEditing = editingQuestId === task.id;
                
                return (
                  <motion.li
                    key={task.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className={`p-4 border transition-colors ${
                      isEditing ? 'border-blue-500 bg-blue-50' : 'hover:bg-blue-50'
                    } flex items-center justify-between gap-4`}
                  >
                    {isEditing ? (
                      <div className="flex items-center gap-4 flex-1 min-w-0">
                        <input
                          value={editingFields.title}
                          onChange={(e) => setEditingFields({ ...editingFields, title: e.target.value }) }
                          className="flex-1 bg-white border border-border rounded-xl px-3 py-2 text-navy placeholder-secondary dark:border-slate-800 dark:bg-slate-900 dark:text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                          placeholder={task.title}
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleUpdateQuest(task.id, editingFields)}
                            className="px-3 py-1 bg-primary text-white rounded text-sm font-medium hover:bg-blue-800 transition-colors"
                            type="button"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEditingQuestId(null)}
                            className="px-3 py-1 bg-gray-200 text-slate-800 rounded text-sm font-medium hover:bg-gray-300 transition-colors"
                            type="button"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-4 flex-1 min-w-0">
                        <button
                          onClick={() => completeTask(task.id)}
                          className="w-10 h-10 rounded-xl border-2 border-primary bg-primary/5 text-primary flex items-center justify-center hover:bg-primary hover:text-white transition-all flex-shrink-0"
                          aria-label="Complete quest"
                        >
                          <CheckCircle2 size={20} />
                        </button>
                        <div className="min-w-0">
                          <p className="font-medium text-navy truncate">{task.title}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <CategoryBadge category={task.category} />
                            <span className="text-xs text-gray-500">+10 XP</span>
                          </div>
                        </div>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Award className="text-warning" size={20} />
                      {isEditing ? (
                        <button
                          onClick={() => handleDeleteQuest(task.id)}
                          className="text-destructive text-xs font-medium hover:text-red-600 transition-colors"
                          type="button"
                        >
                          Delete
                        </button>
                      ) : (
                        <button
                          onClick={() => setEditingQuestId(task.id)}
                          className="text-primary text-xs font-medium hover:text-blue-700 transition-colors"
                          type="button"
                        >
                          Edit
                        </button>
                      )}
                    </div>
                  </motion.li>
                );
              })}
            </motion.ul>
          )}
        </motion.div>

        {/* Completed Quests (Right) */}
        {completedTasks.length > 0 && (
          <motion.div className="dark:bg-slate-900 dark:border-slate-800">
            <div className="px-5 py-4 border-b border-border dark:border-slate-800">
              <h3 className="font-semibold text-navy dark:text-text-primary flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-success" /> Completed
                {completedTasks.length}
              </h3>
            </div>
            <motion.ul className="divide-y divide-gray-200 dark:divide-slate-800 max-h-60 overflow-y-auto">
              {completedTasks.slice(-5).reverse().map(task => {
                const cat = categoryOptions.find(c => c.id === task.category) || categoryOptions[0];
                return (
                  <li key={task.id} className="p-4 bg-white dark:bg-slate-900">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-success flex-shrink-0" />
                      <p className="font-medium text-navy dark:text-text-primary truncate flex-1">{task.title}</p>
                      <CategoryBadge category={task.category} />
                    </div>
                  </li>
                );
              })}
            </motion.ul>
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
}
