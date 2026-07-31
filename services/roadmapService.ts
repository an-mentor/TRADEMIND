
import { MindMapNode } from '../types';
import { INITIAL_MIND_MAP } from '../constants';

// This service mimics a PostgreSQL backend interaction.
// In a real app, these methods would be async fetch() calls to your API.

// CHANGED KEY: Forces browser to ignore old cached version and load the new JSON demo.
const STORAGE_KEY = 'roadmap_demo_v11';

// Initialize DB with some data if empty
const initDB = () => {
  const existing = localStorage.getItem(STORAGE_KEY);
  if (!existing) {
    const initialData = [INITIAL_MIND_MAP];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
  }
};

initDB();

export const RoadmapService = {
  getAll: async (): Promise<MindMapNode[]> => {
    // Simulator delay
    await new Promise(resolve => setTimeout(resolve, 300));
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },

  getById: async (id: string): Promise<MindMapNode | undefined> => {
    await new Promise(resolve => setTimeout(resolve, 200));
    const data = localStorage.getItem(STORAGE_KEY);
    const roadmaps: MindMapNode[] = data ? JSON.parse(data) : [];
    return roadmaps.find(r => r.id === id);
  },

  save: async (roadmap: MindMapNode): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 400));
    const data = localStorage.getItem(STORAGE_KEY);
    let roadmaps: MindMapNode[] = data ? JSON.parse(data) : [];
    
    const index = roadmaps.findIndex(r => r.id === roadmap.id);
    if (index >= 0) {
      roadmaps[index] = roadmap;
    } else {
      roadmaps.push(roadmap);
    }
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(roadmaps));
  },

  delete: async (id: string): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const data = localStorage.getItem(STORAGE_KEY);
    let roadmaps: MindMapNode[] = data ? JSON.parse(data) : [];
    
    roadmaps = roadmaps.filter(r => r.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(roadmaps));
  }
};