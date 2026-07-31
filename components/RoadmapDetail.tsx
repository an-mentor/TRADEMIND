import React, { useRef, useState } from 'react';
import { MindMapNode } from '../types';
import { MindMapGraph, MindMapGraphRef } from './MindMapGraph';
import { RoadmapHero } from './RoadmapHero';
import { FAQSection } from './FAQSection';
import { Footer } from './Footer';
import { Info, Download, PlayCircle, X, MousePointer2, Move } from 'lucide-react';

interface RoadmapDetailProps {
  roadmap: MindMapNode;
  onBack: () => void;
  onNodeClick: (node: MindMapNode) => void;
  isAuthenticated: boolean;
  onAuthRequired: () => void;
  onBegin: () => void; 
}

export const RoadmapDetail: React.FC<RoadmapDetailProps> = ({ 
  roadmap, 
  onBack, 
  onNodeClick, 
  isAuthenticated, 
  onAuthRequired,
  onBegin
}) => {
  const graphRef = useRef<MindMapGraphRef>(null);
  const [isTourOpen, setIsTourOpen] = useState(false);

  const handleDownload = () => {
      if (isAuthenticated) {
          graphRef.current?.downloadRoadmap();
      } else {
          onAuthRequired();
      }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#020617] relative">
      
      <RoadmapHero roadmap={roadmap} onBack={onBack} />

      {/* Mindmap Section */}
      <div className="w-full bg-[#020617] py-12 px-6 flex justify-center relative z-0">
         <div className="max-w-7xl w-full h-[700px] relative border border-slate-800 rounded-xl overflow-hidden shadow-2xl bg-slate-900">
             
             {/* Header Overlay */}
             <div className="absolute top-4 left-6 z-10 bg-slate-900/90 backdrop-blur px-4 py-2 rounded-full shadow-lg border border-slate-700 text-xs font-bold text-slate-300 flex items-center gap-2 font-mono">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                LIVE MARKET VIEW &bull; INTERACTIVE
             </div>

             {/* TOOLBAR */}
             <div className="absolute top-4 right-6 z-10 flex flex-col gap-2">
                <button 
                    onClick={() => setIsTourOpen(true)}
                    className="w-10 h-10 bg-slate-800 rounded-full shadow-md border border-slate-700 flex items-center justify-center text-slate-400 hover:text-emerald-400 hover:border-emerald-500/50 transition-all tooltip-trigger"
                    title="Start Tour"
                >
                    <Info className="w-5 h-5" />
                </button>
                
                <button 
                    onClick={handleDownload}
                    className="w-10 h-10 bg-slate-800 rounded-full shadow-md border border-slate-700 flex items-center justify-center text-slate-400 hover:text-emerald-400 hover:border-emerald-500/50 transition-all"
                    title={isAuthenticated ? "Download Chart (PNG)" : "Login to Download"}
                >
                    <Download className="w-5 h-5" />
                </button>
             </div>

             {/* Floating Begin Button */}
             <div className="absolute bottom-8 right-8 z-10">
                 <button 
                    onClick={onBegin}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-full font-bold shadow-[0_0_20px_rgba(16,185,129,0.4)] hover:shadow-[0_0_30px_rgba(16,185,129,0.6)] transition-all flex items-center gap-2 transform hover:-translate-y-1 border border-emerald-400"
                 >
                    <PlayCircle className="w-5 h-5" />
                    EXECUTE STRATEGY
                 </button>
             </div>

             {/* GRAPH */}
             <MindMapGraph 
                ref={graphRef}
                data={roadmap} 
                onNodeClick={onNodeClick} 
             />

             {/* TOUR OVERLAY */}
             {isTourOpen && (
                 <div className="absolute inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center animate-fade-in">
                     <div className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl max-w-md p-8 relative">
                         <button 
                            onClick={() => setIsTourOpen(false)}
                            className="absolute top-4 right-4 text-slate-500 hover:text-white"
                         >
                             <X className="w-5 h-5" />
                         </button>
                         
                         <div className="text-center mb-6">
                             <div className="w-12 h-12 bg-slate-800 text-emerald-400 rounded-xl flex items-center justify-center mx-auto mb-4 border border-slate-700">
                                 <Info className="w-6 h-6" />
                             </div>
                             <h3 className="text-xl font-bold text-white">Platform Guide</h3>
                         </div>

                         <div className="space-y-4 text-sm text-slate-400">
                             <div className="flex items-center gap-4 p-3 bg-slate-800/50 rounded-xl border border-slate-800">
                                 <MousePointer2 className="w-5 h-5 text-emerald-500" />
                                 <p><span className="font-bold text-slate-200">Click Nodes</span> to drill down into specific trading modules.</p>
                             </div>
                             <div className="flex items-center gap-4 p-3 bg-slate-800/50 rounded-xl border border-slate-800">
                                 <Move className="w-5 h-5 text-emerald-500" />
                                 <p><span className="font-bold text-slate-200">Pan & Zoom</span> to analyze the full market structure.</p>
                             </div>
                             <div className="flex items-center gap-4 p-3 bg-slate-800/50 rounded-xl border border-slate-800">
                                 <Download className="w-5 h-5 text-emerald-500" />
                                 <p><span className="font-bold text-slate-200">Export</span> your roadmap for offline strategy review.</p>
                             </div>
                         </div>

                         <button 
                            onClick={() => setIsTourOpen(false)}
                            className="w-full mt-8 bg-emerald-600 text-white py-3 rounded-xl font-bold hover:bg-emerald-500 transition-colors"
                        >
                            Enter Market
                        </button>
                     </div>
                 </div>
             )}
         </div>
      </div>

      <FAQSection />
      <Footer />
    </div>
  );
};