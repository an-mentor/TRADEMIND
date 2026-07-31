
import React, { useState, useEffect } from 'react';
import { AdminPanel } from './components/AdminPanel';
import { UserLanding } from './components/UserLanding';
import { RoadmapDetail } from './components/RoadmapDetail';
import { CourseView } from './components/CourseView';
import { TopicDetail } from './components/TopicDetail';
import { TradeBot } from './components/TradeBot';
import { TradeChat } from './components/TradeChat';
import { AuthModal } from './components/AuthModal';
import { RoadmapService } from './services/roadmapService';
import { MindMapNode } from './types';
import { Layout, Edit3, Eye, Loader2, LogOut, User, BarChart3, Bot, MessageSquare } from 'lucide-react';

// Navigation types
type ViewState = 'landing' | 'detail' | 'course' | 'topic' | 'bot' | 'chat';

function App() {
  // Mode: 'view' (User Panel) or 'edit' (Admin Panel)
  const [mode, setMode] = useState<'view' | 'edit'>('view');
  
  // Auth State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  
  // Data State
  const [roadmaps, setRoadmaps] = useState<MindMapNode[]>([]);
  const [loading, setLoading] = useState(true);
  
  // User Progress State
  const [completedTopicIds, setCompletedTopicIds] = useState<Set<string>>(new Set());

  // Navigation State
  const [currentView, setCurrentView] = useState<ViewState>('landing');
  const [selectedRoadmapId, setSelectedRoadmapId] = useState<string | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<MindMapNode | null>(null);

  // Initial Data Load
  const refreshData = async () => {
    setLoading(true);
    const data = await RoadmapService.getAll();
    setRoadmaps(data);
    setLoading(false);
  };

  useEffect(() => {
    refreshData();
    // Load progress from local storage for demo purposes
    const savedProgress = localStorage.getItem('roadmap_progress');
    if (savedProgress) {
        setCompletedTopicIds(new Set(JSON.parse(savedProgress)));
    }
  }, []);

  // --- Handlers ---

  const handleSelectRoadmap = (id: string) => {
      setSelectedRoadmapId(id);
      setCurrentView('detail');
      window.scrollTo(0, 0);
  };

  const handleBackToLanding = () => {
      setSelectedRoadmapId(null);
      setCurrentView('landing');
      window.scrollTo(0, 0);
  };

  // Logic used by both clicking a specific topic node OR the "Begin Roadmap" button
  const handleBeginOrNodeClick = (node?: MindMapNode) => {
      if (isAuthenticated) {
        if (node && !node.children) {
             handleSelectTopic(node);
        } else {
             setCurrentView('course');
        }
        window.scrollTo(0, 0);
      } else {
        setShowAuthModal(true);
      }
  };

  const handleLogin = () => {
      setTimeout(() => {
        setIsAuthenticated(true);
        setShowAuthModal(false);
      }, 800);
  };

  const handleSelectTopic = (topic: MindMapNode) => {
      setSelectedTopic(topic);
      setCurrentView('topic');
      window.scrollTo(0, 0);
  };

  const handleBackToCourse = () => {
      setSelectedTopic(null);
      setCurrentView('course');
      window.scrollTo(0, 0);
  };

  const handleMarkTopicCompleted = (topicId: string) => {
      setCompletedTopicIds(prev => {
          const newSet = new Set(prev);
          if (newSet.has(topicId)) {
             // Optional: Allow unchecking?
          } else {
             newSet.add(topicId);
          }
          localStorage.setItem('roadmap_progress', JSON.stringify(Array.from(newSet)));
          return newSet;
      });
  };

  // Derived State
  const selectedRoadmap = roadmaps.find(r => r.id === selectedRoadmapId);

  // Render Content based on State
  const renderContent = () => {
      if (mode === 'edit') {
          return (
            <div className="h-[calc(100vh-64px)] bg-slate-50">
                <AdminPanel onRoadmapUpdate={refreshData} />
            </div>
          );
      }

      switch (currentView) {
          case 'landing':
              return <UserLanding roadmaps={roadmaps} onSelect={handleSelectRoadmap} />;
          
          case 'detail':
              if (!selectedRoadmap) return null;
              return (
                <RoadmapDetail 
                    roadmap={selectedRoadmap} 
                    onBack={handleBackToLanding}
                    onNodeClick={handleBeginOrNodeClick}
                    isAuthenticated={isAuthenticated}
                    onAuthRequired={() => setShowAuthModal(true)}
                    onBegin={() => handleBeginOrNodeClick()}
                />
              );
          
          case 'course':
              if (!selectedRoadmap) return null;
              return (
                <CourseView 
                    roadmap={selectedRoadmap}
                    completedTopicIds={completedTopicIds}
                    onBack={() => setCurrentView('detail')} // Back to Mindmap view
                    onSelectTopic={handleSelectTopic}
                />
              );

          case 'topic':
              if (!selectedTopic) return null;
              return (
                <TopicDetail 
                    topic={selectedTopic}
                    availableMentors={selectedRoadmap?.mentors}
                    isCompleted={completedTopicIds.has(selectedTopic.id)}
                    onComplete={() => handleMarkTopicCompleted(selectedTopic.id)}
                    onBack={handleBackToCourse}
                />
              );
              
          case 'bot':
              return <TradeBot />;

          case 'chat':
              return <TradeChat />;

          default:
              return <UserLanding roadmaps={roadmaps} onSelect={handleSelectRoadmap} />;
      }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#020617] text-slate-200 font-sans selection:bg-emerald-500/30 selection:text-emerald-200">
      
      {/* Auth Modal */}
      <AuthModal 
        isOpen={showAuthModal} 
        onClose={() => setShowAuthModal(false)} 
        onLogin={handleLogin} 
      />

      {/* Global Header (Dark Theme) */}
      <header className="sticky top-0 z-50 h-16 border-b border-slate-800 bg-[#020617]/80 backdrop-blur flex items-center justify-between px-6 shadow-sm">
        <div 
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => { setMode('view'); handleBackToLanding(); }}
        >
           <div className="w-9 h-9 rounded-lg bg-emerald-600 flex items-center justify-center text-white shadow-lg shadow-emerald-900/20">
             <BarChart3 className="w-5 h-5" />
           </div>
           <div>
             <h1 className="font-bold text-lg text-white tracking-tight leading-none">Trade<span className="text-emerald-500">Map</span> AI</h1>
           </div>
        </div>

        <div className="flex items-center gap-3">
            
            {/* Features Toggle Buttons */}
             {mode === 'view' && (
                <div className="flex bg-slate-900 p-1 rounded-lg border border-slate-800 mr-2">
                    <button 
                        onClick={() => { setCurrentView('bot'); window.scrollTo(0,0); }}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-md border transition-all font-medium text-xs md:text-sm ${currentView === 'bot' ? 'bg-emerald-600 border-emerald-500 text-white shadow-md' : 'border-transparent text-slate-400 hover:text-white'}`}
                        title="Auto Trading Bot"
                    >
                        <Bot className="w-4 h-4" />
                        <span className="hidden md:inline">Bot</span>
                    </button>
                    <div className="w-px bg-slate-800 mx-1"></div>
                    <button 
                        onClick={() => { setCurrentView('chat'); window.scrollTo(0,0); }}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-md border transition-all font-medium text-xs md:text-sm ${currentView === 'chat' ? 'bg-indigo-600 border-indigo-500 text-white shadow-md' : 'border-transparent text-slate-400 hover:text-white'}`}
                        title="Talk to Soomro"
                    >
                        <MessageSquare className="w-4 h-4" />
                        <span className="hidden md:inline">Chat</span>
                    </button>
                </div>
            )}


            {mode === 'view' && isAuthenticated && (
                <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400 text-sm font-medium mr-2">
                    <User className="w-4 h-4" />
                    <span>Pro Account</span>
                </div>
            )}

            {/* Mode Toggle */}
            <div className="bg-slate-800 p-1 rounded-lg flex gap-1 border border-slate-700">
                <button 
                    onClick={() => { setMode('view'); if(currentView === 'bot' || currentView === 'chat') handleBackToLanding(); }}
                    className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${mode === 'view' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-slate-300'}`}
                >
                    <Eye className="w-4 h-4" />
                    <span className="hidden sm:inline">Trade View</span>
                </button>
                <button 
                    onClick={() => { setMode('edit'); }}
                    className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${mode === 'edit' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-300'}`}
                >
                    <Edit3 className="w-4 h-4" />
                    <span className="hidden sm:inline">Admin</span>
                </button>
            </div>

            {mode === 'view' && isAuthenticated && (
                <button 
                    onClick={() => { setIsAuthenticated(false); handleBackToLanding(); }}
                    className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition-colors"
                    title="Sign Out"
                >
                    <LogOut className="w-5 h-5" />
                </button>
            )}
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 relative">
        {loading ? (
             <div className="absolute inset-0 flex items-center justify-center bg-[#020617] z-50">
                <Loader2 className="w-10 h-10 animate-spin text-emerald-500" />
             </div>
        ) : (
            renderContent()
        )}
      </div>
    </div>
  );
}

export default App;
