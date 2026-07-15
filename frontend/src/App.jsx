import React from 'react';
import Dashboard from './pages/Dashboard';
import { Image as ImageIcon, Sparkles } from 'lucide-react';

function App() {
  return (
    <div className="min-h-screen bg-dark-bg text-slate-200 flex flex-col">
      {/* Visual background decorations */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none -z-10 grid-mesh opacity-30" />
      <div className="fixed top-1/4 left-1/3 w-[50rem] h-[50rem] rounded-full glow-blur-blue pointer-events-none -z-10" />
      <div className="fixed bottom-1/4 right-1/4 w-[40rem] h-[40rem] rounded-full glow-blur-emerald pointer-events-none -z-10" />

      {/* 1. Brand Header Top Bar */}
      <header className="w-full h-16 glass-panel border-b border-glass-border px-6 md:px-12 flex items-center justify-between z-40 sticky top-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-accent-blue to-accent-emerald flex items-center justify-center shadow-lg shadow-blue-500/20">
            <ImageIcon className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-sm md:text-base tracking-wide bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
              Image Optimization
            </h1>
            <span className="text-[9px] text-accent-emerald font-semibold uppercase tracking-widest block -mt-0.5">
              <Sparkles className="w-2 h-2 inline mr-0.5 -mt-0.5" /> v2.0.0
            </span>
          </div>
        </div>
      </header>

      {/* 2. Primary Centered Container */}
      <main className="flex-grow max-w-7xl w-full mx-auto p-4 md:p-8">
        <Dashboard />
      </main>
    </div>
  );
}

export default App;
