import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { Users, Trophy, User, Save, Check, AlertCircle, Activity, TrendingUp, Medal, MapPin } from 'lucide-react';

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

  const StatusBadge = ({ status }) => {
    const colors = {
      'Focusing': 'bg-blue-100 text-blue-800',
      'In Multiplayer': 'bg-blue-100 text-blue-800',
      'Idle': 'bg-gray-100 text-gray-600'
    };
    return <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${colors[status] || colors.Idle}`}>{status}</span>;
  };

  const RankCard = ({ rank, username, level, xp, isOnline }) => {
    const rankColors = ['#FBBf24', '#E5E7EB', '#CBD5E1'];
    const rankNames = ['#1', '#2', '#3'];
    const rankColor = rankColors[rank - 1] || '#6B7280';
    return (
      <motion.div
        className="bg-white rounded-xl border border-border shadow-sm p-3 mb-2 dark:bg-slate-900 dark:border-slate-800 dark:text-text-primary"
        whileHover={{ y: -2, transition: { duration: 0.2 }}}
      >
        <div className="flex items-center justify-between">
          <div className={`w-8 h-8 rounded-full bg-${rankColor === '#FBBf24' ? '#FBBf24' : rankColor === '#E5E7EB' ? '#E5E7EB' : '#CBD5E1'} dark:text-white flex items-center justify-center font-bold text-sm ${isOnline ? 'ring-2 ring-primary/20' : ''}`}>
            {rank}
          </div>
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 rounded-full bg-gray-200 dark:bg-slate-700 flex items-center justify-center font-medium text-xs dark:text-text-primary">
              {username.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-medium text-navy dark:text-text-primary">{username}</p>
              <p className="text-xs text-gray-500 dark:text-slate-400">Lv {level}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="font-semibold text-primary dark:text-text-primary">{xp.toLocaleString()} XP</p>
            <StatusBadge status={isOnline ? 'Focusing' : 'Idle'} />
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Identity Card */}
      <motion.div className="dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold text-navy flex items-center gap-2">
            <User className="w-5 h-5 text-primary" /> Player Identity
          </h3>
          {localStorage.getItem('studyRPG_username') && (
            <StatusBadge status={currentStatus} />
          )}
        </div>
        <form onSubmit={saveUsername} className="flex flex-col sm:flex-row gap-3">
          <input
            className="flex-1 bg-white border border-border rounded-xl px-4 py-3 text-navy placeholder-secondary dark:border-slate-800 dark:bg-slate-900 dark:text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            placeholder="Enter your username..."
            value={usernameInput}
            onChange={(e) => setUsernameInput(e.target.value)}
          />
          <button type="submit" className="px-6 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-blue-800 transition-colors flex items-center justify-center gap-2 shadow-sm">
            <Save size={20} /> Save Username
          </button>
        </form>
        {saveStatus && (
          <p className="mt-2 text-sm font-medium text-green-600 flex items-center gap-1">
            <Check size={16} /> {saveStatus.message}
          </p>
        )}
      </motion.div>

      {/* Leaderboard Section */}
      {!isSupabaseConfigured ? (
        <div className="bg-white rounded-xl border border-border p-8 dark:bg-slate-900 dark:border-slate-800 dark:text-text-primary">
          <AlertCircle className="w-12 h-12 mx-auto mb-3" />
          <p className="font-medium text-navy dark:text-text-primary">Supabase Not Configured</p>
          <p className="text-sm mt-1 dark:text-slate-400">Add credentials to <code className="bg-gray-100 px-1.5 py-0.5 rounded">.env.local</code> to enable multiplayer features.</p>
        </div>
      ) : (
        <motion.div className="grid grid-cols-1 lg:grid-cols-2 gap-4 dark:bg-slate-900 dark:border-slate-800">
          {/* Leaderboard */}
          <motion.div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden dark:bg-slate-900 dark:border-slate-800">
            <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center"><Trophy size={18} /></div>
                <h3 className="font-semibold text-navy">Leaderboard</h3>
              </div>
              <span className="text-xs text-gray-500">{leaderboard.length} players</span>
            </div>

            <ul className="divide-y divide-gray-200">
              {/* Top 3 Podium */}
              {leaderboard.slice(0, 3).map((p, i) => (
                <RankCard
                  key={p.id}
                  rank={i + 1}
                  username={p.username}
                  level={p.level}
                  xp={p.xp}
                  isOnline={onlineUsers.some(u => u.username === p.username)}
                />
              ))}

              {/* Rest of Leaderboard */}
              {leaderboard.length > 3 && (
                <li className="p-4 bg-gray-50">
                  <p className="text-sm text-gray-500">+{leaderboard.length - 3} more players</p>
                </li>
              )}

              {/* Empty state */}
              {leaderboard.length === 0 && (
                <li className="p-8 text-center">
                  <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <h4 className="font-medium text-navy mb-1">No players yet</h4>
                  <p className="text-sm text-gray-500">Be the first to join the leaderboard!</p>
                </li>
              )}
            </ul>
          </motion.div>

          {/* Online Now */}
          <motion.div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden dark:bg-slate-900 dark:border-slate-800">
            <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center"><Users size={18} /></div>
                <h3 className="font-semibold text-navy">Online Now</h3>
              </div>
              <span className="text-xs text-gray-500">{onlineUsers.length} active</span>
            </div>

            <ul className="divide-y divide-gray-200 max-h-80 overflow-y-auto">
              {onlineUsers.map((u, i) => (
                <li key={i} className="p-4 flex items-center justify-between dark:hover:bg-slate-800 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="w-6 h-6 bg-blue-100 dark:bg-slate-700 text-blue-600 dark:text-text-primary rounded-full flex items-center justify-center font-medium">
                        {u.username.charAt(0).toUpperCase()}
                      </div>
                      <span className="absolute bottom-0 right-0 w-1.5 h-1.5 bg-green-500 rounded-full border-2 border-white" />
                    </div>
                    <div>
                      <p className="font-medium text-navy dark:text-text-primary">{u.username}</p>
                      <p className="text-xs text-gray-500 dark:text-slate-400">Level {u.level}</p>
                    </div>
                  </div>
                  <StatusBadge status={u.status} />
                </li>
              ))}
              {onlineUsers.length === 0 && (
                <li className="p-8 text-center">
                  <Activity className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <h4 className="font-medium text-navy mb-1">No one online</h4>
                  <p className="text-sm text-gray-500">Invite friends to study together!</p>
                </li>
              )}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </motion.div>
  );
}