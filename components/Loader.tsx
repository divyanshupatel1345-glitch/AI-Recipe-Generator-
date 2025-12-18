
import React from 'react';

const Loader: React.FC = () => {
  return (
    <div className="w-full bg-white dark:bg-slate-800/40 rounded-[2.5rem] border border-slate-200 dark:border-slate-700 overflow-hidden shadow-2xl animate-pulse" role="status" aria-label="Curating recipe">
      {/* Skeleton Image Area */}
      <div className="w-full h-64 sm:h-80 md:h-[32rem] bg-slate-200 dark:bg-slate-700/50"></div>
      
      <div className="p-8 sm:p-12 space-y-10">
        <div className="space-y-4">
          <div className="h-14 w-3/4 bg-slate-200 dark:bg-slate-700/50 rounded-2xl"></div>
          <div className="h-6 w-full bg-slate-100 dark:bg-slate-800/50 rounded-xl"></div>
          <div className="h-6 w-5/6 bg-slate-100 dark:bg-slate-800/50 rounded-xl"></div>
        </div>

        <div className="flex gap-6">
          <div className="h-12 w-36 bg-slate-100 dark:bg-slate-800/50 rounded-2xl"></div>
          <div className="h-12 w-36 bg-slate-100 dark:bg-slate-800/50 rounded-2xl"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          <div className="space-y-6">
            <div className="h-8 w-48 bg-slate-200 dark:bg-slate-700/50 rounded-xl"></div>
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="h-6 w-full bg-slate-100 dark:bg-slate-800/50 rounded-xl"></div>
            ))}
          </div>
          <div className="space-y-6">
            <div className="h-8 w-48 bg-slate-200 dark:bg-slate-700/50 rounded-xl"></div>
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-6 w-full bg-slate-100 dark:bg-slate-800/50 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
      
      <div className="absolute inset-0 flex items-center justify-center bg-white/5 dark:bg-slate-900/5 backdrop-blur-[4px]">
          <div className="flex flex-col items-center p-8 bg-white/90 dark:bg-slate-800/90 rounded-[3rem] shadow-2xl border border-white dark:border-slate-700">
            <div className="w-14 h-14 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin shadow-[0_0_20px_rgba(6,182,212,0.3)]"></div>
            <p className="mt-6 text-slate-950 dark:text-white font-black uppercase tracking-[0.3em] text-[10px] text-center">Architecting your<br/>Masterpiece...</p>
          </div>
      </div>
    </div>
  );
};

export default Loader;
