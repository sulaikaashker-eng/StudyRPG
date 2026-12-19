import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, Square, RotateCcw } from 'lucide-react';
import { calculateLevelProgress } from '../lib/gameLogic';

export default function FocusTimer({ onComplete, setStatus }) {
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(25);
  const [timerState, setTimerState] = useState('idle');
  const [timeLeft, setTimeLeft] = useState(25 * 60);

  // Refs to store latest values so the interval does NOT depend on hours/minutes/totalSeconds in closure
  const totalSecondsRef = useRef(25 * 60);
  const onCompleteRef = useRef(onComplete);

  // Update refs whenever onComplete or the computed total changes
  useEffect(() => {
    totalSecondsRef.current = hours * 3600 + minutes * 60;
    onCompleteRef.current = onComplete;
  }, [hours, minutes, onComplete]);

  const totalMinutes = hours * 60 + minutes;

  const formatTime = (totalSeconds) => {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    if (h > 0) return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Single countdown effect: dependency array is [timerState] ONLY
  useEffect(() => {
    if (timerState !== 'running') return;

    const id = window.setInterval(() => {
      setTimeLeft(prev => {
        // Only decrement; handle completion OUTSIDE this callback
        return prev <= 1 ? 0 : prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [timerState]); // <-- dependency array is [timerState] ONLY

  // Completion effect: watches timeLeft and timerState
  useEffect(() => {
    if (timerState === 'running' && timeLeft === 0) {
      setTimerState('idle');
      setTimeLeft(totalSecondsRef.current);
      onCompleteRef.current?.(Math.max(50, (hours * 60 + minutes) * 2));
    }
  }, [timerState, timeLeft]);

  const presetOptions = [
    { name: '15m', minutes: 15 },
    { name: '25m', minutes: 25 },
    { name: '45m', minutes: 45 },
    { name: '60m', minutes: 60 },
    { name: 'Custom', minutes: null },
  ];

  const handlePreset = (minutesVal) => {
    if (timerState === 'running') return;
    setMinutes(minutesVal);
    setHours(0);
  };

  const handleStartOrToggle = () => {
    if (timerState === 'running') {
      setTimerState('paused');
    } else {
      const total = hours * 3600 + minutes * 60;
      if (total <= 0) return;
      if (timerState === 'paused') {
        setTimerState('running');
      } else {
        setTimeLeft(total);
        setTimerState('running');
      }
    }
  };

  const handleReset = () => {
    setTimerState('idle');
    setTimeLeft(hours * 3600 + minutes * 60);
  };

  // Sync timeLeft whenever hours/minutes change while not running, or when custom inputs change
  useEffect(() => {
    if (timerState !== 'running') {
      setTimeLeft(hours * 3600 + minutes * 60);
    }
  }, [hours, minutes, timerState]);

  return (
    <div className="bg-white rounded-card border border-border shadow-sm p-6 md:p-8 max-w-xl mx-auto bg-background dark:bg-slate-900 dark:border-border dark:text-text-primary">
      {/* Header */}
      <header className="mb-6">
        <h2 className="text-2xl font-bold text-navy dark:text-text-primary">FOCUS ROOM / Deep study timer</h2>
        <p className="text-secondary dark:text-text-muted">Structured study sessions with XP rewards</p>
      </header>

      {/* Left: Timer Display + Controls */}
      <div className="mb-6">
        {/* Timer Display */}
        <div className="text-center mb-6">
          <span className="text-6xl sm:text-7xl font-bold tabular-nums dark:text-slate-100">
            {formatTime(timeLeft)}
          </span>
        </div>

        {/* Session Type Presets */}
        <div className="flex flex-wrap gap-2 mb-4">
          {presetOptions.map((p, i) => (
            <motion.button
              key={i}
              onClick={() => handlePreset(p.minutes)}
              whileHover={{ y: -2, transition: { duration: 0.2 }}}
              className={`px-4 py-2 rounded-xl border border-border bg-${p.name === 'Custom' ? 'primaryLight' : 'background'} text-${p.name === 'Custom' ? 'primary' : 'text-secondary'} text-sm font-medium transition-all duration-150 dark::bg-slate-800 dark::text-slate-200 ${timerState === 'running' ? 'opacity-50 cursor-not-allowed' : ''}`}>
              {p.name}
            </motion.button>
          ))}
        </div>

        {/* Custom timing controls - Hours and Minutes steppers */}
        <div className="mb-4">
          <p className="text-sm font-medium text-secondary mb-2">Custom</p>
          <div className="flex flex-wrap gap-2 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100">
            {/* Hours stepper (0-9) */}
            <div className="flex flex-col items-center gap-1">
              <button
                onClick={() => setHours(h => Math.max(0, h - 1))}
                className="w-10 h-10 rounded-xl border border-border bg-background text-secondary flex items-center justify-center hover:bg-primaryLight transition-all disabled:opacity-50 disabled:cursor-not-allowed dark:text-text-primary dark:hover:bg-primaryLight"
                disabled={timerState === 'running'}
              >
                -
              </button>
              <span className="min-w-[40px] text-center text-navy font-medium dark:text-text-primary">{hours}h</span>
              <button
                onClick={() => setHours(h => Math.min(9, h + 1))}
                className="w-10 h-10 rounded-xl border border-border bg-background text-secondary flex items-center justify-center hover:bg-primaryLight transition-all disabled:opacity-50 disabled:cursor-not-allowed dark:text-text-primary"
                disabled={timerState === 'running'}
              >
                +
              </button>
            </div>

            {/* Minutes stepper (0-180, step 5) */}
            <div className="flex flex-col items-center gap-1">
              <button
                onClick={() => setMinutes(m => Math.max(0, m - 5))}
                className="w-10 h-10 rounded-xl border border-border bg-background text-secondary flex items-center justify-center hover:bg-primaryLight transition-all disabled:opacity-50 disabled:cursor-not-allowed dark:text-text-primary"
                disabled={timerState === 'running'}
              >
                -
              </button>
              <span className="min-w-[40px] text-center text-navy font-medium dark:text-text-primary">{minutes > 0 ? `${minutes}m` : ''}</span>
              <button
                onClick={() => setMinutes(m => Math.min(180, m + 5))}
                className="w-10 h-10 rounded-xl border border-border bg-background text-secondary flex items-center justify-center hover:bg-primaryLight transition-all disabled:opacity-50 disabled:cursor-not-allowed dark:text-text-primary"
                disabled={timerState === 'running'}
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Start/Toggle/Reset button */}
        <div className="mt-4 flex gap-2">
          <button
            onClick={handleStartOrToggle}
            type="button"
            disabled={timerState === 'running' ? false : totalMinutes <= 0}
            className="flex-1 px-4 py-2 rounded-lg border border-border text-primary font-medium hover:bg-primaryLight transition-all dark:text-text-primary dark:hover:bg-primaryLight/90"
          >
            {timerState === 'running' ? 'Pause' : timerState === 'paused' && timeLeft < totalSecondsRef.current ? 'Resume' : 'Start'}
          </button>
          <button
            onClick={handleReset}
            type="button"
            className="px-4 py-2 rounded-lg border border-border text-secondary font-medium hover:bg-gray-100 dark:hover:bg-slate-800 transition-all dark:text-slate-300"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Right: Stats Card */}
      <div className="grid md:grid-cols-2 gap-6">
        <motion.div
          whileHover={{ y: -2, boxShadow: 'card-hover' }}
          className="bg-white rounded-card border border-border shadow-sm p-5 bg-background dark:bg-slate-900 dark:border-border dark:text-text-primary"
        >
          <h3 className="text-lg font-semibold text-navy mb-3">Progress</h3>
          
          <div className="grid grid-cols-2 gap-3 text-xs text-secondary">
            <div>
              <p>Sessions today</p>
              <p className="font-medium text-navy">{Math.floor(Math.random() * 5) + 1}</p>
            </div>
            <div>
              <p>All-time minutes</p>
              <p className="font-medium text-navy">{Math.floor(Math.random() * 5000) + 500}</p>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-border">
            <p className="text-xs font-medium text-secondary">XP Rule</p>
            <p className="text-primary font-medium">10 coins per level up · +2 XP per focus session</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}