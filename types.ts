
export interface RoadmapMetadata {
  field?: string;
  duration?: string;
  prerequisites?: string;
  skills?: string;
  relatedRoles?: string;
  type?: 'project' | 'standard' | 'quiz' | 'miniproject'; // Added quiz and miniproject
}

export interface QuizQuestion {
  id: string;
  text: string;
  options: string[];
  correctAnswer: number; // Index of the correct option
  explanation: string; // Mandatory now
}

export interface Mentor {
  id: string;
  name: string;
  role: string;
  link: string;
  experience?: string;
}

export interface MindMapNode {
  id: string;
  label: string;
  description?: string; // Short summary for cards/lists
  content?: string; // Detailed HTML content for the topic page
  children?: MindMapNode[];
  _children?: MindMapNode[]; // For D3 internal storage of hidden nodes
  
  // Roadmap specific metadata (usually on the root node)
  metadata?: RoadmapMetadata;
  mentors?: Mentor[]; // Centralized list of mentors

  // Generic mentor reference for any node type (including standard topics)
  mentorIds?: string[];

  // New Data Fields for specialized nodes
  quizData?: {
    questions: QuizQuestion[];
    mentorIds?: string[]; // References to root mentors
  };
  
  projectData?: {
    overview: string;
    requirements: string[];
    deliverables: string[];
    mentorIds?: string[]; // References to root mentors
  };

  // Visual properties used by D3
  x?: number;
  y?: number;
  depth?: number;
  collapsed?: boolean;
}

export interface MindMapData {
  root: MindMapNode;
}

export enum LoadingState {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}