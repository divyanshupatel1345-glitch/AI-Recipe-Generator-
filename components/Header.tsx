
import React from 'react';
import { LogicMintLogoIcon, SunIcon, MoonIcon } from './icons.tsx';

interface HeaderProps {
    theme: 'light' | 'dark';
    toggleTheme: () => void;
}

const Header: React.FC<HeaderProps> = ({ theme, toggleTheme }) => {
  return (
    <nav className="w-full border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-0 z-[40] transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
             <div 
                className="flex items-center gap-2 cursor-pointer" 
                onClick={() => window.location.reload()}
                role="button"
                tabIndex={0}
             >
                 <LogicMintLogoIcon className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
                 <span className="text-xl font-black text-slate-950 dark:text-white uppercase tracking-tighter">
                    LogicMint Tools
                 </span>
             </div>
             
             <button
                onClick={toggleTheme}
                className="p-2 rounded-xl bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100 transition-all"
                aria-label="Toggle theme"
             >
                {theme === 'dark' ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
             </button>
        </div>
    </nav>
  );
};

export default Header;
