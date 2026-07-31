import React, { useState, useEffect } from 'react';
import { MindMapNode } from '../types';
import { RoadmapService } from '../services/roadmapService';
import { AdminDashboard } from './AdminDashboard';
import { RoadmapEditor } from './RoadmapEditor';
import { Loader2 } from 'lucide-react';

interface AdminPanelProps {
  onRoadmapUpdate: () => void; // Callback to tell App to refresh if needed
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ onRoadmapUpdate }) => {
  const [view, setView] = useState<'dashboard' | 'editor'>('dashboard');
  const [roadmaps, setRoadmaps] = useState<MindMapNode[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchRoadmaps = async () => {
    setLoading(true);
    const data = await RoadmapService.getAll();
    setRoadmaps(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchRoadmaps();
  }, []);

  const handleCreate = () => {
    setEditingId(null);
    setView('editor');
  };

  const handleEdit = (map: MindMapNode) => {
    setEditingId(map.id);
    setView('editor');
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this roadmap?')) {
      await RoadmapService.delete(id);
      await fetchRoadmaps();
      onRoadmapUpdate();
    }
  };

  const handleSave = async (data: MindMapNode) => {
    await RoadmapService.save(data);
    await fetchRoadmaps();
    setView('dashboard');
    onRoadmapUpdate();
  };

  const handleCancel = () => {
    setView('dashboard');
  };

  if (loading && roadmaps.length === 0) {
    return (
        <div className="w-full h-full flex items-center justify-center bg-slate-50">
            <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        </div>
    );
  }

  if (view === 'editor') {
    const editingData = editingId ? roadmaps.find(r => r.id === editingId) : null;
    return (
      <RoadmapEditor 
        initialData={editingData} 
        onSave={handleSave} 
        onCancel={handleCancel} 
      />
    );
  }

  return (
    <div className="w-full h-full overflow-y-auto bg-slate-50">
      <AdminDashboard 
        roadmaps={roadmaps}
        onCreate={handleCreate}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
    </div>
  );
};