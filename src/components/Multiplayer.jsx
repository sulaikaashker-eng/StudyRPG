import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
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

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    fetchData();

    const profileChannel = supabase
      .channel('profiles_channel')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => {
        fetchData();
      })
      .subscribe();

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
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="bg-card p-6 rounded-2xl border border-border shadow-sm">
        <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
            <User size={20} className="text-primary" /> Player Identity
        </h3>
        <form onSubmit={saveUsername} className="flex flex-col sm:flex-row gap-3">
          <input 
            className="flex-1 bg-background border border-border rounded-xl px-4 py-3 text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            placeholder="Enter your username..."
            value={usernameInput}
            onChange={(e) => setUsernameInput(e.target.value)}
          />
          <button type="submit" className="px-6 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-primary/90 transition-colors flex items-center gap-2 justify-center shadow-sm">
            <Save size={20} /> Save Username
          </button>
        </form>
        {saveStatus && (
          <p className="mt-3 text-sm font-medium text-emerald-600 flex items-center gap-1">
            <Check size={16} /> {saveStatus.message}
          </p>
        )}
      </div>

      {!isSupabaseConfigured ? (
        <div className="bg-card p-8 rounded-2xl border border-red-200 text-red-600 text-center">
            Supabase not configured. Add credentials to <code>.env.local</code> to enable multiplayer features.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Leaderboard */}
            <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
                <div className="p-5 border-b border-border flex items-center gap-2">
                    <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center"><Trophy size={20} className="text-amber-600" /></div>
                    <h3 className="text-lg font-semibold text-text-primary">Leaderboard</h3>
                </div>
                <ul className="divide-y divide-border">
                    {leaderboard.map((p, i) => (
                        <li key={p.id} className="p-4 flex items-center justify-between hover:bg-background/50 transition-colors">
                            <div className="flex items-center gap-3">
                                <span className="w-8 h-8 bg-primary-light text-primary rounded-xl flex items-center justify-center font-bold text-sm">{i+1}</span>
                                <span className="font-medium text-text-primary">{p.username}</span>
                            </div>
                            <div className="text-right">
                                <p className="font-semibold text-text-primary">Lv {p.level}</p>
                                <p className="text-xs text-text-secondary">{p.xp.toLocaleString()} XP</p>
                            </div>
                        </li>
                    ))}
                    {leaderboard.length === 0 && <li className="p-12 text-center text-text-secondary">No players yet.</li>}
                </ul>
            </div>

            {/* Online Users */}
            <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
                <div className="p-5 border-b border-border flex items-center gap-2">
                    <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center"><Users size={20} className="text-emerald-600" /></div>
                    <h3 className="text-lg font-semibold text-text-primary">Online Now</h3>
                </div>
                <ul className="divide-y divide-border">
                    {onlineUsers.map((u, i) => (
                        <li key={i} className="p-4 flex items-center justify-between hover:bg-background/50 transition-colors">
                            <div className="flex items-center gap-3">
                                <div className="w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-card" />
                                <span className="font-medium text-text-primary">{u.username}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                                <span className="bg-emerald-50 text-emerald-600 px-2 py-1 rounded-full">{u.status}</span>
                                <span className="text-text-secondary">Lv {u.level}</span>
                            </div>
                        </li>
                    ))}
                    {onlineUsers.length === 0 && <li className="p-12 text-center text-text-secondary">No players online.</li>}
                </ul>
            </div>
        </div>
      )}
    </motion.div>
  );
}
