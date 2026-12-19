import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, Square, RotateCcw } from 'lucide-react';
import { calculateLevelProgress } from '../lib/gameLogic';

export default function FocusTimer({ onComplete, setStatus }) {
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(25);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [state, setState] = useState('idle');
  const intervalRef = useRef(null);

  const formatTime = (totalSeconds) => {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    if (h > 0) return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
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
          onComplete(Math.max(50, (hours * 60 + minutes) * 2));
          return (hours * 3600 + minutes * 60);
        }
        return prev - 1;
      });
    }, 1000);
  };

  const pauseTimer = () => { clearInterval(intervalRef.current); setState('paused'); };
  const stopTimer = () => { clearInterval(intervalRef.current); setState('idle'); setTimeLeft(hours * 3600 + minutes * 60); };

  const updateDuration = (h, m) => {
    if (state !== 'idle') return;
    setHours(Math.min(12, Math.max(0, h)));
    setMinutes(Math.min(59, Math.max(0, m)));
    setTimeLeft(h * 3600 + m * 60);
  };

  const totalMinutes = hours * 60 + minutes;

  return (
    <div className="flex flex-col items-center justify-center p-8 bg-card rounded-2xl border border-border shadow-sm">
      {/* Duration Controls */}
      {state === 'idle' && (
        <div className="w-full max-w-md space-y-6 mb-8">
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">Quick Presets</label>
            <div className="flex flex-wrap gap-2">
              {[{h:0,m:15},{h:0,m:25},{h:0,m:45},{h:1,m:0},{h:1,m:30},{h:2,m:0}].map((p, i) => (
                <button key={i} onClick={() => updateDuration(p.h, p.m)} className={`px-4 py-2 rounded-xl border border-border bg-background hover:bg-primary-light hover:border-primary transition-all font-medium ${totalMinutes === p.h*60+p.m ? 'bg-primary text-white border-primary' : 'text-text-secondary'}`}>
                  {p.h > 0 ? `${p.h}h ` : ''}{p.m > 0 ? `${p.m}m` : ''}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1">Hours (0-12)</label>
              <input type="number" min="0" max="12" className="w-full bg-background border border-border rounded-xl px-4 py-3 text-center text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" value={hours} onChange={(e) => updateDuration(parseInt(e.target.value) || 0, minutes)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1">Minutes (0-59)</label>
              <input type="number" min="0" max="59" className="w-full bg-background border border-border rounded-xl px-4 py-3 text-center text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" value={minutes} onChange={(e) => updateDuration(hours, parseInt(e.target.value) || 0)} />
            </div>
          </div>
        </div>
      )}

      {/* Timer Display */}
      <div className="relative w-72 h-72 flex items-center justify-center mb-10">
        <div className="absolute inset-0 rounded-full border-4 border-border" />
        {state === 'running' && <motion.div className="absolute inset-0 rounded-full border-4 border-primary" animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }} />}
        <motion.h2 className="text-7xl font-mono font-bold text-text-primary" key={timeLeft}>
          {formatTime(timeLeft)}
        </motion.h2>
      </div>

      {/* Controls */}
      <div className="flex gap-4">
        {state !== 'running' ? (
          <button onClick={startTimer} className="w-16 h-16 rounded-full bg-primary text-white flex items-center justify-center shadow-lg hover:bg-primary/90 transition-colors">
            <Play size={28} className="ml-1" />
          </button>
        ) : (
          <button onClick={pauseTimer} className="w-16 h-16 rounded-full bg-amber-500 text-white flex items-center justify-center shadow-lg hover:bg-amber-400 transition-colors">
            <Pause size={28} />
          </button>
        )}
        <button onClick={stopTimer} className="w-16 h-16 rounded-full bg-red-500 text-white flex items-center justify-center shadow-lg hover:bg-red-400 transition-colors">
          <Square size={24} />
        </button>
        <button onClick={stopTimer} className="w-16 h-16 rounded-full bg-slate-200 text-text-secondary flex items-center justify-center hover:bg-slate-300 transition-colors">
          <RotateCcw size={24} />
        </button>
      </div>
    </div>
  );
}
