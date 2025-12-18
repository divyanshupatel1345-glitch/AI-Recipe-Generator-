
import React from 'react';
import { LogicMintLogoIcon, SunIcon, MoonIcon } from './icons.tsx';

interface HeaderProps {
    theme: 'light' | 'dark';
    toggleTheme: () => void;
}

const Header: React.FC<HeaderProps> = ({ theme, toggleTheme }) => {
  return (
    <nav className="w-full border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl sticky top-0 z-50 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between">
             <div 
                className="flex items-center gap-2 group cursor-pointer hover:opacity-95 transition-all focus:outline-none focus:ring-2 focus:ring-cyan-500 rounded-lg p-1" 
                onClick={() => window.location.reload()}
                role="button"
                tabIndex={0}
                aria-label="Reload page and start over"
                onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        window.location.reload();
                    }
                }}
             >
                 <div className="text-cyan-700 dark:text-cyan-400 p-1.5 bg-cyan-100 dark:bg-cyan-500/10 rounded-xl group-hover:bg-cyan-200 dark:group-hover:bg-cyan-500/20 transition-colors shadow-sm">
                     <LogicMintLogoIcon className="w-6 h-6 sm:w-8 sm:h-8" />
                 </div>
                 <span className="text-xl sm:text-2xl font-black text-slate-950 dark:text-white tracking-tighter truncate uppercase">
                    LogicMint <span className="text-cyan-700 dark:text-cyan-400">Tools</span>
                 </span>
             </div>
             
             <div className="flex items-center gap-5">
                 <a href="https://logicmint-tools.com" className="text-sm font-bold text-slate-700 hover:text-cyan-700 dark:text-slate-300 dark:hover:text-cyan-400 transition-colors hidden sm:block uppercase tracking-wider">
                     Explore Tools
                 </a>
                 <button
                    onClick={toggleTheme}
                    className="p-2.5 rounded-2xl bg-slate-100 text-slate-800 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 transition-all shadow-sm active:scale-95"
                    title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                    aria-label="Toggle theme"
                 >
                    {theme === 'dark' ? (
                        <SunIcon className="w-5.5 h-5.5" />
                    ) : (
                        <MoonIcon className="w-5.5 h-5.5" />
                    )}
                 </button>
             </div>
        </div>
    </nav>
  );
};

export default Header;
