import React from 'react';
import { MindMapNode } from '../types';
import { Plus, Edit3, Trash2, Map, ArrowRight } from 'lucide-react';

interface AdminDashboardProps {
  roadmaps: MindMapNode[];
  onCreate: () => void;
  onEdit: (roadmap: MindMapNode) => void;
  onDelete: (id: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ roadmaps, onCreate, onEdit, onDelete }) => {
  return (
    <div className="max-w-5xl mx-auto p-8">
      <div className="flex justify-between items-end mb-8 border-b border-slate-200 pb-6">
        <div>
          <h2 className="text-3xl font-bold text-slate-800 tracking-tight">Dashboard</h2>
          <p className="text-slate-500 mt-2">Manage your career roadmaps.</p>
        </div>
        <button 
          onClick={onCreate}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg font-medium flex items-center gap-2 transition-all shadow-sm hover:shadow-md"
        >
          <Plus className="w-5 h-5" />
          Create Roadmap
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Empty State */}
        {roadmaps.length === 0 && (
            <div className="col-span-full text-center py-20 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm border border-slate-100">
                    <Map className="w-8 h-8 text-slate-300" />
                </div>
                <h3 className="text-lg font-semibold text-slate-700">No roadmaps yet</h3>
                <p className="text-slate-500 text-sm mt-1 mb-6">Create your first career path to get started.</p>
                <button 
                  onClick={onCreate}
                  className="text-indigo-600 font-medium text-sm hover:underline"
                >
                  Create New +
                </button>
            </div>
        )}

        {roadmaps.map((map) => (
          <div key={map.id} className="group bg-white rounded-xl border border-slate-200 hover:border-indigo-300 p-6 shadow-sm hover:shadow-md transition-all flex flex-col">
            <div className="flex items-start justify-between mb-4">
               <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Map className="w-5 h-5" />
               </div>
               <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => onEdit(map)}
                    className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
                    title="Edit"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => onDelete(map.id)}
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
               </div>
            </div>
            
            <h3 className="font-bold text-lg text-slate-800 mb-1 line-clamp-1">{map.label}</h3>
            <p className="text-slate-500 text-sm line-clamp-2 min-h-[2.5rem] mb-4">{map.description || 'No description provided.'}</p>
            
            <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-slate-400">
               <span>{map.metadata?.field || 'General'}</span>
               <span className="flex items-center gap-1 group-hover:text-indigo-600 transition-colors cursor-pointer" onClick={() => onEdit(map)}>
                  Edit Details <ArrowRight className="w-3 h-3" />
               </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};