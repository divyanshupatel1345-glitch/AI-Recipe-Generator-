
import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="w-full max-w-4xl text-center pb-10 pt-6 text-slate-600 dark:text-slate-500 text-xs sm:text-sm mt-auto border-t border-slate-200 dark:border-slate-800">
      <p className="font-bold uppercase tracking-[0.2em] mb-2">&copy; {new Date().getFullYear()} LogicMint Tools</p>
      <p className="font-medium opacity-80">Gourmet Intelligence Engine. Powered by Gemini.</p>
    </footer>
  );
};

export default Footer;
