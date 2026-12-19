import React from 'react';

export default function AIHub() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {['Planner Agent', 'Quiz Agent', 'Exam Agent'].map(agent => (
            <div key={agent} className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                <h3 className="font-bold mb-2">{agent}</h3>
                <p className="text-sm text-slate-400">AI service not connected.</p>
            </div>
        ))}
    </div>
  );
}
