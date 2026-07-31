import React from 'react';
import { MindMapNode } from '../types';
import { Clock, Map, ArrowRight, Compass, Zap, TrendingUp } from 'lucide-react';
import { Footer } from './Footer';

interface UserLandingProps {
  roadmaps: MindMapNode[];
  onSelect: (id: string) => void;
}

export const UserLanding: React.FC<UserLandingProps> = ({ roadmaps, onSelect }) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#020617] text-slate-200">
      {/* Hero Section */}
      <div className="relative bg-slate-900 border-b border-slate-800 pt-20 pb-24 px-6 overflow-hidden">
         {/* Abstract Chart Background */}
         <div className="absolute inset-0 opacity-10 pointer-events-none bg-chart-grid"></div>
         <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-[#020617] to-transparent"></div>

        <div className="max-w-4xl mx-auto text-center space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-bold uppercase tracking-wide mb-2 animate-pulse">
            <TrendingUp className="w-3 h-3" />
            <span>Market Ready Curriculum</span>
          </div>
          <h1 className="text-4xl md:text-7xl font-black text-white tracking-tight">
            Master the <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-500">Markets</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed font-light">
            Professional trading roadmaps for Forex, Crypto, and Binary Options. 
            Visualize your path to profitability with our interactive strategy maps.
          </p>
        </div>
      </div>

      {/* Grid Section */}
      <div className="flex-1 max-w-7xl mx-auto px-6 py-16 w-full relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {roadmaps.length === 0 ? (
             <div className="col-span-full text-center py-20 border border-dashed border-slate-800 rounded-3xl">
                <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-600">
                    <Map className="w-8 h-8" />
                </div>
                <h3 className="text-slate-300 font-semibold text-lg">No active signals</h3>
                <p className="text-slate-500 mt-2 font-mono text-sm">Check back for new trading paths.</p>
             </div>
          ) : (
            roadmaps.map((map) => (
                <div 
                    key={map.id} 
                    onClick={() => onSelect(map.id)}
                    className="group bg-slate-900 rounded-2xl border border-slate-800 p-6 cursor-pointer hover:border-emerald-500/50 hover:shadow-[0_0_30px_rgba(16,185,129,0.1)] transition-all duration-300 flex flex-col h-full relative overflow-hidden"
                >
                    {/* Card Highlight */}
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-cyan-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>

                    <div className="flex items-start justify-between mb-4">
                        <div className="w-12 h-12 rounded-xl bg-slate-800 text-emerald-400 flex items-center justify-center shadow-inner border border-slate-700 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                            <Compass className="w-6 h-6" />
                        </div>
                        <span className="px-2.5 py-1 rounded bg-slate-800 text-slate-400 text-[10px] font-mono font-medium border border-slate-700 uppercase tracking-wider">
                            {map.metadata?.field || 'General'}
                        </span>
                    </div>
                    
                    <h3 className="text-xl font-bold text-white mb-2 group-hover:text-emerald-400 transition-colors">
                        {map.label}
                    </h3>
                    
                    <p className="text-slate-400 text-sm leading-relaxed line-clamp-3 mb-6 flex-1">
                        {map.description || 'A comprehensive guide to mastering this field, covering all essential modules and topics.'}
                    </p>

                    <div className="pt-4 border-t border-slate-800 flex items-center justify-between mt-auto">
                        <div className="flex items-center gap-1.5 text-slate-500 text-xs font-medium font-mono">
                            <Clock className="w-3.5 h-3.5" />
                            {map.metadata?.duration || 'Self-paced'}
                        </div>
                        <div className="flex items-center gap-1 text-emerald-500 text-sm font-bold group-hover:translate-x-1 transition-transform">
                            View Strategy <ArrowRight className="w-4 h-4" />
                        </div>
                    </div>
                </div>
            ))
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
};