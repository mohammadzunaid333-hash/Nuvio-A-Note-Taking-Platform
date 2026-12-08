import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  ActiveView,
  NavigationEntry,
  NuvioDocument,
  TaskItem,
  HabitItem,
  GoalItem,
  MindMap,
  GeneratedImage,
  DrawingCanvasData,
  PDFDocument,
  PDFChatMessage,
  PDFBookmark,
  PDFAnnotation,
  UserProfile,
  DatabaseRow,
  Workspace,
  Flashcard,
  Quiz,
  ThemeMode,
  DocumentBlock,
  AssistantConversation,
  AssistantMessage,
  AssistantContextMode
} from '../types';
import { StorageService, stripTitleEmojis } from '../services/storage';
import { PdfStorageService } from '../services/pdfStorage';
import { FirebaseAuthService } from '../services/firebase';

export interface ToastMessage {
  id: string;
  title: string;
  message?: string;
  type: 'success' | 'info' | 'warning' | 'error';
}

interface AppContextType {
  user: UserProfile | null;
  setUser: (user: UserProfile | null) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  activeView: ActiveView;
  setActiveView: (view: ActiveView) => void;
  activeDocumentId: string | null;
  setActiveDocumentId: (id: string | null) => void;
  openDocument: (id: string) => void;

  // Navigation & History
  navHistory: NavigationEntry[];
  canGoBack: boolean;
  goBack: () => void;
  navigateTo: (view: ActiveView, documentId?: string | null) => void;

  // Workspaces
  workspaces: Workspace[];
  activeWorkspaceId: string;
  setActiveWorkspaceId: (id: string) => void;

  // Documents
  documents: NuvioDocument[];
  createDocument: (title?: string, parentId?: string | null) => NuvioDocument;
  updateDocument: (id: string, updates: Partial<NuvioDocument>) => void;
  deleteDocument: (id: string) => void;
  duplicateDocument: (id: string) => NuvioDocument | undefined;
  restoreDocument: (id: string) => void;
  toggleFavoriteDocument: (id: string) => void;

  // Tasks
  tasks: TaskItem[];
  createTask: (title: string, priority?: TaskItem['priority'], dueDate?: string) => void;
  updateTask: (id: string, updates: Partial<TaskItem>) => void;
  deleteTask: (id: string) => void;
  toggleTaskStatus: (id: string) => void;

  // Habits
  habits: HabitItem[];
  toggleHabitDate: (id: string, dateStr: string) => void;
  createHabit: (title: string, category: string, icon: string, color: string) => void;
  deleteHabit: (id: string) => void;

  // Goals
  goals: GoalItem[];
  toggleGoalMilestone: (goalId: string, milestoneId: string) => void;
  createGoal: (title: string, category: string, targetDate: string, color: string) => void;

  // Mind Maps
  mindMaps: MindMap[];
  saveMindMap: (map: MindMap) => void;
  createMindMap: (title: string) => MindMap;
  deleteMindMap: (id: string) => void;

  // Images
  images: GeneratedImage[];
  addImage: (image: GeneratedImage) => void;
  deleteImage: (id: string) => void;
  toggleFavoriteImage: (id: string) => void;

  // Drawings
  drawings: DrawingCanvasData[];
  saveDrawing: (drawing: DrawingCanvasData) => void;

  // PDFs
  pdfs: PDFDocument[];
  addPdf: (pdf: PDFDocument, binaryBuffer?: ArrayBuffer) => void;
  updatePdf: (pdfId: string, updates: Partial<PDFDocument>) => void;
  deletePdf: (id: string) => void;
  addPdfAnnotation: (pdfId: string, text: string, note: string, color?: string, page?: number) => void;
  deletePdfAnnotation: (pdfId: string, annotationId: string) => void;
  addPdfBookmark: (pdfId: string, page: number, title?: string) => void;
  deletePdfBookmark: (pdfId: string, bookmarkId: string) => void;
  addPdfChatMessage: (pdfId: string, message: PDFChatMessage) => void;
  clearPdfChatHistory: (pdfId: string) => void;

  // Databases
  databases: DatabaseRow[];
  createDatabaseRow: (row: Partial<DatabaseRow>) => void;
  updateDatabaseRow: (id: string, updates: Partial<DatabaseRow>) => void;
  deleteDatabaseRow: (id: string) => void;

  // Flashcards & Quizzes
  flashcards: Flashcard[];
  addFlashcards: (newCards: Flashcard[]) => void;
  deleteFlashcard: (id: string) => void;
  quizzes: Quiz[];
  addQuiz: (quiz: Quiz) => void;

  // UI Layout & Modals
  isSidebarOpen: boolean;
  setIsSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  toggleSidebar: () => void;
  isCommandPaletteOpen: boolean;
  setIsCommandPaletteOpen: (open: boolean) => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  isSettingsModalOpen: boolean;
  setIsSettingsModalOpen: (open: boolean) => void;
  isAiPanelOpen: boolean;
  setIsAiPanelOpen: (open: boolean | ((prev: boolean) => boolean)) => void;

  // AI Assistant Conversations
  conversations: AssistantConversation[];
  activeConversationId: string;
  setActiveConversationId: (id: string) => void;
  createConversation: (title?: string, contextMode?: AssistantContextMode) => string;
  updateConversation: (id: string, updates: Partial<AssistantConversation>) => void;
  deleteConversation: (id: string) => void;
  addMessageToConversation: (conversationId: string, message: AssistantMessage) => void;
  clearConversation: (conversationId: string) => void;

  // Toasts
  toasts: ToastMessage[];
  showToast: (title: string, message?: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUserState] = useState<UserProfile | null>(() => StorageService.getUser());
  const [theme, setThemeState] = useState<ThemeMode>(() => StorageService.getTheme());
  const [activeView, setActiveViewState] = useState<ActiveView>('dashboard');
  const [activeDocumentId, setActiveDocumentIdState] = useState<string | null>('doc_welcome');
  const [navHistory, setNavHistory] = useState<NavigationEntry[]>([{ view: 'dashboard', documentId: null }]);
  
  const [workspaces, setWorkspaces] = useState<Workspace[]>(() => StorageService.getWorkspaces());
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string>('ws_main');

  const [documents, setDocuments] = useState<NuvioDocument[]>(() => StorageService.getDocuments());
  const [tasks, setTasks] = useState<TaskItem[]>(() => StorageService.getTasks());
  const [habits, setHabits] = useState<HabitItem[]>(() => StorageService.getHabits());
  const [goals, setGoals] = useState<GoalItem[]>(() => StorageService.getGoals());
  const [mindMaps, setMindMaps] = useState<MindMap[]>(() => StorageService.getMindMaps());
  const [images, setImages] = useState<GeneratedImage[]>(() => StorageService.getImages());
  const [drawings, setDrawings] = useState<DrawingCanvasData[]>(() => StorageService.getDrawings());
  const [pdfs, setPdfs] = useState<PDFDocument[]>(() => StorageService.getPdfs());
  const [databases, setDatabases] = useState<DatabaseRow[]>(() => StorageService.getDatabases());
  const [flashcards, setFlashcards] = useState<Flashcard[]>(() => StorageService.getFlashcards());
  const [quizzes, setQuizzes] = useState<Quiz[]>(() => StorageService.getQuizzes());
  const [conversations, setConversations] = useState<AssistantConversation[]>(() => {
    const loaded = StorageService.getConversations();
    if (loaded && loaded.length > 0) return loaded;
    return [
      {
        id: 'conv_default',
        title: 'New Chat',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        contextMode: 'general',
        messages: [
          {
            id: 'm_init',
            role: 'assistant',
            text: 'Hello! I am NUVIO AI, powered by Gemini. How can I assist you today?',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ],
      },
    ];
  });
  const [activeConversationId, setActiveConversationId] = useState<string>(() => {
    const loaded = StorageService.getConversations();
    return loaded?.[0]?.id || 'conv_default';
  });

  // UI controls
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isAiPanelOpen, setIsAiPanelOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('nuvio_sidebar_open');
      if (saved !== null) return saved === 'true';
      return window.innerWidth >= 768;
    }
    return true;
  });
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('nuvio_sidebar_open', String(isSidebarOpen));
    }
  }, [isSidebarOpen]);

  // Apply dark/light class to root html
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    StorageService.saveTheme(theme);
  }, [theme]);

  // Keyboard shortcut for Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const toggleTheme = () => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Listen for real Firebase auth state transitions
  useEffect(() => {
    const unsubscribe = FirebaseAuthService.onAuthStateChanged((profile) => {
      if (profile) {
        setUserState(profile);
        StorageService.saveUser(profile);
      }
    });
    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, []);

  const setUser = (newUser: UserProfile | null) => {
    setUserState(newUser);
    StorageService.saveUser(newUser);
  };

  const showToast = (title: string, message?: string, type: ToastMessage['type'] = 'info') => {
    const id = 'toast_' + Date.now() + Math.random().toString(36).substring(2, 6);
    setToasts((prev) => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      dismissToast(id);
    }, 4000);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Navigation & History State Machine
  const navigateTo = useCallback((view: ActiveView, documentId: string | null = null, replace = false) => {
    setActiveViewState(view);
    setActiveDocumentIdState(documentId);

    setNavHistory((prev) => {
      const top = prev[prev.length - 1];
      if (top && top.view === view && top.documentId === documentId) {
        return prev;
      }
      return [...prev, { view, documentId }];
    });

    try {
      const stateObj = { view, documentId };
      const url = `?view=${view}${documentId ? `&doc=${documentId}` : ''}`;
      if (replace) {
        window.history.replaceState(stateObj, '', url);
      } else {
        window.history.pushState(stateObj, '', url);
      }
    } catch {}
  }, []);

  const setActiveView = useCallback((view: ActiveView) => {
    navigateTo(view, view === 'document' ? activeDocumentId : null);
  }, [navigateTo, activeDocumentId]);

  const setActiveDocumentId = useCallback((id: string | null) => {
    setActiveDocumentIdState(id);
  }, []);

  const openDocument = useCallback((id: string) => {
    navigateTo('document', id);
  }, [navigateTo]);

  // Synchronize browser popstate for native Back & Forward buttons
  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      if (e.state && e.state.view) {
        setActiveViewState(e.state.view);
        setActiveDocumentIdState(e.state.documentId || null);
        setNavHistory((prev) => {
          if (prev.length > 1) {
            return prev.slice(0, -1);
          }
          return [{ view: e.state.view, documentId: e.state.documentId || null }];
        });
      } else {
        setActiveViewState('dashboard');
        setActiveDocumentIdState(null);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Universal Back navigation handler
  const goBack = useCallback(() => {
    if (isSettingsModalOpen) {
      setIsSettingsModalOpen(false);
      return;
    }
    if (isAuthModalOpen) {
      setIsAuthModalOpen(false);
      return;
    }

    if (navHistory.length > 1) {
      const updated = [...navHistory];
      updated.pop(); // remove current page
      const target = updated[updated.length - 1];
      setNavHistory(updated);
      setActiveViewState(target.view);
      setActiveDocumentIdState(target.documentId || null);
      try {
        window.history.back();
      } catch {}
      return;
    }

    // Fallback when no previous internal page exists in history:
    // "If no previous internal page exists, navigate to the correct parent page or Home."
    if (activeView === 'document') {
      const currentDoc = documents.find((d) => d.id === activeDocumentId);
      if (currentDoc?.parentId) {
        const parentDoc = documents.find((d) => d.id === currentDoc.parentId);
        if (parentDoc) {
          navigateTo('document', parentDoc.id);
          return;
        }
      }
      navigateTo('all-notes', null);
      return;
    }

    if (activeView === 'mind-maps' || activeView === 'drawing' || activeView === 'image-studio') {
      navigateTo('creative-studio', null);
      return;
    }

    if (activeView === 'calendar') {
      navigateTo('tasks-planner', null);
      return;
    }

    if (activeView === 'favorites') {
      navigateTo('all-notes', null);
      return;
    }

    if (activeView !== 'dashboard') {
      navigateTo('dashboard', null);
    }
  }, [isSettingsModalOpen, isAuthModalOpen, navHistory, activeView, activeDocumentId, documents, navigateTo]);

  // Global keyboard shortcut for back navigation: Alt+Left Arrow / Cmd+[
  useEffect(() => {
    const handleKeyNav = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      const isInput = tag === 'INPUT' || tag === 'TEXTAREA' || (e.target as HTMLElement)?.isContentEditable;
      if (((e.altKey && e.key === 'ArrowLeft') || ((e.metaKey || e.ctrlKey) && e.key === '[')) && !isInput) {
        e.preventDefault();
        goBack();
      }
    };
    window.addEventListener('keydown', handleKeyNav);
    return () => window.removeEventListener('keydown', handleKeyNav);
  }, [goBack]);

  const canGoBack = activeView !== 'dashboard' || navHistory.length > 1 || isSettingsModalOpen || isAuthModalOpen;


  // Documents
  const createDocument = (title = 'Untitled Note', parentId: string | null = null): NuvioDocument => {
    const cleanTitle = stripTitleEmojis(title) || 'Untitled Note';
    const newDoc: NuvioDocument = {
      id: 'doc_' + Date.now(),
      title: cleanTitle,
      icon: '',
      parentId,
      isFavorite: false,
      isArchived: false,
      tags: ['Draft'],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      blocks: [
        {
          id: 'b_' + Date.now(),
          type: 'p',
          content: '',
        },
      ],
      content: '',
      versions: [
        {
          id: 'v_init',
          timestamp: new Date().toISOString(),
          title: 'Initial Document Creation',
          blocksSummary: 'Created note.',
        },
      ],
    };

    const updated = [newDoc, ...documents];
    setDocuments(updated);
    StorageService.saveDocuments(updated);
    setActiveDocumentId(newDoc.id);
    setActiveView('document');
    showToast('New document created', cleanTitle, 'success');
    return newDoc;
  };

  const updateDocument = (id: string, updates: Partial<NuvioDocument>) => {
    const sanitizedUpdates = { ...updates };
    if (sanitizedUpdates.title !== undefined) {
      sanitizedUpdates.title = stripTitleEmojis(sanitizedUpdates.title);
    }
    if (sanitizedUpdates.icon && /[\p{Extended_Pictographic}\uFE0F\u200D\u2600-\u26FF\u2700-\u27BF]/gu.test(sanitizedUpdates.icon)) {
      sanitizedUpdates.icon = '';
    }

    setDocuments((prev) => {
      const updated = prev.map((doc) => {
        if (doc.id === id) {
          const updatedDoc = {
            ...doc,
            ...sanitizedUpdates,
            updatedAt: new Date().toISOString(),
          };
          return updatedDoc;
        }
        return doc;
      });
      StorageService.saveDocuments(updated);
      return updated;
    });
  };

  const deleteDocument = (id: string) => {
    setDocuments((prev) => {
      const updated = prev.filter((d) => d.id !== id);
      StorageService.saveDocuments(updated);
      return updated;
    });
    if (activeDocumentId === id) {
      setActiveDocumentId(documents.find((d) => d.id !== id)?.id || null);
    }
    showToast('Document moved to trash', undefined, 'info');
  };

  const duplicateDocument = (id: string): NuvioDocument | undefined => {
    const target = documents.find((d) => d.id === id);
    if (!target) return undefined;
    const cleanTargetTitle = stripTitleEmojis(target.title);
    const dup: NuvioDocument = {
      ...target,
      id: 'doc_' + Date.now(),
      title: `${cleanTargetTitle} (Copy)`,
      icon: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      blocks: target.blocks.map((b) => ({ ...b, id: 'b_' + Date.now() + Math.random().toString(36).substring(2, 5) })),
    };
    const updated = [dup, ...documents];
    setDocuments(updated);
    StorageService.saveDocuments(updated);
    setActiveDocumentId(dup.id);
    setActiveView('document');
    showToast('Document duplicated', dup.title, 'success');
    return dup;
  };

  const restoreDocument = (id: string) => {
    setDocuments((prev) => {
      const updated = prev.map((d) => (d.id === id ? { ...d, isArchived: false } : d));
      StorageService.saveDocuments(updated);
      return updated;
    });
    showToast('Document restored', undefined, 'success');
  };

  const toggleFavoriteDocument = (id: string) => {
    setDocuments((prev) => {
      const updated = prev.map((d) => (d.id === id ? { ...d, isFavorite: !d.isFavorite } : d));
      StorageService.saveDocuments(updated);
      return updated;
    });
  };

  // Tasks
  const createTask = (title: string, priority: TaskItem['priority'] = 'medium', dueDate?: string) => {
    const newTask: TaskItem = {
      id: 'tsk_' + Date.now(),
      title,
      priority,
      status: 'todo',
      dueDate: dueDate || new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
      tags: ['Workspace'],
    };
    const updated = [newTask, ...tasks];
    setTasks(updated);
    StorageService.saveTasks(updated);
    showToast('Task added', title, 'success');
  };

  const updateTask = (id: string, updates: Partial<TaskItem>) => {
    setTasks((prev) => {
      const updated = prev.map((t) => (t.id === id ? { ...t, ...updates } : t));
      StorageService.saveTasks(updated);
      return updated;
    });
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => {
      const updated = prev.filter((t) => t.id !== id);
      StorageService.saveTasks(updated);
      return updated;
    });
  };

  const toggleTaskStatus = (id: string) => {
    setTasks((prev) => {
      const updated = prev.map((t) => {
        if (t.id === id) {
          const nextStatus: TaskItem['status'] = t.status === 'done' ? 'todo' : 'done';
          return {
            ...t,
            status: nextStatus,
            completedAt: nextStatus === 'done' ? new Date().toISOString() : undefined,
          };
        }
        return t;
      });
      StorageService.saveTasks(updated);
      return updated;
    });
  };

  // Habits
  const toggleHabitDate = (id: string, dateStr: string) => {
    setHabits((prev) => {
      const updated = prev.map((h) => {
        if (h.id === id) {
          const hasDate = h.completedDates.includes(dateStr);
          const newDates = hasDate
            ? h.completedDates.filter((d) => d !== dateStr)
            : [...h.completedDates, dateStr];
          const newStreak = hasDate ? Math.max(0, h.streak - 1) : h.streak + 1;
          return { ...h, completedDates: newDates, streak: newStreak };
        }
        return h;
      });
      StorageService.saveHabits(updated);
      return updated;
    });
  };

  const createHabit = (title: string, category: string, icon: string, color: string) => {
    const newHabit: HabitItem = {
      id: 'hbt_' + Date.now(),
      title,
      category,
      icon,
      color,
      streak: 1,
      frequency: 'daily',
      completedDates: [new Date().toISOString().split('T')[0]],
    };
    const updated = [...habits, newHabit];
    setHabits(updated);
    StorageService.saveHabits(updated);
    showToast('New habit tracked', title, 'success');
  };

  const deleteHabit = (id: string) => {
    setHabits((prev) => {
      const updated = prev.filter((h) => h.id !== id);
      StorageService.saveHabits(updated);
      return updated;
    });
  };

  // Goals
  const toggleGoalMilestone = (goalId: string, milestoneId: string) => {
    setGoals((prev) => {
      const updated = prev.map((g) => {
        if (g.id === goalId) {
          const updatedMilestones = g.milestones.map((m) =>
            m.id === milestoneId ? { ...m, completed: !m.completed } : m
          );
          const completedCount = updatedMilestones.filter((m) => m.completed).length;
          const progress = Math.round((completedCount / (updatedMilestones.length || 1)) * 100);
          return { ...g, milestones: updatedMilestones, progress };
        }
        return g;
      });
      StorageService.saveGoals(updated);
      return updated;
    });
  };

  const createGoal = (title: string, category: string, targetDate: string, color: string) => {
    const newGoal: GoalItem = {
      id: 'gol_' + Date.now(),
      title,
      category,
      targetDate,
      progress: 0,
      color,
      milestones: [
        { id: 'm_' + Date.now() + '_1', title: 'Phase 1: Initial Specification', completed: false },
        { id: 'm_' + Date.now() + '_2', title: 'Phase 2: Alpha Execution', completed: false },
      ],
    };
    const updated = [...goals, newGoal];
    setGoals(updated);
    StorageService.saveGoals(updated);
    showToast('Goal established', title, 'success');
  };

  // Mind Maps
  const saveMindMap = (map: MindMap) => {
    setMindMaps((prev) => {
      const exists = prev.some((m) => m.id === map.id);
      const updated = exists ? prev.map((m) => (m.id === map.id ? map : m)) : [map, ...prev];
      StorageService.saveMindMaps(updated);
      return updated;
    });
  };

  const createMindMap = (title: string): MindMap => {
    const newMap: MindMap = {
      id: 'map_' + Date.now(),
      title,
      updatedAt: new Date().toISOString(),
      nodes: [
        { id: 'root', label: title, x: 400, y: 200, color: '#6366F1', parentId: null, isExpanded: true },
        { id: 'branch_1', label: 'Key Objectives', x: 220, y: 320, color: '#06B6D4', parentId: 'root', isExpanded: true },
        { id: 'branch_2', label: 'Architecture & Tech', x: 580, y: 320, color: '#8B5CF6', parentId: 'root', isExpanded: true },
      ],
      edges: [
        { id: 'e1', source: 'root', target: 'branch_1' },
        { id: 'e2', source: 'root', target: 'branch_2' },
      ],
    };
    saveMindMap(newMap);
    showToast('Mind Map initialized', title, 'success');
    return newMap;
  };

  const deleteMindMap = (id: string) => {
    setMindMaps((prev) => {
      const updated = prev.filter((m) => m.id !== id);
      StorageService.saveMindMaps(updated);
      return updated;
    });
  };

  // Images
  const addImage = (img: GeneratedImage) => {
    const updated = [img, ...images];
    setImages(updated);
    StorageService.saveImages(updated);
    showToast('AI Image generated', img.prompt.slice(0, 30) + '...', 'success');
  };

  const deleteImage = (id: string) => {
    setImages((prev) => {
      const updated = prev.filter((i) => i.id !== id);
      StorageService.saveImages(updated);
      return updated;
    });
  };

  const toggleFavoriteImage = (id: string) => {
    setImages((prev) => {
      const updated = prev.map((i) => (i.id === id ? { ...i, isFavorite: !i.isFavorite } : i));
      StorageService.saveImages(updated);
      return updated;
    });
  };

  // Drawings
  const saveDrawing = (drawing: DrawingCanvasData) => {
    setDrawings((prev) => {
      const exists = prev.some((d) => d.id === drawing.id);
      const updated = exists ? prev.map((d) => (d.id === drawing.id ? drawing : d)) : [drawing, ...prev];
      StorageService.saveDrawings(updated);
      return updated;
    });
  };

  // PDFs
  const addPdf = (pdf: PDFDocument, binaryBuffer?: ArrayBuffer) => {
    if (binaryBuffer) {
      PdfStorageService.savePdfBinary(pdf.id, binaryBuffer).catch(console.warn);
    }
    const updated = [pdf, ...pdfs];
    setPdfs(updated);
    StorageService.savePdfs(updated);
    showToast('Document ingested into Intelligence engine', pdf.title, 'success');
  };

  const updatePdf = (pdfId: string, updates: Partial<PDFDocument>) => {
    setPdfs((prev) => {
      const updated = prev.map((p) => (p.id === pdfId ? { ...p, ...updates } : p));
      StorageService.savePdfs(updated);
      return updated;
    });
  };

  const deletePdf = (id: string) => {
    PdfStorageService.deletePdfBinary(id).catch(console.warn);
    setPdfs((prev) => {
      const updated = prev.filter((p) => p.id !== id);
      StorageService.savePdfs(updated);
      return updated;
    });
    showToast('Document removed', undefined, 'info');
  };

  const addPdfAnnotation = (pdfId: string, text: string, note: string, color = '#F59E0B', page = 1) => {
    setPdfs((prev) => {
      const updated = prev.map((p) => {
        if (p.id === pdfId) {
          const newAnno: PDFAnnotation = {
            id: 'an_' + Date.now(),
            page,
            text,
            color,
            note,
            createdAt: new Date().toISOString().split('T')[0],
          };
          return { ...p, annotations: [...(p.annotations || []), newAnno] };
        }
        return p;
      });
      StorageService.savePdfs(updated);
      return updated;
    });
    showToast('Annotation pinned', `Page ${page}: ${note}`, 'info');
  };

  const deletePdfAnnotation = (pdfId: string, annotationId: string) => {
    setPdfs((prev) => {
      const updated = prev.map((p) => {
        if (p.id === pdfId) {
          return {
            ...p,
            annotations: (p.annotations || []).filter((a) => a.id !== annotationId),
          };
        }
        return p;
      });
      StorageService.savePdfs(updated);
      return updated;
    });
  };

  const addPdfBookmark = (pdfId: string, page: number, title?: string) => {
    setPdfs((prev) => {
      const updated = prev.map((p) => {
        if (p.id === pdfId) {
          const existing = (p.bookmarks || []).find((b) => b.page === page);
          if (existing) return p;
          const newBm: PDFBookmark = {
            id: 'bm_' + Date.now(),
            page,
            title: title || `Page ${page}`,
            createdAt: new Date().toISOString().split('T')[0],
          };
          return { ...p, bookmarks: [...(p.bookmarks || []), newBm] };
        }
        return p;
      });
      StorageService.savePdfs(updated);
      return updated;
    });
    showToast('Bookmark added', `Page ${page}`, 'info');
  };

  const deletePdfBookmark = (pdfId: string, bookmarkId: string) => {
    setPdfs((prev) => {
      const updated = prev.map((p) => {
        if (p.id === pdfId) {
          return {
            ...p,
            bookmarks: (p.bookmarks || []).filter((b) => b.id !== bookmarkId),
          };
        }
        return p;
      });
      StorageService.savePdfs(updated);
      return updated;
    });
  };

  const addPdfChatMessage = (pdfId: string, message: PDFChatMessage) => {
    setPdfs((prev) => {
      const updated = prev.map((p) => {
        if (p.id === pdfId) {
          return {
            ...p,
            chatHistory: [...(p.chatHistory || []), message],
          };
        }
        return p;
      });
      StorageService.savePdfs(updated);
      return updated;
    });
  };

  const clearPdfChatHistory = (pdfId: string) => {
    setPdfs((prev) => {
      const updated = prev.map((p) => (p.id === pdfId ? { ...p, chatHistory: [] } : p));
      StorageService.savePdfs(updated);
      return updated;
    });
  };

  // Databases
  const createDatabaseRow = (row: Partial<DatabaseRow>) => {
    const newRow: DatabaseRow = {
      id: 'row_' + Date.now(),
      name: row.name || 'New Record',
      status: row.status || 'To Do',
      priority: row.priority || 'Medium',
      dueDate: row.dueDate || new Date().toISOString().split('T')[0],
      assignee: row.assignee || user?.name || 'Alex Vance',
      tags: row.tags || ['General'],
      progress: row.progress || 0,
      notes: row.notes || '',
    };
    const updated = [newRow, ...databases];
    setDatabases(updated);
    StorageService.saveDatabases(updated);
    showToast('Database row created', newRow.name, 'success');
  };

  const updateDatabaseRow = (id: string, updates: Partial<DatabaseRow>) => {
    setDatabases((prev) => {
      const updated = prev.map((r) => (r.id === id ? { ...r, ...updates } : r));
      StorageService.saveDatabases(updated);
      return updated;
    });
  };

  const deleteDatabaseRow = (id: string) => {
    setDatabases((prev) => {
      const updated = prev.filter((r) => r.id !== id);
      StorageService.saveDatabases(updated);
      return updated;
    });
  };

  // Flashcards & Quizzes
  const addFlashcards = (newCards: Flashcard[]) => {
    const updated = [...newCards, ...flashcards];
    setFlashcards(updated);
    StorageService.saveFlashcards(updated);
    showToast(`Added ${newCards.length} flashcards to study deck`, undefined, 'success');
  };

  const deleteFlashcard = (id: string) => {
    setFlashcards((prev) => {
      const updated = prev.filter((f) => f.id !== id);
      StorageService.saveFlashcards(updated);
      return updated;
    });
  };

  const addQuiz = (quiz: Quiz) => {
    const updated = [quiz, ...quizzes];
    setQuizzes(updated);
    StorageService.saveQuizzes(updated);
    showToast('New AI Quiz generated', quiz.title, 'success');
  };

  // AI Assistant Conversation Handlers
  const createConversation = (title = 'New Chat', contextMode: AssistantContextMode = 'general') => {
    const newConv: AssistantConversation = {
      id: 'conv_' + Date.now(),
      title,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      contextMode,
      messages: [
        {
          id: 'm_' + Date.now(),
          role: 'assistant',
          text: 'Hello! I am NUVIO AI. How can I help you today?',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ],
    };
    const updated = [newConv, ...conversations];
    setConversations(updated);
    setActiveConversationId(newConv.id);
    StorageService.saveConversations(updated);
    return newConv.id;
  };

  const updateConversation = (id: string, updates: Partial<AssistantConversation>) => {
    setConversations((prev) => {
      const updated = prev.map((c) => (c.id === id ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c));
      StorageService.saveConversations(updated);
      return updated;
    });
  };

  const deleteConversation = (id: string) => {
    setConversations((prev) => {
      const updated = prev.filter((c) => c.id !== id);
      if (activeConversationId === id) {
        if (updated.length > 0) {
          setActiveConversationId(updated[0].id);
        } else {
          // create a default one
          const fresh: AssistantConversation = {
            id: 'conv_' + Date.now(),
            title: 'New Chat',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            contextMode: 'general',
            messages: [
              {
                id: 'm_' + Date.now(),
                role: 'assistant',
                text: 'Hello! I am NUVIO AI. How can I help you today?',
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              },
            ],
          };
          StorageService.saveConversations([fresh]);
          setActiveConversationId(fresh.id);
          return [fresh];
        }
      }
      StorageService.saveConversations(updated);
      return updated;
    });
    showToast('Conversation deleted', undefined, 'info');
  };

  const addMessageToConversation = (conversationId: string, message: AssistantMessage) => {
    setConversations((prev) => {
      const updated = prev.map((c) => {
        if (c.id === conversationId) {
          let title = c.title;
          if (c.title === 'New Chat' && message.role === 'user') {
            title = message.text.slice(0, 32).trim();
          }
          return {
            ...c,
            title,
            updatedAt: new Date().toISOString(),
            messages: [...c.messages, message],
          };
        }
        return c;
      });
      StorageService.saveConversations(updated);
      return updated;
    });
  };

  const clearConversation = (conversationId: string) => {
    setConversations((prev) => {
      const updated = prev.map((c) =>
        c.id === conversationId
          ? {
              ...c,
              messages: [
                {
                  id: 'm_' + Date.now(),
                  role: 'assistant',
                  text: 'Chat cleared. How can I assist you?',
                  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                },
              ],
            }
          : c
      );
      StorageService.saveConversations(updated);
      return updated;
    });
    showToast('Chat cleared', undefined, 'info');
  };

  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        theme,
        toggleTheme,
        activeView,
        setActiveView,
        activeDocumentId,
        setActiveDocumentId,
        openDocument,
        navHistory,
        canGoBack,
        goBack,
        navigateTo,
        workspaces,
        activeWorkspaceId,
        setActiveWorkspaceId,
        documents,
        createDocument,
        updateDocument,
        deleteDocument,
        duplicateDocument,
        restoreDocument,
        toggleFavoriteDocument,
        tasks,
        createTask,
        updateTask,
        deleteTask,
        toggleTaskStatus,
        habits,
        toggleHabitDate,
        createHabit,
        deleteHabit,
        goals,
        toggleGoalMilestone,
        createGoal,
        mindMaps,
        saveMindMap,
        createMindMap,
        deleteMindMap,
        images,
        addImage,
        deleteImage,
        toggleFavoriteImage,
        drawings,
        saveDrawing,
        pdfs,
        addPdf,
        updatePdf,
        deletePdf,
        addPdfAnnotation,
        deletePdfAnnotation,
        addPdfBookmark,
        deletePdfBookmark,
        addPdfChatMessage,
        clearPdfChatHistory,
        databases,
        createDatabaseRow,
        updateDatabaseRow,
        deleteDatabaseRow,
        flashcards,
        addFlashcards,
        deleteFlashcard,
        quizzes,
        addQuiz,
        conversations,
        activeConversationId,
        setActiveConversationId,
        createConversation,
        updateConversation,
        deleteConversation,
        addMessageToConversation,
        clearConversation,
        isSidebarOpen,
        setIsSidebarOpen,
        toggleSidebar,
        isCommandPaletteOpen,
        setIsCommandPaletteOpen,
        isAuthModalOpen,
        setIsAuthModalOpen,
        isSettingsModalOpen,
        setIsSettingsModalOpen,
        isAiPanelOpen,
        setIsAiPanelOpen,
        toasts,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
