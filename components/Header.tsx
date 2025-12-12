import React from 'react';
import { Compass, FileSearch, HelpCircle } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="border-b border-slate-700 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-blueprint-600 p-2 rounded-lg shadow-lg shadow-blueprint-900/50">
            <Compass className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-100 tracking-tight">EngiView</h1>
            <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold">Engineering Review System</p>
          </div>
        </div>
        
        <nav className="hidden md:flex items-center gap-6">
          <div className="flex items-center gap-2 text-sm text-slate-300 hover:text-white transition-colors cursor-pointer">
            <FileSearch className="w-4 h-4" />
            <span>History</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-300 hover:text-white transition-colors cursor-pointer">
            <HelpCircle className="w-4 h-4" />
            <span>Help</span>
          </div>
        </nav>
      </div>
    </header>
  );
};