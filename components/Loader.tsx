
import React from 'react';

const Loader: React.FC = () => {
  return (
    <div className="w-full bg-white dark:bg-slate-800/40 rounded-[2.5rem] border border-slate-200 dark:border-slate-700 overflow-hidden shadow-2xl p-12" role="status" aria-label="Loading">
      <div className="flex flex-col items-center justify-center space-y-6">
        <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
        <div className="text-center">
          <p className="text-slate-900 dark:text-white font-black uppercase tracking-widest text-xs">Chef is working...</p>
          <p className="text-slate-500 text-[10px] mt-2 font-medium">Please wait while we curate your gourmet experience.</p>
        </div>
      </div>
    </div>
  );
};

export default Loader;
