export type ThemeMode = 'dark' | 'light';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phoneNumber?: string;
  avatarUrl: string;
  role: string;
  plan: 'pro' | 'team' | 'enterprise';
  createdAt: string;
}

export type BlockType = 'p' | 'h1' | 'h2' | 'h3' | 'todo' | 'bullet' | 'numbered' | 'quote' | 'code' | 'callout' | 'divider' | 'toggle' | 'image' | 'table';

export interface DocumentBlock {
  id: string;
  type: BlockType;
  content: string;
  checked?: boolean;
  language?: string;
  color?: string;
  imageUrl?: string;
  isOpen?: boolean; // For toggle blocks
  tableData?: string[][]; // For table blocks
}

export interface DocumentVersion {
  id: string;
  timestamp: string;
  title: string;
  blocksSummary: string;
}

export interface NuvioDocument {
  id: string;
  title: string;
  description?: string;
  icon?: string;
  coverImage?: string;
  parentId?: string | null;
  content?: string;
  blocks: DocumentBlock[];
  tags: string[];
  isFavorite: boolean;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
  versions?: DocumentVersion[];
  linkedDocIds?: string[];
}

export interface Workspace {
  id: string;
  name: string;
  icon: string;
  description?: string;
}

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'done';

export interface TaskItem {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string;
  tags: string[];
  documentId?: string;
  dependencies?: string[];
  completedAt?: string;
}

export interface HabitItem {
  id: string;
  title: string;
  category: string;
  streak: number;
  completedDates: string[]; // YYYY-MM-DD
  frequency: 'daily' | 'weekdays' | 'weekly';
  icon: string;
  color: string;
}

export interface GoalItem {
  id: string;
  title: string;
  category: string;
  targetDate: string;
  progress: number; // 0 - 100
  milestones: { id: string; title: string; completed: boolean }[];
  color: string;
}

export interface MindMapNode {
  id: string;
  label: string;
  x: number;
  y: number;
  color?: string;
  parentId?: string | null;
  noteLink?: string;
  isExpanded?: boolean;
}

export interface MindMapEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
}

export interface MindMap {
  id: string;
  title: string;
  nodes: MindMapNode[];
  edges: MindMapEdge[];
  updatedAt: string;
}

export interface GeneratedImage {
  id: string;
  prompt: string;
  style: string;
  aspectRatio: string;
  imageUrl: string;
  createdAt: string;
  isFavorite?: boolean;
}

export type AssistantContextMode = 'general' | 'current_note' | 'selected_text' | 'pdf' | 'workspace';

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  contextMode?: AssistantContextMode;
  contextTitle?: string;
  isError?: boolean;
}

export interface AssistantConversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  contextMode: AssistantContextMode;
  messages: AssistantMessage[];
}

export interface DrawingStroke {
  id: string;
  type: 'pen' | 'brush' | 'highlighter' | 'rect' | 'circle' | 'arrow' | 'line' | 'text';
  points: { x: number; y: number }[];
  color: string;
  width: number;
  opacity?: number;
  text?: string;
}

export interface DrawingCanvasData {
  id: string;
  title: string;
  strokes: DrawingStroke[];
  updatedAt: string;
  thumbnail?: string;
}

export interface PDFPage {
  pageNumber: number;
  text: string;
  isScanned?: boolean;
}

export interface PDFAnnotation {
  id: string;
  page: number;
  text: string;
  color: string;
  note: string;
  createdAt?: string;
}

export interface PDFBookmark {
  id: string;
  page: number;
  title: string;
  createdAt: string;
}

export interface PDFCitation {
  page: number;
  snippet: string;
}

export interface PDFChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  citations?: PDFCitation[];
  followUps?: string[];
}

export interface PDFDocument {
  id: string;
  title: string;
  pages: number;
  fileSize: string;
  category: string;
  uploadDate: string;
  contentSnippet: string;
  fullText: string;
  extractedPages?: PDFPage[];
  annotations: PDFAnnotation[];
  bookmarks?: PDFBookmark[];
  chatHistory?: PDFChatMessage[];
  status?: 'ready' | 'processing' | 'error';
  storageKey?: string;
}

export interface Flashcard {
  id: string;
  question: string;
  answer: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  lastReviewed?: string;
  nextReview?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface Quiz {
  id: string;
  title: string;
  sourceDocTitle: string;
  questions: QuizQuestion[];
}

export interface DatabaseRow {
  id: string;
  name: string;
  status: string;
  priority: string;
  dueDate: string;
  assignee: string;
  tags: string[];
  progress: number;
  notes?: string;
}

export type ActiveView = 
  | 'dashboard'
  | 'document'
  | 'all-notes'
  | 'workspace'
  | 'ai-chat'
  | 'creative-studio'
  | 'mind-maps'
  | 'drawing'
  | 'image-studio'
  | 'pdf-intelligence'
  | 'tasks'
  | 'tasks-planner'
  | 'calendar'
  | 'databases'
  | 'templates'
  | 'flashcards-quizzes'
  | 'favorites'
  | 'settings';

export interface NavigationEntry {
  view: ActiveView;
  documentId?: string | null;
}
