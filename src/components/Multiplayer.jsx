import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { Users, Trophy, User, Save, Check, AlertCircle, Activity } from 'lucide-react';

export default function Multiplayer({ userState, currentStatus }) {
  const [usernameInput, setUsernameInput] = useState(localStorage.getItem('studyRPG_username') || '');
  const [leaderboard, setLeaderboard] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [saveStatus, setSaveStatus] = useState(null);

  const fetchData = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    const { data } = await supabase
      .from('profiles')
      .select('id, username, level, xp')
      .order('level', { ascending: false })
      .order('xp', { ascending: false });
    if (data) setLeaderboard(data);
  }, []);

  // Realtime Sync & Presence
  useEffect(() => {
    if (!isSupabaseConfigured) return;

    fetchData();

    // 1. Leaderboard Realtime Subscription
    const profileChannel = supabase
      .channel('profiles_channel')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => {
        fetchData();
      })
      .subscribe();

    // 2. Presence Subscription
    const presenceChannel = supabase.channel('online_users');
    presenceChannel
      .on('presence', { event: 'sync' }, () => {
        const state = presenceChannel.presenceState();
        setOnlineUsers(Object.values(state).flat());
      })
      .subscribe(async (status) => {
        const savedUsername = localStorage.getItem('studyRPG_username');
        if (status === 'SUBSCRIBED' && savedUsername) {
          await presenceChannel.track({
            username: savedUsername,
            level: userState.level,
            status: currentStatus || 'Idle'
          });
        }
      });

    return () => {
      supabase.removeChannel(profileChannel);
      supabase.removeChannel(presenceChannel);
    };
  }, [fetchData, userState.level, currentStatus]);

  // Auto-sync user data
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const username = localStorage.getItem('studyRPG_username');
    if (username) {
        supabase.from('profiles').upsert({ 
            username, level: userState.level, xp: userState.xp, 
            streak: userState.streak, coins: userState.coins, updated_at: new Date().toISOString()
        }, { onConflict: 'username' }).then();
    }
  }, [userState]);

  const saveUsername = async (e) => {
    e.preventDefault();
    const trimmed = usernameInput.trim();
    if (!trimmed) return;
    localStorage.setItem('studyRPG_username', trimmed);
    setSaveStatus({ type: 'success', message: 'Username saved!' });
    fetchData();
    setTimeout(() => setSaveStatus(null), 3000);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <div className="bg-slate-900 p-6 rounded-xl border border-slate-700">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><User size={20} className="text-indigo-400" /> Player Identity</h3>
        <form onSubmit={saveUsername} className="flex gap-2">
          <input className="flex-1 bg-slate-800 p-3 rounded-lg border border-slate-700 outline-none" value={usernameInput} onChange={(e) => setUsernameInput(e.target.value)} />
          <button type="submit" className="bg-indigo-600 px-6 py-2 rounded-lg font-bold">Save</button>
        </form>
        {saveStatus && <p className="mt-2 text-emerald-400 text-sm font-bold flex items-center gap-1"><Check size={16}/>{saveStatus.message}</p>}
      </div>

      {!isSupabaseConfigured ? (
        <div className="p-8 bg-slate-900 border border-red-900/50 text-red-400 rounded-xl">Supabase not configured.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-slate-900 p-6 rounded-xl border border-slate-700">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-indigo-400"><Trophy size={24} /> Leaderboard</h3>
                {leaderboard.map((p, i) => <div key={p.id} className="p-3 border-b border-slate-800 flex justify-between">{i+1}. {p.username} <span className="text-slate-400">Lv {p.level} / {p.xp} XP</span></div>)}
            </div>
            <div className="bg-slate-900 p-6 rounded-xl border border-slate-700">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-emerald-400"><Users size={24} /> Online Now</h3>
                {onlineUsers.map((u, i) => <div key={i} className="p-2 border-b border-slate-800 flex justify-between">{u.username} <span className="text-xs text-indigo-300 bg-indigo-900/50 px-2 rounded-full">{u.status}</span></div>)}
            </div>
        </div>
      )}
    </motion.div>
  );
}
