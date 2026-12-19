import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, Square, RotateCcw } from 'lucide-react';
import { calculateLevelProgress } from '../lib/gameLogic';

export default function FocusTimer({ onComplete, setStatus }) {
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(25);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [state, setState] = useState('idle'); // idle, running, paused
  const intervalRef = useRef(null);

  // Helper to format time
  const formatTime = (totalSeconds) => {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    
    if (h > 0) {
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  useEffect(() => {
    setStatus(state === 'running' ? 'Focusing' : 'Idle');
    return () => clearInterval(intervalRef.current);
  }, [state, setStatus]);

  const startTimer = () => {
    if (state === 'running' || (hours === 0 && minutes === 0)) return;
    setState('running');
    intervalRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          setState('idle');
          onComplete(Math.max(50, (hours * 60 + minutes) * 2)); // Dynamic XP
          return (hours * 3600 + minutes * 60);
        }
        return prev - 1;
      });
    }, 1000);
  };

  const pauseTimer = () => {
    clearInterval(intervalRef.current);
    setState('paused');
  };

  const stopTimer = () => {
    clearInterval(intervalRef.current);
    setState('idle');
    setTimeLeft(hours * 3600 + minutes * 60);
  };

  const updateDuration = (h, m) => {
    if (state !== 'idle') return;
    setHours(Math.min(12, Math.max(0, h)));
    setMinutes(Math.min(59, Math.max(0, m)));
    setTimeLeft(h * 3600 + m * 60);
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 bg-slate-900 rounded-xl border border-slate-700">
      {/* Duration Controls */}
      {state === 'idle' && (
        <div className="flex flex-col items-center gap-4 mb-8">
            <div className="flex flex-wrap justify-center gap-2">
                {[ {h:0, m:25}, {h:0, m:45}, {h:1, m:0}, {h:1, m:30}, {h:2, m:0} ].map((p, i) => (
                    <button key={i} onClick={() => updateDuration(p.h, p.m)} className={`px-4 py-1 rounded-full bg-slate-800 hover:bg-indigo-900`}>
                    {p.h > 0 ? `${p.h}h ` : ''}{p.m > 0 ? `${p.m}m` : ''}
                    </button>
                ))}
            </div>
            <div className="flex gap-2 items-center">
                <input type="number" min="0" max="12" className="w-16 bg-slate-800 p-2 rounded-lg text-center" value={hours} onChange={(e) => updateDuration(parseInt(e.target.value) || 0, minutes)} />
                <span>h</span>
                <input type="number" min="0" max="59" className="w-16 bg-slate-800 p-2 rounded-lg text-center" value={minutes} onChange={(e) => updateDuration(hours, parseInt(e.target.value) || 0)} />
                <span>m</span>
            </div>
        </div>
      )}

      {/* Timer Display */}
      <div className="relative w-64 h-64 flex items-center justify-center mb-8">
        <motion.div className="absolute inset-0 rounded-full border-4 border-slate-700" />
        {state === 'running' && <motion.div className="absolute inset-0 rounded-full border-4 border-indigo-500" animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }} />}
        <h2 className="text-5xl font-mono font-bold">
          {formatTime(timeLeft)}
        </h2>
      </div>

      {/* Controls */}
      <div className="flex gap-4">
        {state !== 'running' ? (
          <button onClick={startTimer} className="p-4 bg-emerald-600 rounded-full hover:bg-emerald-500"><Play /></button>
        ) : (
          <button onClick={pauseTimer} className="p-4 bg-yellow-600 rounded-full hover:bg-yellow-500"><Pause /></button>
        )}
        <button onClick={stopTimer} className="p-4 bg-red-600 rounded-full hover:bg-red-500"><Square /></button>
        <button onClick={stopTimer} className="p-4 bg-slate-700 rounded-full hover:bg-slate-600"><RotateCcw /></button>
      </div>
    </div>
  );
}
