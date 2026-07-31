import React from 'react';
import { BarChart3, Github, Twitter, Linkedin } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#020617] text-slate-400 py-12 border-t border-slate-800 relative overflow-hidden">
      {/* Ambient background */}
      <div className="absolute inset-0 bg-chart-grid opacity-5 pointer-events-none"></div>
      
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4 text-white">
              <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.3)]">
                <BarChart3 className="w-5 h-5" />
              </div>
              <span className="font-bold text-lg tracking-tight">Trade<span className="text-emerald-500">Map</span> AI</span>
            </div>
            <p className="text-sm leading-relaxed max-w-xs text-slate-500">
              The premier platform for visualizing market strategies. Master Forex, Crypto, and Binary options with AI-guided roadmaps.
            </p>
          </div>
          
          <div>
            <h4 className="text-slate-200 font-bold mb-4 uppercase text-xs tracking-wider">Market Data</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-emerald-400 transition-colors">Live Charts</a></li>
              <li><a href="#" className="hover:text-emerald-400 transition-colors">Economic Calendar</a></li>
              <li><a href="#" className="hover:text-emerald-400 transition-colors">Volatility Index</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-slate-200 font-bold mb-4 uppercase text-xs tracking-wider">Company</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-emerald-400 transition-colors">Risk Disclosure</a></li>
              <li><a href="#" className="hover:text-emerald-400 transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-emerald-400 transition-colors">Terms of Service</a></li>
            </ul>
          </div>
        </div>
        
        <div className="pt-8 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-mono text-slate-600">
          <p>© {new Date().getFullYear()} TradeMap AI. Trading involves substantial risk.</p>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-emerald-400 transition-colors"><Github className="w-4 h-4" /></a>
            <a href="#" className="hover:text-emerald-400 transition-colors"><Twitter className="w-4 h-4" /></a>
            <a href="#" className="hover:text-emerald-400 transition-colors"><Linkedin className="w-4 h-4" /></a>
          </div>
        </div>
      </div>
    </footer>
  );
};