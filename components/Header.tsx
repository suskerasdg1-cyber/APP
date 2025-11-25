import React from 'react';
import { Sparkles, Info } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-slate-100 shadow-sm">
      <div className="max-w-3xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="bg-teal-50 p-2 rounded-xl">
             <Sparkles className="text-teal-600" size={20} />
          </div>
          <div>
            <h1 className="font-semibold text-slate-800 tracking-tight">SereneMind</h1>
            <p className="text-xs text-slate-500 font-medium">Always here to listen</p>
          </div>
        </div>
        
        <button 
          className="p-2 text-slate-400 hover:text-teal-600 transition-colors duration-200"
          title="About SereneMind"
          onClick={() => alert("SereneMind is an AI companion powered by Gemini. It is not a replacement for professional therapy. In an emergency, please call your local emergency number.")}
        >
          <Info size={20} />
        </button>
      </div>
    </header>
  );
};