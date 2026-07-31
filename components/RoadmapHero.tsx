import React from 'react';
import { MindMapNode } from '../types';
import { ArrowLeft, Clock, BookOpen, Briefcase, TrendingUp } from 'lucide-react';

interface RoadmapHeroProps {
  roadmap: MindMapNode;
  onBack?: () => void;
  showBackBtn?: boolean;
}

export const RoadmapHero: React.FC<RoadmapHeroProps> = ({ roadmap, onBack, showBackBtn = true }) => {
  const getTags = (str?: string) => str ? str.split(',').map(s => s.trim()).filter(Boolean) : [];

  const skills = getTags(roadmap.metadata?.skills);
  const prerequisites = getTags(roadmap.metadata?.prerequisites);
  const roles = getTags(roadmap.metadata?.relatedRoles);

  return (
    <div className="bg-slate-950 text-white pt-10 pb-16 relative overflow-hidden flex-shrink-0 border-b border-slate-800">
        {/* Chart Background Pattern */}
        <div className="absolute inset-0 opacity-20 pointer-events-none bg-chart-grid">
        </div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 blur-[100px] rounded-full pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-6 relative z-10">
        {showBackBtn && onBack && (
            <button 
                onClick={onBack}
                className="group flex items-center gap-2 text-slate-500 hover:text-emerald-400 mb-8 transition-colors text-sm font-medium"
            >
                <div className="p-1.5 rounded bg-slate-900 border border-slate-800 group-hover:border-emerald-500/50 transition-colors">
                    <ArrowLeft className="w-4 h-4" />
                </div>
                Back to Dashboard
            </button>
        )}

        <div className="flex flex-col md:flex-row md:items-start justify-between gap-8">
            <div className="max-w-3xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-slate-900 border border-slate-700 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-4 font-mono">
                    <TrendingUp className="w-3 h-3" />
                    {roadmap.metadata?.field || 'Trading Strategy'}
                </div>
                <h1 className="text-4xl md:text-6xl font-black mb-4 leading-tight text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">{roadmap.label}</h1>
                <p className="text-lg text-slate-400 leading-relaxed mb-8 max-w-2xl">
                    {roadmap.description || 'Follow this interactive guide to master the skills required for this role.'}
                </p>

                <div className="flex flex-wrap gap-6 text-sm border-t border-slate-800 pt-6">
                    <div className="flex items-center gap-2">
                        <Clock className="w-5 h-5 text-emerald-500" />
                        <span className="text-slate-500">Duration:</span>
                        <span className="font-semibold text-slate-300 font-mono">{roadmap.metadata?.duration || 'Flexible'}</span>
                    </div>
                    {prerequisites.length > 0 && (
                            <div className="flex items-center gap-2">
                            <BookOpen className="w-5 h-5 text-emerald-500" />
                            <span className="text-slate-500">Prerequisites:</span>
                            <span className="font-semibold text-slate-300">{prerequisites[0]} {prerequisites.length > 1 && `+ ${prerequisites.length - 1} more`}</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Stats/Info Card */}
            <div className="w-full md:w-80 bg-slate-900/80 backdrop-blur border border-slate-700 rounded-xl p-5 space-y-5 shadow-xl">
                    {skills.length > 0 && (
                    <div>
                        <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-3">Technical Skills</h4>
                        <div className="flex flex-wrap gap-2">
                            {skills.map((skill, i) => (
                                <span key={i} className="px-2 py-1 rounded bg-slate-800 border border-slate-700 text-slate-300 text-xs font-medium hover:border-emerald-500/30 transition-colors cursor-default">
                                    {skill}
                                </span>
                            ))}
                        </div>
                    </div>
                    )}
                    {roles.length > 0 && (
                    <div>
                        <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-3">Career Paths</h4>
                        <div className="flex flex-wrap gap-2">
                            {roles.map((role, i) => (
                                <span key={i} className="flex items-center gap-1.5 text-slate-400 text-xs border border-transparent hover:border-slate-700 px-2 py-1 rounded transition-all">
                                    <Briefcase className="w-3 h-3 text-amber-500" /> {role}
                                </span>
                            ))}
                        </div>
                    </div>
                    )}
            </div>
        </div>
        </div>
    </div>
  );
};