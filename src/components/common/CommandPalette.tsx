import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Search,
  FileText,
  CheckSquare,
  Sparkles,
  Palette,
  FileSearch,
  Database,
  LayoutTemplate,
  Plus,
  ArrowRight,
  GraduationCap,
  Calendar,
  Settings
} from 'lucide-react';

export const CommandPalette: React.FC = () => {
  const {
    isCommandPaletteOpen,
    setIsCommandPaletteOpen,
    documents,
    openDocument,
    setActiveView,
    createDocument,
    createTask,
    setIsAuthModalOpen,
    setIsSettingsModalOpen,
  } = useApp();

  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isCommandPaletteOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isCommandPaletteOpen]);

  if (!isCommandPaletteOpen) return null;

  const staticActions = [
    {
      id: 'act_new_doc',
      title: 'New Page',
      category: 'Actions',
      icon: <Plus className="w-4 h-4 text-[#777777]" />,
      action: () => {
        createDocument('Untitled Page');
        setIsCommandPaletteOpen(false);
      },
    },
    {
      id: 'act_new_task',
      title: 'New Task',
      category: 'Actions',
      icon: <CheckSquare className="w-4 h-4 text-[#777777]" />,
      action: () => {
        const title = prompt('Task title:') || 'New Task';
        createTask(title, 'medium');
        setIsCommandPaletteOpen(false);
      },
    },
    {
      id: 'nav_home',
      title: 'Go to Home',
      category: 'Navigation',
      icon: <FileText className="w-4 h-4 text-[#777777]" />,
      action: () => {
        setActiveView('dashboard');
        setIsCommandPaletteOpen(false);
      },
    },
    {
      id: 'nav_all_notes',
      title: 'View All Notes',
      category: 'Navigation',
      icon: <FileText className="w-4 h-4 text-[#777777]" />,
      action: () => {
        setActiveView('all-notes');
        setIsCommandPaletteOpen(false);
      },
    },
    {
      id: 'nav_ai',
      title: 'Ask NUVIO AI',
      category: 'AI & Tools',
      icon: <Sparkles className="w-4 h-4 text-indigo-600" />,
      action: () => {
        setActiveView('ai-chat');
        setIsCommandPaletteOpen(false);
      },
    },
    {
      id: 'nav_creative',
      title: 'Open Creative Studio',
      category: 'AI & Tools',
      icon: <Palette className="w-4 h-4 text-[#777777]" />,
      action: () => {
        setActiveView('creative-studio');
        setIsCommandPaletteOpen(false);
      },
    },
    {
      id: 'nav_pdf',
      title: 'Open PDF Intelligence',
      category: 'AI & Tools',
      icon: <FileSearch className="w-4 h-4 text-[#777777]" />,
      action: () => {
        setActiveView('pdf-intelligence');
        setIsCommandPaletteOpen(false);
      },
    },
    {
      id: 'nav_tasks',
      title: 'Open Tasks & Planner',
      category: 'Productivity',
      icon: <CheckSquare className="w-4 h-4 text-[#777777]" />,
      action: () => {
        setActiveView('tasks');
        setIsCommandPaletteOpen(false);
      },
    },
    {
      id: 'nav_cal',
      title: 'Open Calendar',
      category: 'Productivity',
      icon: <Calendar className="w-4 h-4 text-[#777777]" />,
      action: () => {
        setActiveView('calendar');
        setIsCommandPaletteOpen(false);
      },
    },
    {
      id: 'nav_db',
      title: 'Open Databases',
      category: 'Navigation',
      icon: <Database className="w-4 h-4 text-[#777777]" />,
      action: () => {
        setActiveView('databases');
        setIsCommandPaletteOpen(false);
      },
    },
    {
      id: 'act_settings',
      title: 'Settings & Integrations',
      category: 'Preferences',
      icon: <Settings className="w-4 h-4 text-[#777777]" />,
      action: () => {
        setIsSettingsModalOpen(true);
        setIsCommandPaletteOpen(false);
      },
    },
  ];

  const docResults = documents
    .filter(
      (d) =>
        !d.isArchived &&
        (d.title.toLowerCase().includes(query.toLowerCase()) ||
          (d.content && d.content.toLowerCase().includes(query.toLowerCase())) ||
          (Array.isArray(d.blocks) && d.blocks.some((b) => b.content.toLowerCase().includes(query.toLowerCase()))))
    )
    .slice(0, 5)
    .map((doc) => ({
      id: 'doc_' + doc.id,
      title: doc.title,
      category: 'Pages',
      icon: <FileText className="w-4 h-4 text-[#777777]" />,
      action: () => {
        openDocument(doc.id);
        setIsCommandPaletteOpen(false);
      },
    }));

  const filteredActions = staticActions.filter((item) =>
    item.title.toLowerCase().includes(query.toLowerCase())
  );

  const combinedItems = [...docResults, ...filteredActions];

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % (combinedItems.length || 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + combinedItems.length) % (combinedItems.length || 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (combinedItems[selectedIndex]) {
        combinedItems[selectedIndex].action();
      }
    } else if (e.key === 'Escape') {
      setIsCommandPaletteOpen(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4 bg-black/20 animate-in fade-in duration-150">
      <div
        className="w-full max-w-lg bg-white border border-[#EAEAEA] rounded-xl shadow-xl overflow-hidden flex flex-col text-[#202020] divide-y divide-[#EAEAEA]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center px-3.5 py-2.5 gap-2.5 bg-white">
          <Search className="w-4 h-4 text-[#777777] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Type a command or search pages..."
            className="w-full bg-transparent border-none text-xs text-[#202020] placeholder-[#999999] focus:outline-none"
          />
          <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-[#FAFAFA] text-[#888888] rounded border border-[#EAEAEA]">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-1.5 space-y-0.5">
          {combinedItems.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#888888]">
              No results found.
            </div>
          ) : (
            combinedItems.map((item, index) => {
              const isSelected = index === selectedIndex;
              return (
                <button
                  key={item.id}
                  onClick={item.action}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded text-left text-xs transition-colors ${
                    isSelected ? 'bg-[#F5F5F5] text-[#202020]' : 'text-[#444444] hover:bg-[#F5F5F5]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <span className="shrink-0">{item.icon}</span>
                    <span className="font-medium truncate">{item.title}</span>
                  </div>
                  <span className="text-[10px] text-[#888888] font-mono shrink-0">
                    {item.category}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
