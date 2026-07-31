
import React, { useState, useEffect, useRef } from 'react';
import { MindMapNode, RoadmapMetadata, QuizQuestion, Mentor } from '../types';
import { ArrowLeft, Save, Plus, Trash2, ChevronRight, Layers, BookOpen, FileText, Folder, Grid, Upload, Clock, AlignLeft, HelpCircle, Target, Award, CheckSquare, CheckCircle2, AlertCircle, UserCheck, User } from 'lucide-react';
import { RichTextEditor } from './RichTextEditor';

interface RoadmapEditorProps {
  initialData?: MindMapNode | null;
  onSave: (data: MindMapNode) => void;
  onCancel: () => void;
}

// Helper to generate IDs
const genId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;

// --- Internal State Interfaces ---

interface EditorTopic {
  id: string;
  title: string;
  duration: string;
  description: string;
  content: string;
  type: 'standard' | 'quiz';
  quizData?: {
      questions: QuizQuestion[];
      mentorIds?: string[];
  };
}

interface EditorModule {
  id: string;
  title: string;
  duration: string;
  type: 'standard' | 'miniproject' | 'project_module'; // project_module is for capstone direct children
  content?: string; // For project modules
  projectData?: {
      overview: string;
      requirements: string[];
      deliverables: string[];
      mentorIds?: string[];
  };
  topics: EditorTopic[];
}

interface EditorPhase {
  id: string;
  title: string;
  duration: string;
  type: 'standard' | 'project'; // Capstone or Regular Phase
  modules: EditorModule[];
}

export const RoadmapEditor: React.FC<RoadmapEditorProps> = ({ initialData, onSave, onCancel }) => {
  // Form State
  const [activeSection, setActiveSection] = useState<'overview' | 'mindmap'>('overview');
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Overview State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [metadata, setMetadata] = useState<RoadmapMetadata>({
    field: '',
    duration: '',
    prerequisites: '',
    skills: '',
    relatedRoles: ''
  });
  const [mentors, setMentors] = useState<Mentor[]>([]);

  // Mindmap State
  const [phases, setPhases] = useState<EditorPhase[]>([]);

  // Initialization
  useEffect(() => {
    if (initialData) {
      loadFromNode(initialData);
    } else {
        // Default empty state
        setPhases([{ 
            id: genId('phase'), 
            title: 'Phase 1', 
            duration: '4 Weeks',
            type: 'standard',
            modules: [{
                id: genId('mod'),
                title: 'Module 1',
                duration: '1 Week',
                type: 'standard',
                topics: [{ id: genId('top'), title: 'Topic 1', duration: '2 Days', description: '', content: '', type: 'standard' }]
            }]
        }]);
    }
  }, [initialData]);

  const loadFromNode = (node: MindMapNode) => {
      setTitle(node.label);
      setDescription(node.description || '');
      setMetadata(node.metadata || {});
      setMentors(node.mentors || []);
      
      if (node.children) {
        const loadedPhases: EditorPhase[] = node.children.map(phaseNode => {
            const isProjectPhase = phaseNode.metadata?.type === 'project';
            return {
                id: phaseNode.id,
                title: phaseNode.label,
                duration: phaseNode.metadata?.duration || '',
                type: isProjectPhase ? 'project' : 'standard',
                modules: phaseNode.children ? phaseNode.children.map(modNode => {
                    const isMiniProject = modNode.metadata?.type === 'miniproject';
                    const isProjectMod = modNode.metadata?.type === 'project'; // Case where direct child of capstone phase is marked as project

                    let modType: EditorModule['type'] = 'standard';
                    if (isMiniProject) modType = 'miniproject';
                    else if (isProjectPhase || isProjectMod) modType = 'project_module';

                    return {
                        id: modNode.id,
                        title: modNode.label,
                        duration: modNode.metadata?.duration || '',
                        type: modType,
                        content: modNode.content || '', // Only used if project_module
                        projectData: modNode.projectData ? {
                            overview: modNode.projectData.overview,
                            requirements: modNode.projectData.requirements,
                            deliverables: modNode.projectData.deliverables,
                            mentorIds: modNode.projectData.mentorIds || []
                        } : undefined,
                        topics: modNode.children ? modNode.children.map(topicNode => ({
                            id: topicNode.id,
                            title: topicNode.label,
                            duration: topicNode.metadata?.duration || '',
                            description: topicNode.description || '',
                            content: topicNode.content || '',
                            type: topicNode.metadata?.type === 'quiz' ? 'quiz' : 'standard',
                            quizData: topicNode.quizData ? {
                                questions: topicNode.quizData.questions,
                                mentorIds: topicNode.quizData.mentorIds || []
                            } : undefined
                        })) : []
                    };
                }) : []
            };
        });
        setPhases(loadedPhases);
      } else {
        setPhases([]);
      }
  };

  const handleSave = () => {
    if (!title.trim()) {
      alert('Please enter a Roadmap Title');
      return;
    }

    const newRoot: MindMapNode = {
      id: initialData?.id || genId('root'),
      label: title,
      description: description,
      metadata: metadata,
      mentors: mentors,
      children: phases.map(phase => ({
        id: phase.id,
        label: phase.title,
        description: phase.type === 'project' ? 'Capstone Project' : 'Phase',
        metadata: { 
            duration: phase.duration,
            type: phase.type === 'project' ? 'project' : 'standard'
        },
        children: phase.modules.map(mod => {
             const modMetadata: RoadmapMetadata = { duration: mod.duration };
             if (mod.type === 'miniproject') modMetadata.type = 'miniproject';
             if (mod.type === 'project_module') modMetadata.type = 'project';

             // Construct Module Node
             return {
                id: mod.id,
                label: mod.title,
                description: mod.type === 'miniproject' ? 'Mini Project' : (mod.type === 'project_module' ? 'Project Section' : 'Module'),
                metadata: modMetadata,
                content: mod.type === 'project_module' ? mod.content : undefined,
                projectData: mod.type === 'miniproject' || mod.type === 'project_module' ? mod.projectData : undefined,
                children: (mod.type === 'standard') ? mod.topics.map(top => ({
                    id: top.id,
                    label: top.title,
                    description: top.description, 
                    metadata: { 
                        duration: top.duration,
                        type: top.type === 'quiz' ? 'quiz' : 'standard'
                    },
                    content: top.content,
                    quizData: top.type === 'quiz' ? top.quizData : undefined,
                    children: []
                })) : [] // MiniProjects and ProjectModules act as leaves for now (no sub-topics in this UI)
            };
        })
      }))
    };

    onSave(newRoot);
  };

  // --- Import JSON ---
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (json.label) {
             const addIds = (n: any, prefix: string): MindMapNode => {
                 const id = n.id || genId(prefix);
                 return {
                     ...n,
                     id,
                     children: n.children?.map((c: any, i: number) => addIds(c, `${prefix}-${i}`))
                 };
             };
             const processedNode = addIds(json, 'imp');
             loadFromNode(processedNode);
             alert('Roadmap imported successfully!');
        } else {
            alert('Invalid JSON format: Missing "label" field.');
        }
      } catch (err) {
        console.error(err);
        alert('Failed to parse JSON file.');
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  // --- Hierarchy Helpers ---

  const addPhase = () => {
    setPhases([...phases, { 
        id: genId('phase'), 
        title: 'New Phase', 
        duration: '4 Weeks',
        type: 'standard',
        modules: [{
            id: genId('mod'),
            title: 'New Module',
            duration: '1 Week',
            type: 'standard',
            topics: [{ id: genId('top'), title: 'New Topic', duration: '2 Days', description: '', content: '', type: 'standard' }]
        }]
    }]);
  };

  const addModule = (pIdx: number) => {
    const newPhases = [...phases];
    const isProjectPhase = newPhases[pIdx].type === 'project';
    
    newPhases[pIdx].modules.push({
        id: genId('mod'),
        title: isProjectPhase ? 'New Section' : 'New Module',
        duration: '1 Week',
        type: isProjectPhase ? 'project_module' : 'standard',
        topics: [{ id: genId('top'), title: 'New Topic', duration: '2 Days', description: '', content: '', type: 'standard' }]
    });
    setPhases(newPhases);
  };

  const addTopic = (pIdx: number, mIdx: number) => {
    const newPhases = [...phases];
    newPhases[pIdx].modules[mIdx].topics.push({ 
        id: genId('top'), title: 'New Topic', duration: '1 Day', description: '', content: '', type: 'standard' 
    });
    setPhases(newPhases);
  };

  // Generic Updaters
  const updatePhase = (idx: number, updates: Partial<EditorPhase>) => {
      const newPhases = [...phases];
      newPhases[idx] = { ...newPhases[idx], ...updates };
      // If switching to Project Phase, convert all modules to project_module
      if (updates.type === 'project') {
          newPhases[idx].modules = newPhases[idx].modules.map(m => ({ ...m, type: 'project_module', content: m.content || '', projectData: m.projectData || { overview: '', requirements: [], deliverables: [], mentorIds: [] } }));
      } else if (updates.type === 'standard') {
          newPhases[idx].modules = newPhases[idx].modules.map(m => ({ ...m, type: 'standard' }));
      }
      setPhases(newPhases);
  };

  const updateModule = (pIdx: number, mIdx: number, updates: Partial<EditorModule>) => {
      const newPhases = [...phases];
      const oldModule = newPhases[pIdx].modules[mIdx];
      newPhases[pIdx].modules[mIdx] = { ...oldModule, ...updates };

      // Initialize defaults when switching types
      if ((updates.type === 'miniproject' || updates.type === 'project_module') && !oldModule.projectData) {
          newPhases[pIdx].modules[mIdx].projectData = { overview: '', requirements: [], deliverables: [], mentorIds: [] };
      }
      setPhases(newPhases);
  };

  const updateTopic = (pIdx: number, mIdx: number, tIdx: number, updates: Partial<EditorTopic>) => {
      const newPhases = [...phases];
      newPhases[pIdx].modules[mIdx].topics[tIdx] = { ...newPhases[pIdx].modules[mIdx].topics[tIdx], ...updates };
      // Init quiz data
      if (updates.type === 'quiz' && !newPhases[pIdx].modules[mIdx].topics[tIdx].quizData) {
          newPhases[pIdx].modules[mIdx].topics[tIdx].quizData = { questions: [], mentorIds: [] };
      }
      setPhases(newPhases);
  };

  // Specific List Manipulators for Projects/Quizzes
  const addRequirement = (pIdx: number, mIdx: number) => {
      const newPhases = [...phases];
      newPhases[pIdx].modules[mIdx].projectData?.requirements.push("New Requirement");
      setPhases(newPhases);
  };
  const updateRequirement = (pIdx: number, mIdx: number, rIdx: number, val: string) => {
      const newPhases = [...phases];
      if(newPhases[pIdx].modules[mIdx].projectData) {
          newPhases[pIdx].modules[mIdx].projectData!.requirements[rIdx] = val;
      }
      setPhases(newPhases);
  };
  const removeRequirement = (pIdx: number, mIdx: number, rIdx: number) => {
      const newPhases = [...phases];
      newPhases[pIdx].modules[mIdx].projectData?.requirements.splice(rIdx, 1);
      setPhases(newPhases);
  };

  const addDeliverable = (pIdx: number, mIdx: number) => {
      const newPhases = [...phases];
      newPhases[pIdx].modules[mIdx].projectData?.deliverables.push("New Deliverable");
      setPhases(newPhases);
  };
  const updateDeliverable = (pIdx: number, mIdx: number, rIdx: number, val: string) => {
      const newPhases = [...phases];
      if(newPhases[pIdx].modules[mIdx].projectData) {
          newPhases[pIdx].modules[mIdx].projectData!.deliverables[rIdx] = val;
      }
      setPhases(newPhases);
  };
  const removeDeliverable = (pIdx: number, mIdx: number, rIdx: number) => {
      const newPhases = [...phases];
      newPhases[pIdx].modules[mIdx].projectData?.deliverables.splice(rIdx, 1);
      setPhases(newPhases);
  };

  // Root Mentor Manipulators
  const addRootMentor = () => {
      setMentors([...mentors, { id: genId('mentor'), name: "New Mentor", role: "Mentor Role", link: "#", experience: "5+ Years" }]);
  };
  const updateRootMentor = (index: number, field: keyof Mentor, val: string) => {
      const newMentors = [...mentors];
      // @ts-ignore
      newMentors[index][field] = val;
      setMentors(newMentors);
  };
  const removeRootMentor = (index: number) => {
      const newMentors = [...mentors];
      newMentors.splice(index, 1);
      setMentors(newMentors);
  };

  // Reference Selection Helper for Modules (Project) and Topics (Quiz)
  const toggleMentorReference = (
    targetList: string[] | undefined, 
    setTargetList: (list: string[]) => void, 
    mentorId: string
  ) => {
      const current = targetList || [];
      if (current.includes(mentorId)) {
          setTargetList(current.filter(id => id !== mentorId));
      } else {
          setTargetList([...current, mentorId]);
      }
  };


  // Quiz Manipulators
  const addQuestion = (pIdx: number, mIdx: number, tIdx: number) => {
      const newPhases = [...phases];
      newPhases[pIdx].modules[mIdx].topics[tIdx].quizData?.questions.push({
          id: genId('q'),
          text: 'New Question',
          options: ['Option A', 'Option B', 'Option C', 'Option D'],
          correctAnswer: 0,
          explanation: ''
      });
      setPhases(newPhases);
  };
  const updateQuestion = (pIdx: number, mIdx: number, tIdx: number, qIdx: number, field: keyof QuizQuestion, val: any) => {
      const newPhases = [...phases];
      if (newPhases[pIdx].modules[mIdx].topics[tIdx].quizData) {
          // @ts-ignore
          newPhases[pIdx].modules[mIdx].topics[tIdx].quizData.questions[qIdx][field] = val;
      }
      setPhases(newPhases);
  };
  const updateOption = (pIdx: number, mIdx: number, tIdx: number, qIdx: number, oIdx: number, val: string) => {
      const newPhases = [...phases];
      if (newPhases[pIdx].modules[mIdx].topics[tIdx].quizData) {
          newPhases[pIdx].modules[mIdx].topics[tIdx].quizData!.questions[qIdx].options[oIdx] = val;
      }
      setPhases(newPhases);
  };
  const removeQuestion = (pIdx: number, mIdx: number, tIdx: number, qIdx: number) => {
      const newPhases = [...phases];
      newPhases[pIdx].modules[mIdx].topics[tIdx].quizData?.questions.splice(qIdx, 1);
      setPhases(newPhases);
  };


  return (
    <div className="flex flex-col h-full bg-white text-slate-900">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-white flex-none z-10">
        <div className="flex items-center gap-4">
          <button onClick={onCancel} className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
             <h2 className="font-bold text-lg text-slate-900">{initialData ? 'Edit Roadmap' : 'New Roadmap'}</h2>
             <div className="flex gap-2 text-xs text-slate-500">
                <span className={`cursor-pointer ${activeSection === 'overview' ? 'text-indigo-600 font-bold' : 'hover:text-slate-700'}`} onClick={() => setActiveSection('overview')}>1. Overview</span>
                <span>&bull;</span>
                <span className={`cursor-pointer ${activeSection === 'mindmap' ? 'text-indigo-600 font-bold' : 'hover:text-slate-700'}`} onClick={() => setActiveSection('mindmap')}>2. Structure</span>
             </div>
          </div>
        </div>
        <div className="flex gap-2">
            <input 
                type="file" 
                accept=".json"
                ref={fileInputRef}
                onChange={handleFileUpload}
                className="hidden"
            />
            <button 
                onClick={triggerFileUpload}
                className="bg-white text-slate-700 border border-slate-300 px-3 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors flex items-center gap-2 shadow-sm"
                title="Upload JSON Roadmap"
            >
                <Upload className="w-4 h-4" />
                <span className="hidden sm:inline">Import JSON</span>
            </button>

            {activeSection === 'overview' ? (
                 <button 
                 onClick={() => setActiveSection('mindmap')}
                 className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors flex items-center gap-2 shadow-sm"
               >
                 Next: Structure <ChevronRight className="w-4 h-4" />
               </button>
            ) : (
                <button 
                onClick={handleSave}
                className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors flex items-center gap-2 shadow-sm"
              >
                <Save className="w-4 h-4" />
                Save Roadmap
              </button>
            )}
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto bg-slate-50 p-6 md:p-8">
        <div className="max-w-5xl mx-auto pb-20">
            
            {/* SECTION 1: OVERVIEW */}
            {activeSection === 'overview' && (
                <div className="space-y-6 animate-fade-in">
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
                        <h3 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-3 flex items-center gap-2">
                            <BookOpen className="w-5 h-5 text-indigo-500" />
                            Core Information
                        </h3>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="col-span-full">
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Roadmap Title</label>
                                <input 
                                    type="text" 
                                    value={title} 
                                    onChange={e => setTitle(e.target.value)}
                                    className="w-full px-4 py-2.5 rounded-lg bg-white border border-slate-300 text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none shadow-sm"
                                    placeholder="e.g. Senior Backend Developer"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Field / Category</label>
                                <input 
                                    type="text" 
                                    value={metadata.field || ''} 
                                    onChange={e => setMetadata({...metadata, field: e.target.value})}
                                    className="w-full px-4 py-2.5 rounded-lg bg-white border border-slate-300 text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none shadow-sm"
                                    placeholder="e.g. Engineering"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Total Duration</label>
                                <input 
                                    type="text" 
                                    value={metadata.duration || ''} 
                                    onChange={e => setMetadata({...metadata, duration: e.target.value})}
                                    className="w-full px-4 py-2.5 rounded-lg bg-white border border-slate-300 text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none shadow-sm"
                                    placeholder="e.g. 6 Months"
                                />
                            </div>
                            <div className="col-span-full">
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Description</label>
                                <textarea 
                                    value={description} 
                                    onChange={e => setDescription(e.target.value)}
                                    rows={3}
                                    className="w-full px-4 py-2.5 rounded-lg bg-white border border-slate-300 text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none resize-none shadow-sm"
                                    placeholder="Brief overview of this roadmap..."
                                />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
                        <h3 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-3 flex items-center gap-2">
                            <Layers className="w-5 h-5 text-indigo-500" />
                            Additional Details
                        </h3>
                         <div className="grid grid-cols-1 gap-6">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Pre-requisites</label>
                                <input 
                                    type="text" 
                                    value={metadata.prerequisites || ''} 
                                    onChange={e => setMetadata({...metadata, prerequisites: e.target.value})}
                                    className="w-full px-4 py-2.5 rounded-lg bg-white border border-slate-300 text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none shadow-sm"
                                    placeholder="e.g. Basic Programming Knowledge"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Skills Acquired</label>
                                <input 
                                    type="text" 
                                    value={metadata.skills || ''} 
                                    onChange={e => setMetadata({...metadata, skills: e.target.value})}
                                    className="w-full px-4 py-2.5 rounded-lg bg-white border border-slate-300 text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none shadow-sm"
                                    placeholder="e.g. Python, Django, SQL, Docker"
                                />
                            </div>
                             <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Related Roles</label>
                                <input 
                                    type="text" 
                                    value={metadata.relatedRoles || ''} 
                                    onChange={e => setMetadata({...metadata, relatedRoles: e.target.value})}
                                    className="w-full px-4 py-2.5 rounded-lg bg-white border border-slate-300 text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none shadow-sm"
                                    placeholder="e.g. System Architect, DevOps Engineer"
                                />
                            </div>
                        </div>
                    </div>

                    {/* MENTORS SECTION */}
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
                        <h3 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-3 flex items-center gap-2">
                            <UserCheck className="w-5 h-5 text-indigo-500" />
                            Roadmap Mentors (Central List)
                        </h3>
                        <div className="space-y-4">
                            {mentors.map((mentor, idx) => (
                                <div key={idx} className="flex flex-col md:flex-row gap-3 p-3 bg-slate-50 rounded-lg border border-slate-100 relative group items-start">
                                    <div className="flex-1 space-y-2">
                                        <label className="text-xs font-bold text-slate-500 uppercase">Name</label>
                                        <input 
                                            value={mentor.name} 
                                            onChange={e => updateRootMentor(idx, 'name', e.target.value)}
                                            className="w-full text-sm p-2 border border-slate-200 rounded bg-white focus:ring-2 focus:ring-indigo-200 outline-none" 
                                            placeholder="Mentor Name"
                                        />
                                    </div>
                                    <div className="flex-1 space-y-2">
                                        <label className="text-xs font-bold text-slate-500 uppercase">Role</label>
                                        <input 
                                            value={mentor.role} 
                                            onChange={e => updateRootMentor(idx, 'role', e.target.value)}
                                            className="w-full text-sm p-2 border border-slate-200 rounded bg-white focus:ring-2 focus:ring-indigo-200 outline-none" 
                                            placeholder="Role"
                                        />
                                    </div>
                                    <div className="flex-1 space-y-2">
                                        <label className="text-xs font-bold text-slate-500 uppercase">Experience</label>
                                        <input 
                                            value={mentor.experience || ''} 
                                            onChange={e => updateRootMentor(idx, 'experience', e.target.value)}
                                            className="w-full text-sm p-2 border border-slate-200 rounded bg-white focus:ring-2 focus:ring-indigo-200 outline-none" 
                                            placeholder="e.g. 10+ Years"
                                        />
                                    </div>
                                    <div className="flex-1 space-y-2">
                                        <label className="text-xs font-bold text-slate-500 uppercase">Profile URL</label>
                                        <input 
                                            value={mentor.link} 
                                            onChange={e => updateRootMentor(idx, 'link', e.target.value)}
                                            className="w-full text-sm p-2 border border-slate-200 rounded bg-white focus:ring-2 focus:ring-indigo-200 outline-none" 
                                            placeholder="https://..."
                                        />
                                    </div>
                                    <button onClick={() => removeRootMentor(idx)} className="absolute top-2 right-2 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                            {mentors.length === 0 && (
                                <p className="text-sm text-slate-400 italic text-center py-4">No mentors added yet. Add mentors here to reference them in modules.</p>
                            )}
                            <button onClick={addRootMentor} className="w-full py-2 border border-dashed border-slate-300 rounded-lg text-slate-500 hover:text-indigo-600 hover:border-indigo-300 hover:bg-indigo-50 transition-all flex items-center justify-center gap-2 text-sm font-medium">
                                <Plus className="w-4 h-4" /> Add Mentor
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* SECTION 2: MINDMAP CLUSTERS (HIERARCHY) */}
            {activeSection === 'mindmap' && (
                <div className="space-y-8 animate-fade-in">
                    <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-sm sticky top-0 z-20">
                        <div>
                            <h3 className="text-lg font-bold text-slate-800">Roadmap Phases</h3>
                            <p className="text-xs text-slate-500">Structure: Phase &gt; Module &gt; Topic</p>
                        </div>
                        <button onClick={addPhase} className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 flex items-center gap-2 transition-colors shadow-md">
                            <Plus className="w-4 h-4" /> Add Phase
                        </button>
                    </div>
                    
                    <div className="space-y-8">
                        {phases.map((phase, pIdx) => (
                            <div key={phase.id} className={`rounded-2xl border overflow-hidden shadow-sm transition-all ${phase.type === 'project' ? 'bg-amber-50/50 border-amber-200' : 'bg-slate-100/50 border-slate-200'}`}>
                                
                                {/* PHASE HEADER */}
                                <div className="bg-white p-4 border-b border-slate-200 flex flex-col md:flex-row md:items-center gap-4">
                                    <div className={`w-8 h-8 flex items-center justify-center rounded-lg shadow-sm flex-shrink-0 ${phase.type === 'project' ? 'bg-amber-500 text-white' : 'bg-indigo-600 text-white'}`}>
                                        <Grid className="w-5 h-5" />
                                    </div>
                                    
                                    <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                                        <div className="md:col-span-2">
                                            <label className={`text-[10px] uppercase tracking-wider font-bold mb-0.5 block ${phase.type === 'project' ? 'text-amber-600' : 'text-indigo-600'}`}>
                                                {phase.type === 'project' ? 'Capstone Project Name' : 'Phase Name'}
                                            </label>
                                            <input 
                                                type="text" 
                                                value={phase.title}
                                                onChange={(e) => updatePhase(pIdx, { title: e.target.value })}
                                                className="w-full bg-transparent font-bold text-xl text-slate-800 outline-none placeholder-slate-300"
                                                placeholder="e.g. Fundamentals"
                                            />
                                        </div>

                                        {/* Phase Type Toggle */}
                                        <div className="flex items-center gap-3">
                                            <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                                                <Clock className="w-3.5 h-3.5 text-slate-400" />
                                                <input 
                                                    type="text" 
                                                    value={phase.duration}
                                                    onChange={(e) => updatePhase(pIdx, { duration: e.target.value })}
                                                    className="bg-transparent text-sm text-slate-600 outline-none w-24 placeholder-slate-400"
                                                    placeholder="Duration..."
                                                />
                                            </div>
                                            
                                            <div className="flex items-center gap-2">
                                                 <label className="text-xs font-bold text-slate-500 uppercase">Type:</label>
                                                 <select 
                                                    value={phase.type}
                                                    onChange={(e) => updatePhase(pIdx, { type: e.target.value as any })}
                                                    className="text-sm border border-slate-200 rounded-lg px-2 py-1.5 bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                                                 >
                                                     <option value="standard">Standard Phase</option>
                                                     <option value="project">Capstone Project</option>
                                                 </select>
                                            </div>
                                        </div>
                                    </div>

                                    <button onClick={() => {
                                        const newPhases = [...phases];
                                        newPhases.splice(pIdx, 1);
                                        setPhases(newPhases);
                                    }} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors self-start md:self-center">
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>

                                {/* PHASE BODY (Modules) */}
                                <div className="p-4 md:p-6 space-y-6">
                                    {phase.modules.map((mod, mIdx) => (
                                        <div key={mod.id} className={`rounded-xl border shadow-sm overflow-hidden ml-2 md:ml-4 relative ${mod.type === 'miniproject' ? 'bg-orange-50/30 border-orange-200' : 'bg-white border-slate-200'}`}>
                                            {/* Connecting Line Visual */}
                                            <div className="absolute -left-4 top-8 w-4 h-px bg-slate-300"></div>
                                            <div className="absolute -left-4 -top-6 bottom-1/2 w-px bg-slate-300"></div>

                                            {/* MODULE HEADER */}
                                            <div className={`px-4 py-3 border-b flex flex-col sm:flex-row sm:items-center gap-3 ${mod.type === 'miniproject' ? 'bg-orange-50 border-orange-100' : 'bg-slate-50/80 border-slate-100'}`}>
                                                <div className="flex items-center gap-3 flex-1 w-full">
                                                    {mod.type === 'miniproject' ? <Target className="w-4 h-4 text-orange-500" /> : <Folder className="w-4 h-4 text-indigo-400" />}
                                                    <input 
                                                        type="text" 
                                                        value={mod.title}
                                                        onChange={(e) => updateModule(pIdx, mIdx, { title: e.target.value })}
                                                        className="flex-1 bg-transparent font-semibold text-slate-700 outline-none placeholder-slate-400 text-sm min-w-[100px]"
                                                        placeholder="Module Name"
                                                    />
                                                </div>
                                                
                                                <div className="flex items-center gap-3">
                                                     {/* Module Type Dropdown (Only for standard phases) */}
                                                     {phase.type !== 'project' && (
                                                         <select 
                                                            value={mod.type}
                                                            onChange={(e) => updateModule(pIdx, mIdx, { type: e.target.value as any })}
                                                            className="text-xs border border-slate-200 rounded px-2 py-1 bg-white text-slate-600"
                                                        >
                                                            <option value="standard">Standard Module</option>
                                                            <option value="miniproject">Mini-Project</option>
                                                        </select>
                                                     )}

                                                    <div className="flex items-center gap-1 bg-white px-2 py-1 rounded border border-slate-200">
                                                        <Clock className="w-3 h-3 text-slate-400" />
                                                        <input 
                                                            type="text" 
                                                            value={mod.duration}
                                                            onChange={(e) => updateModule(pIdx, mIdx, { duration: e.target.value })}
                                                            className="bg-transparent text-xs text-slate-600 outline-none w-20 placeholder-slate-400"
                                                            placeholder="Duration"
                                                        />
                                                    </div>

                                                    <button onClick={() => {
                                                        const newPhases = [...phases];
                                                        newPhases.splice(mIdx, 1);
                                                        setPhases(newPhases);
                                                    }} className="text-slate-400 hover:text-red-500 transition-colors p-1">
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>

                                            {/* MODULE BODY */}
                                            
                                            {/* CASE 1: Mini-Project Editor (or Project Module with data) */}
                                            {(mod.type === 'miniproject' || mod.type === 'project_module') && mod.projectData && (
                                                <div className="p-5 space-y-6 bg-white">
                                                    <div>
                                                        <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Overview</label>
                                                        <textarea 
                                                            value={mod.projectData.overview}
                                                            onChange={e => updateModule(pIdx, mIdx, { projectData: { ...mod.projectData!, overview: e.target.value } })}
                                                            className="w-full p-3 text-sm border border-slate-200 rounded-lg bg-slate-50 focus:bg-white outline-none resize-y"
                                                            rows={2}
                                                            placeholder="Describe the project goal..."
                                                        />
                                                    </div>
                                                    
                                                    {/* Requirements & Deliverables */}
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                        <div>
                                                            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block flex justify-between">
                                                                Requirements <Plus className="w-3 h-3 cursor-pointer hover:text-indigo-600" onClick={() => addRequirement(pIdx, mIdx)} />
                                                            </label>
                                                            <div className="space-y-2">
                                                                {mod.projectData.requirements.map((req, rIdx) => (
                                                                    <div key={rIdx} className="flex gap-2">
                                                                        <input 
                                                                            value={req} 
                                                                            onChange={e => updateRequirement(pIdx, mIdx, rIdx, e.target.value)}
                                                                            className="flex-1 text-xs p-1.5 border border-slate-200 rounded bg-slate-50" 
                                                                            placeholder="Requirement..."
                                                                        />
                                                                        <button onClick={() => removeRequirement(pIdx, mIdx, rIdx)} className="text-slate-300 hover:text-red-500"><XIcon className="w-3 h-3" /></button>
                                                                    </div>
                                                                ))}
                                                                {mod.projectData.requirements.length === 0 && <p className="text-xs text-slate-300 italic">No requirements added.</p>}
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block flex justify-between">
                                                                Deliverables <Plus className="w-3 h-3 cursor-pointer hover:text-indigo-600" onClick={() => addDeliverable(pIdx, mIdx)} />
                                                            </label>
                                                            <div className="space-y-2">
                                                                {mod.projectData.deliverables.map((del, dIdx) => (
                                                                    <div key={dIdx} className="flex gap-2">
                                                                        <input 
                                                                            value={del} 
                                                                            onChange={e => updateDeliverable(pIdx, mIdx, dIdx, e.target.value)}
                                                                            className="flex-1 text-xs p-1.5 border border-slate-200 rounded bg-slate-50" 
                                                                            placeholder="Deliverable..."
                                                                        />
                                                                        <button onClick={() => removeDeliverable(pIdx, mIdx, dIdx)} className="text-slate-300 hover:text-red-500"><XIcon className="w-3 h-3" /></button>
                                                                    </div>
                                                                ))}
                                                                {mod.projectData.deliverables.length === 0 && <p className="text-xs text-slate-300 italic">No deliverables added.</p>}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Mentors Selection Section */}
                                                    <div className="border-t border-slate-100 pt-4">
                                                        <label className="text-xs font-bold text-slate-500 uppercase mb-3 block">
                                                            Recommended Mentors
                                                        </label>
                                                        <div className="flex flex-wrap gap-2">
                                                            {mentors.map(m => {
                                                                const isSelected = mod.projectData!.mentorIds?.includes(m.id);
                                                                return (
                                                                    <button 
                                                                        key={m.id}
                                                                        onClick={() => {
                                                                            const newPhases = [...phases];
                                                                            const currentIds = newPhases[pIdx].modules[mIdx].projectData!.mentorIds || [];
                                                                            if (currentIds.includes(m.id)) {
                                                                                newPhases[pIdx].modules[mIdx].projectData!.mentorIds = currentIds.filter(id => id !== m.id);
                                                                            } else {
                                                                                newPhases[pIdx].modules[mIdx].projectData!.mentorIds = [...currentIds, m.id];
                                                                            }
                                                                            setPhases(newPhases);
                                                                        }}
                                                                        className={`px-3 py-1.5 rounded-full border text-xs font-medium flex items-center gap-2 transition-colors ${isSelected ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'}`}
                                                                    >
                                                                        {isSelected && <CheckCircle2 className="w-3 h-3" />}
                                                                        {m.name}
                                                                    </button>
                                                                );
                                                            })}
                                                            {mentors.length === 0 && <p className="text-xs text-slate-400 italic">Define mentors in the Overview section first.</p>}
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            {/* CASE 2: Project Section Content (Fallback if no projectData, usually for overview sections) */}
                                            {mod.type === 'project_module' && !mod.projectData && (
                                                <div className="p-4">
                                                    <div className="flex items-center justify-between mb-2">
                                                        <span className="text-xs font-bold text-slate-400">RICH TEXT CONTENT</span>
                                                        <button 
                                                            onClick={() => updateModule(pIdx, mIdx, { projectData: { overview: '', requirements: [], deliverables: [], mentorIds: [] } })}
                                                            className="text-xs text-indigo-600 hover:underline"
                                                        >
                                                            Switch to Structured Project Data
                                                        </button>
                                                    </div>
                                                    <RichTextEditor 
                                                        value={mod.content || ''}
                                                        onChange={val => updateModule(pIdx, mIdx, { content: val })}
                                                        placeholder="Write project section content here..."
                                                    />
                                                </div>
                                            )}

                                            {/* CASE 3: Standard Topics List */}
                                            {mod.type === 'standard' && (
                                                <div className="p-4 space-y-3">
                                                    {mod.topics.map((topic, tIdx) => (
                                                        <div key={topic.id} className={`pl-3 border-l-2 ml-1 ${topic.type === 'quiz' ? 'border-rose-200' : 'border-indigo-100'}`}>
                                                            <div className="space-y-2">
                                                                {/* Topic Row */}
                                                                <div className="flex items-center gap-2">
                                                                    {topic.type === 'quiz' ? <HelpCircle className="w-4 h-4 text-rose-500" /> : <span className="w-1.5 h-1.5 rounded-full bg-indigo-300 mt-0.5"></span>}
                                                                    <input 
                                                                        type="text" 
                                                                        value={topic.title}
                                                                        onChange={(e) => updateTopic(pIdx, mIdx, tIdx, { title: e.target.value })}
                                                                        className="flex-1 px-2 py-1 bg-transparent hover:bg-slate-50 rounded border border-transparent hover:border-slate-200 focus:border-indigo-300 focus:bg-white text-sm font-medium text-slate-800 outline-none transition-all placeholder-slate-300"
                                                                        placeholder="Topic Title"
                                                                    />
                                                                    
                                                                    {/* Type Selector */}
                                                                    <select 
                                                                        value={topic.type}
                                                                        onChange={(e) => updateTopic(pIdx, mIdx, tIdx, { type: e.target.value as any })}
                                                                        className={`text-[10px] border rounded px-1 py-0.5 ${topic.type === 'quiz' ? 'bg-rose-50 text-rose-600 border-rose-200' : 'bg-slate-50 text-slate-500 border-slate-200'}`}
                                                                    >
                                                                        <option value="standard">Lesson</option>
                                                                        <option value="quiz">Quiz</option>
                                                                    </select>

                                                                    <div className="flex items-center gap-1.5 px-2 py-1 border border-slate-100 rounded bg-slate-50 w-20 flex-shrink-0">
                                                                        <Clock className="w-3 h-3 text-slate-400" />
                                                                        <input 
                                                                            type="text" 
                                                                            value={topic.duration}
                                                                            onChange={(e) => updateTopic(pIdx, mIdx, tIdx, { duration: e.target.value })}
                                                                            className="bg-transparent text-xs text-slate-600 outline-none w-full placeholder-slate-300"
                                                                        />
                                                                    </div>
                                                                    <button onClick={() => {
                                                                        const newPhases = [...phases];
                                                                        newPhases[pIdx].modules[mIdx].topics.splice(tIdx, 1);
                                                                        setPhases(newPhases);
                                                                    }} className="text-slate-300 hover:text-red-500"><Trash2 className="w-3 h-3" /></button>
                                                                </div>

                                                                {/* Topic Content or Quiz Editor */}
                                                                {topic.type === 'quiz' ? (
                                                                    <div className="bg-rose-50/50 border border-rose-100 rounded-lg p-4 ml-4">
                                                                        <div className="flex justify-between items-center mb-3">
                                                                            <h5 className="text-xs font-bold text-rose-700">Quiz Questions</h5>
                                                                            <button onClick={() => addQuestion(pIdx, mIdx, tIdx)} className="text-xs bg-white border border-rose-200 text-rose-600 px-2 py-1 rounded hover:bg-rose-50 flex items-center gap-1">
                                                                                <Plus className="w-3 h-3" /> Add Question
                                                                            </button>
                                                                        </div>
                                                                        <div className="space-y-4">
                                                                            {topic.quizData?.questions.map((q, qIdx) => (
                                                                                <div key={q.id} className="bg-white border border-rose-100 rounded p-3 relative group">
                                                                                     <div className="mb-2 pr-6">
                                                                                         <input 
                                                                                            value={q.text} 
                                                                                            onChange={e => updateQuestion(pIdx, mIdx, tIdx, qIdx, 'text', e.target.value)}
                                                                                            className="w-full text-sm font-medium bg-white text-slate-900 border-b border-rose-100 focus:border-rose-300 outline-none pb-1" 
                                                                                            placeholder="Question text..."
                                                                                         />
                                                                                     </div>
                                                                                     <div className="space-y-1.5">
                                                                                         {q.options.map((opt, oIdx) => (
                                                                                             <div key={oIdx} className="flex items-center gap-2">
                                                                                                 <input 
                                                                                                    type="radio" 
                                                                                                    name={`correct-${q.id}`} 
                                                                                                    checked={q.correctAnswer === oIdx} 
                                                                                                    onChange={() => updateQuestion(pIdx, mIdx, tIdx, qIdx, 'correctAnswer', oIdx)}
                                                                                                    className="text-rose-500 focus:ring-rose-500"
                                                                                                 />
                                                                                                 <input 
                                                                                                    value={opt} 
                                                                                                    onChange={e => updateOption(pIdx, mIdx, tIdx, qIdx, oIdx, e.target.value)}
                                                                                                    className="flex-1 text-xs bg-slate-50 text-slate-900 border-none rounded px-2 py-1 focus:ring-1 focus:ring-rose-200" 
                                                                                                    placeholder={`Option ${oIdx + 1}`}
                                                                                                 />
                                                                                             </div>
                                                                                         ))}
                                                                                     </div>
                                                                                     <input 
                                                                                        value={q.explanation || ''} 
                                                                                        onChange={e => updateQuestion(pIdx, mIdx, tIdx, qIdx, 'explanation', e.target.value)}
                                                                                        className="w-full mt-2 text-xs text-slate-900 bg-white border border-slate-200 rounded px-2 py-1 focus:ring-1 focus:ring-rose-200" 
                                                                                        placeholder="Explanation (required)..."
                                                                                     />
                                                                                     <button onClick={() => removeQuestion(pIdx, mIdx, tIdx, qIdx)} className="absolute top-2 right-2 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                                                                         <Trash2 className="w-3 h-3" />
                                                                                     </button>
                                                                                </div>
                                                                            ))}
                                                                            {(!topic.quizData?.questions || topic.quizData.questions.length === 0) && <p className="text-xs text-rose-400 italic text-center">No questions yet.</p>}
                                                                        </div>

                                                                        {/* Quiz Mentors Selection */}
                                                                        <div className="border-t border-rose-200 mt-4 pt-3">
                                                                             <label className="text-xs font-bold text-rose-600 uppercase mb-2 block">Recommended Mentors</label>
                                                                             <div className="flex flex-wrap gap-2">
                                                                                {mentors.map(m => {
                                                                                    const isSelected = topic.quizData!.mentorIds?.includes(m.id);
                                                                                    return (
                                                                                        <button 
                                                                                            key={m.id}
                                                                                            onClick={() => {
                                                                                                const newPhases = [...phases];
                                                                                                const currentIds = newPhases[pIdx].modules[mIdx].topics[tIdx].quizData!.mentorIds || [];
                                                                                                if (currentIds.includes(m.id)) {
                                                                                                    newPhases[pIdx].modules[mIdx].topics[tIdx].quizData!.mentorIds = currentIds.filter(id => id !== m.id);
                                                                                                } else {
                                                                                                    newPhases[pIdx].modules[mIdx].topics[tIdx].quizData!.mentorIds = [...currentIds, m.id];
                                                                                                }
                                                                                                setPhases(newPhases);
                                                                                            }}
                                                                                            className={`px-2 py-1 rounded border text-[10px] font-medium flex items-center gap-1 transition-colors ${isSelected ? 'bg-rose-600 text-white border-rose-600' : 'bg-white text-slate-600 border-slate-200 hover:border-rose-300'}`}
                                                                                        >
                                                                                            {isSelected && <CheckCircle2 className="w-3 h-3" />}
                                                                                            {m.name}
                                                                                        </button>
                                                                                    );
                                                                                })}
                                                                                {mentors.length === 0 && <p className="text-[10px] text-rose-400 italic">No mentors available.</p>}
                                                                             </div>
                                                                        </div>
                                                                    </div>
                                                                ) : (
                                                                    // Standard Topic Editor
                                                                    <div className="ml-4 space-y-2">
                                                                        <div className="relative">
                                                                             <AlignLeft className="absolute top-2.5 left-2 w-3 h-3 text-slate-400" />
                                                                             <input 
                                                                                type="text"
                                                                                value={topic.description}
                                                                                onChange={(e) => updateTopic(pIdx, mIdx, tIdx, { description: e.target.value })}
                                                                                className="w-full pl-7 pr-2 py-1.5 bg-slate-50 border border-slate-100 rounded text-xs text-slate-600 focus:bg-white focus:border-indigo-200 outline-none transition-all placeholder-slate-400"
                                                                                placeholder="Short Description..."
                                                                             />
                                                                        </div>
                                                                        <RichTextEditor 
                                                                            value={topic.content}
                                                                            onChange={(val) => updateTopic(pIdx, mIdx, tIdx, { content: val })}
                                                                            placeholder="Topic Content..."
                                                                        />
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    ))}
                                                    <button onClick={() => addTopic(pIdx, mIdx)} className="ml-5 mt-2 text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 px-2 py-1 rounded hover:bg-indigo-50 transition-colors w-fit">
                                                        <Plus className="w-3 h-3" /> Add Topic
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    ))}

                                    {/* Add Module Button */}
                                    <button onClick={() => addModule(pIdx)} className="ml-4 w-[calc(100%-1rem)] md:w-[calc(100%-2rem)] py-3 border border-dashed border-slate-300 rounded-xl text-slate-500 hover:text-indigo-600 hover:border-indigo-300 hover:bg-white transition-all flex items-center justify-center gap-2 text-sm font-medium">
                                        <Plus className="w-4 h-4" /> {phase.type === 'project' ? 'Add Project Section' : 'Add Module'}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                    
                    <button onClick={addPhase} className="w-full py-4 border-2 border-dashed border-slate-300 rounded-xl text-slate-500 hover:text-indigo-600 hover:border-indigo-400 hover:bg-indigo-50/50 transition-all flex items-center justify-center gap-2 font-bold text-lg mb-12">
                        <Plus className="w-6 h-6" /> Add New Phase
                    </button>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

// Icon helper
const XIcon = ({className}: {className?: string}) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
);
