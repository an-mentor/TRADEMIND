import React from 'react';
import { MindMapNode } from '../types';
import { RoadmapHero } from './RoadmapHero';
import { FAQSection } from './FAQSection';
import { Footer } from './Footer';
import { CheckCircle2, PlayCircle, HelpCircle, Target, FileText, BarChart2 } from 'lucide-react';

interface CourseViewProps {
  roadmap: MindMapNode;
  completedTopicIds: Set<string>;
  onBack: () => void;
  onSelectTopic: (topic: MindMapNode) => void;
}

export const CourseView: React.FC<CourseViewProps> = ({ roadmap, completedTopicIds, onBack, onSelectTopic }) => {
  const phases = roadmap.children || [];

  const getPhaseProgress = (phase: MindMapNode) => {
      let totalTopics = 0;
      let completedTopics = 0;

      if (phase.children) {
          phase.children.forEach(module => {
               if (!module.children || module.children.length === 0) {
                    totalTopics++;
                    if (completedTopicIds.has(module.id)) completedTopics++;
               } else {
                   module.children.forEach(topic => {
                      totalTopics++;
                      if (completedTopicIds.has(topic.id)) {
                          completedTopics++;
                      }
                  });
               }
          });
      }

      const percentage = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;
      return { total: totalTopics, completed: completedTopics, percentage };
  };

  const getIconForType = (type: string | undefined) => {
      switch(type) {
          case 'quiz': return <HelpCircle className="w-5 h-5" />;
          case 'miniproject': return <Target className="w-5 h-5" />;
          case 'project': return <Target className="w-5 h-5" />;
          default: return <PlayCircle className="w-5 h-5" />;
      }
  };

  const getBgForType = (type: string | undefined, isCompleted: boolean) => {
      if (isCompleted) return 'bg-emerald-950/20 border-emerald-900/50 hover:bg-emerald-900/20';
      
      switch(type) {
          case 'quiz': return 'bg-rose-950/10 border-rose-900/30 hover:bg-rose-900/20 hover:border-rose-800';
          case 'miniproject': return 'bg-amber-950/10 border-amber-900/30 hover:bg-amber-900/20 hover:border-amber-800';
          case 'project': return 'bg-amber-950/20 border-amber-900/50 hover:bg-amber-900/30 hover:border-amber-700';
          default: return 'bg-slate-900/50 border-transparent hover:bg-slate-800 hover:border-slate-700';
      }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#020617] text-slate-200">
      <RoadmapHero roadmap={roadmap} onBack={onBack} />

      <div className="flex-1 max-w-4xl mx-auto w-full px-6 -mt-8 mb-20 relative z-20">
         <div className="bg-slate-900 rounded-2xl shadow-2xl border border-slate-800 overflow-hidden">
             <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-900">
                 <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <BarChart2 className="w-5 h-5 text-emerald-500" />
                    Trading Syllabus
                 </h2>
                 <span className="text-xs font-bold font-mono bg-slate-800 text-slate-300 px-3 py-1 rounded border border-slate-700">
                    {(phases.length)} PHASES
                 </span>
             </div>
             
             <div className="divide-y divide-slate-800">
                 {phases.map((phase, index) => {
                     const progress = getPhaseProgress(phase);
                     
                     return (
                     <div key={phase.id} className="p-6 bg-slate-900">
                         <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                             <div className="flex items-center gap-4">
                                <div className={`w-8 h-8 rounded flex items-center justify-center font-bold font-mono text-sm shadow-sm transition-colors border ${progress.percentage === 100 ? 'bg-emerald-600 border-emerald-500 text-white' : 'bg-slate-800 border-slate-700 text-slate-400'}`}>
                                    {progress.percentage === 100 ? <CheckCircle2 className="w-5 h-5" /> : `0${index + 1}`}
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-white tracking-tight">{phase.label}</h3>
                                    <div className="flex items-center gap-2 text-xs text-slate-500 md:hidden mt-1 font-mono">
                                        <span>{progress.completed}/{progress.total} CMPL</span>
                                    </div>
                                </div>
                             </div>

                             <div className="w-full md:w-48">
                                <div className="flex justify-between text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">
                                    <span className="hidden md:inline">Volume</span>
                                    <span className={progress.percentage === 100 ? 'text-emerald-500' : ''}>{progress.percentage}%</span>
                                </div>
                                <div className="w-full bg-slate-800 rounded-sm h-2 overflow-hidden">
                                    <div 
                                        className={`h-2 rounded-sm transition-all duration-500 ${progress.percentage === 100 ? 'bg-emerald-500' : 'bg-emerald-600/60'}`} 
                                        style={{ width: `${progress.percentage}%` }}
                                    ></div>
                                </div>
                             </div>
                         </div>
                         
                         <div className="space-y-4 pl-3 md:pl-12 border-l border-slate-800 ml-4">
                             {phase.children?.map((module) => {
                                 const isLeaf = !module.children || module.children.length === 0;
                                 
                                 if (isLeaf && (module.metadata?.type === 'miniproject' || module.metadata?.type === 'quiz' || module.metadata?.type === 'project')) {
                                     const isCompleted = completedTopicIds.has(module.id);
                                     return (
                                        <div 
                                            key={module.id}
                                            onClick={() => onSelectTopic(module)}
                                            className={`group flex items-center gap-3 p-3 rounded border cursor-pointer transition-all ${getBgForType(module.metadata?.type, isCompleted)}`}
                                        >
                                            <div className={`transition-colors ${isCompleted ? 'text-emerald-500' : (module.metadata?.type === 'miniproject' ? 'text-amber-500' : (module.metadata?.type === 'project' ? 'text-amber-400' : 'text-rose-500'))}`}>
                                                {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : getIconForType(module.metadata?.type)}
                                            </div>
                                            <div className="flex-1">
                                                <p className={`text-sm font-bold transition-colors ${isCompleted ? 'text-slate-500 line-through' : 'text-slate-200 group-hover:text-white'}`}>
                                                    {module.label}
                                                </p>
                                                <p className="text-xs text-slate-500 line-clamp-1 font-mono">{module.description}</p>
                                            </div>
                                            {isCompleted && <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/50 border border-emerald-900 px-2 py-0.5 rounded">EXECUTED</span>}
                                        </div>
                                     )
                                 }

                                 // Regular Module with Topics
                                 return (
                                 <div key={module.id} className="bg-slate-800/30 rounded p-4 border border-slate-800/50">
                                     <div className="flex items-center justify-between mb-3">
                                         <h4 className="font-semibold text-slate-300 text-sm">{module.label}</h4>
                                         <span className="text-[10px] text-slate-500 font-mono bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800">{module.metadata?.duration}</span>
                                     </div>
                                     
                                     <div className="space-y-2">
                                         {module.children?.map((topic) => {
                                             const isCompleted = completedTopicIds.has(topic.id);
                                             const type = topic.metadata?.type;
                                             return (
                                             <div 
                                                key={topic.id}
                                                onClick={() => onSelectTopic(topic)}
                                                className={`group flex items-center gap-3 p-2 rounded border cursor-pointer transition-all ${getBgForType(type, isCompleted)}`}
                                             >
                                                 <div className={`transition-colors ${isCompleted ? 'text-emerald-500' : 'text-slate-600 group-hover:text-emerald-400'}`}>
                                                     {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : getIconForType(type)}
                                                 </div>
                                                 <div className="flex-1">
                                                     <p className={`text-sm font-medium transition-colors ${isCompleted ? 'text-slate-600 line-through' : 'text-slate-300 group-hover:text-white'}`}>
                                                         {topic.label}
                                                     </p>
                                                     {topic.description && !isCompleted && (
                                                         <p className="text-xs text-slate-500 line-clamp-1 font-mono opacity-70">{topic.description}</p>
                                                     )}
                                                 </div>
                                                 {isCompleted && <span className="text-[10px] font-bold text-emerald-500 bg-emerald-950/30 border border-emerald-900 px-2 py-0.5 rounded">DONE</span>}
                                             </div>
                                         )})}
                                     </div>
                                 </div>
                             )})}
                         </div>
                     </div>
                 )})}
             </div>
         </div>
      </div>

      <FAQSection />
      <Footer />
    </div>
  );
};