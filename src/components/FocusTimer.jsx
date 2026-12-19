import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, Square, RotateCcw } from 'lucide-react';
import { calculateLevelProgress } from '../lib/gameLogic';

export default function FocusTimer({ onComplete, setStatus }) {
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(25);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [state, setState] = useState('idle');
  const [sessionType, setSessionType] = useState('classic');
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

  const presetOptions = [
    { name: 'Classic', work: 25, break: 5 },
    { name: 'Deep Work', work: 50, break: 10 },
    { name: 'Mock Test', work: 90, break: 15 },
  ];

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

  const toggleTimer = () => {
    if (state === 'running') {
      clearInterval(intervalRef.current);
      setState('paused');
    } else if (state === 'paused') {
      clearInterval(intervalRef.current);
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
    } else {
      // idle state - start timer
      if (hours === 0 && minutes === 0) return;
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
    }
  };

  const stopTimer = () => { clearInterval(intervalRef.current); setState('idle'); setTimeLeft(hours * 3600 + minutes * 60); };

  const updateDuration = (h, m) => {
    if (state !== 'idle') return;
    setHours(Math.min(120, Math.max(0, h)));
    setMinutes(Math.min(59, Math.max(0, m)));
    setTimeLeft(h * 3600 + m * 60);
  };

  const totalMinutes = hours * 60 + minutes;

  return (
    <div className="bg-white rounded-card border border-border shadow-sm p-6 md:p-8 max-w-xl mx-auto dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100">
      {/* Header */}
      <header className="mb-6">
        <h2 className="text-2xl font-bold text-navy dark:text-slate-100">FOCUS ROOM / Deep study timer</h2>
        <p className="text-secondary">Structured study sessions with XP rewards</p>
      </header>

      {/* Left: Focus/Break Toggle + Progress Ring */}
      <div className="mb-6">
        {/* Session Type Presets */}
        <div className="flex flex-wrap gap-2 mb-4">
          {presetOptions.map((p, i) => (
            <motion.button
              key={i}
              onClick={() => {
                setSessionType(p.name);
                setHours(p.work);
                setMinutes(0);
                setTimeLeft(p.work * 60);
              }}
              whileHover={{ y: -2, transition: { duration: 0.2 }}}
              className={`px-4 py-2 rounded-xl border border-border bg-${sessionType === p.name ? 'primaryLight' : 'background'} text-${sessionType === p.name ? 'primary' : 'text-secondary'} text-sm font-medium transition-all duration-150 dark:bg-slate-800 dark:text-slate-200`}
            >
              {p.name}
            </motion.button>
          ))}
        </div>

        {/* Focus/Break Toggle - keep only Mode row, remove duplicate Resume button */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-sm text-secondary mb-2">
            <span>Mode</span>
            <span>{state === 'running' ? 'Break' : 'Focus'}</span>
          </div>
        </div>

        {/* Circular Progress Ring Container */}
        <div className="relative w-56 h-56 mx-auto flex items-center justify-center mb-6">
          {/* Timer label and countdown inside the circle */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            {/* FOCUS SESSION label - small uppercase */}
            <span className="text-[10px] font-semibold tracking-wider uppercase text-slate-500 dark:text-slate-400 mb-2">
              FOCUS SESSION
            </span>
            {/* Large timer - tabular nums */}
            <span className="text-4xl sm:text-5xl font-bold tabular-nums dark:text-slate-100">
              {formatTime(timeLeft)}
            </span>
          </div>

          {/* Circular Progress Ring */}
          {state === 'running' && (
            <motion.div
              className="absolute inset-0 rounded-full border-4 border-primary"
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            />
          )}

          {/* Center circle with empty ring background */}
          <div className="absolute inset-0 rounded-full border-4 border-border" />
        </div>

        {/* Buttons outside and below the circle */}
        <div className="mt-6 flex items-center justify-center gap-3">
          {/* Resume/Pause button - compact */}
          <button
            onClick={toggleTimer}
            className="px-4 py-2 rounded-lg border border-border text-primary font-medium hover:bg-primaryLight transition-all"
          >
            {state === 'running' ? 'Pause' : state === 'paused' ? 'Resume' : 'Start'}
          </button>
          {/* Reset button */}
          <button
            onClick={stopTimer}
            className="px-4 py-2 rounded-lg border border-border text-secondary font-medium hover:bg-gray-100 transition-all"
          >
            Reset
          </button>
        </div>

        {/* XP Pill */}
        {state !== 'idle' && (
          <div className="bg-primaryLight text-primary px-4 py-3 rounded-xl text-center text-sm mt-3 dark:bg-slate-800 dark:text-slate-100">
            <span className="font-medium">+2 XP on finish</span>
          </div>
        )}
      </div>

      {/* Right: Session Setup + Progress Card Column */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Session Setup Card */}
        <motion.div
          whileHover={{ y: -2, boxShadow: 'card-hover' }}
          className="bg-white rounded-card border border-border shadow-sm p-5"
        >
          <h3 className="text-lg font-semibold text-navy mb-4">Session Setup</h3>
          
          {/* Presets */}
          <div className="mb-4">
            <p className="text-sm font-medium text-secondary mb-2">Presets</p>
            <div className="flex flex-wrap gap-1">
              {presetOptions.map((p, i) => (
                <motion.button
                  key={i}
                  onClick={() => {
                    setSessionType(p.name);
                    setHours(p.work);
                    setMinutes(0);
                    setTimeLeft(p.work * 60);
                  }}
                  whileHover={{ y: -2, transition: { duration: 0.2 }}}
                  className={`px-3 py-1.5 rounded-xl border border-border text-xs font-medium transition-all ${
                    sessionType === p.name ? 'bg-primaryLight text-primary' : 'text-secondary'
                  }`}
                >
                  {p.work > 60 ? `${p.work/60}h ${p.work%60}m` : `${p.work}m`}
                </motion.button>
              ))}
            </div>
          </div>

          {/* -/+ Steppers */}
          <div className="mt-4">
            <p className="text-sm font-medium text-secondary mb-2">Focus Time</p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => updateDuration(hours - 1, minutes)}
                className="w-10 h-10 rounded-xl border border-border bg-background text-secondary flex items-center justify-center hover:bg-primaryLight transition-all"
              >
                -
              </button>
              <span className="min-w-[40px] text-center text-navy font-medium">
                {hours}h {minutes > 0 ? `${minutes}m` : ''}
              </span>
              <button
                onClick={() => updateDuration(hours + 1, minutes)}
                className="w-10 h-10 rounded-xl border border-border bg-background text-secondary flex items-center justify-center hover:bg-primaryLight transition-all"
              >
                +
              </button>
            </div>
          </div>

          {/* Break Time */}
          <div className="mt-4">
            <p className="text-sm font-medium text-secondary mb-2">Break Time</p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => updateDuration(0, minutes > 5 ? minutes - 5 : 5)}
                className="w-10 h-10 rounded-xl border border-border bg-background text-secondary flex items-center justify-center hover:bg-primaryLight transition-all"
              >
                -
              </button>
              <span className="min-w-[40px] text-center text-navy font-medium">{minutes}m</span>
              <button
                onClick={() => updateDuration(0, minutes + 5)}
                className="w-10 h-10 rounded-xl border border-border bg-background text-secondary flex items-center justify-center hover:bg-primaryLight transition-all"
              >
                +
              </button>
            </div>
          </div>
        </motion.div>

        {/* Progress Card */}
        <motion.div
          whileHover={{ y: -2, boxShadow: 'card-hover' }}
          className="bg-white rounded-card border border-border shadow-sm p-5"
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