import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Search,
  Plus,
  Star,
  FileText,
  CheckSquare,
  FileSearch,
  Clock,
  ArrowRight
} from 'lucide-react';
import { UserAvatar } from '../common/UserAvatar';
import { NuvioLogo } from '../common/NuvioLogo';

export const Dashboard: React.FC = () => {
  const {
    user,
    documents,
    openDocument,
    createDocument,
    tasks,
    toggleTaskStatus,
    createTask,
    pdfs,
    setActiveView,
    setIsCommandPaletteOpen,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [quickTaskText, setQuickTaskText] = useState('');
  const dashboardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (dashboardRef.current) {
      dashboardRef.current.scrollTop = 0;
    }
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  const recentDocs = [...documents]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 6);

  const favoriteDocs = documents.filter((d) => d.isFavorite && !d.isArchived);
  const pendingTasks = tasks.filter((t) => t.status !== 'done').slice(0, 5);

  const filteredDocs = searchQuery.trim()
    ? documents.filter((d) =>
        d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : recentDocs;

  const handleCreateQuickTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTaskText.trim()) return;
    createTask(quickTaskText.trim(), 'medium');
    setQuickTaskText('');
  };

  return (
    <div
      ref={dashboardRef}
      className="flex-1 flex flex-col min-h-0 w-full overflow-y-auto bg-white text-[#202020]"
    >
      <div className="max-w-4xl mx-auto w-full px-4 sm:px-8 md:px-12 py-4 sm:py-5 space-y-4">
        {/* Welcome & Logo Header */}
        <div className="space-y-3 pb-4 border-b border-[#EAEAEA]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <NuvioLogo size="sm" alt="NUVIO Workspace" />
              <span className="text-xs font-semibold uppercase tracking-wider text-[#777777]">
                NUVIO Workspace
              </span>
            </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => createDocument('Untitled Note')}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#202020] hover:bg-[#333333] text-white rounded-md text-xs font-medium transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Page</span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3.5">
          <UserAvatar user={user} size="lg" />
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#202020]">
              {greeting}, {user?.name || 'Member'}
            </h1>
            <p className="text-xs text-[#777777] mt-0.5">
              Welcome to your distraction-free personal knowledge operating system.
            </p>
          </div>
        </div>

        {/* Minimal Search Bar */}
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => {
              if (!searchQuery) setIsCommandPaletteOpen(true);
            }}
            placeholder="Search notes, databases, or type ⌘K..."
            className="w-full bg-[#FAFAFA] border border-[#EAEAEA] rounded-md pl-9 pr-4 py-2 text-xs text-[#202020] placeholder-[#999999] focus:outline-none focus:border-[#777777] transition-colors"
          />
          <Search className="w-3.5 h-3.5 text-[#999999] absolute left-3 top-2.5" />
        </div>
      </div>

      {/* Main Content Sections */}
      <div className="pt-2 pb-6 space-y-6">
        {/* Recent Notes */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#777777] flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              <span>Recent Notes</span>
            </h2>
            <button
              onClick={() => setActiveView('all-notes')}
              className="text-xs text-[#777777] hover:text-[#202020] flex items-center gap-1"
            >
              <span>View all ({documents.length})</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="divide-y divide-[#EAEAEA] border border-[#EAEAEA] rounded-md overflow-hidden bg-white">
            {filteredDocs.length > 0 ? (
              filteredDocs.map((doc) => (
                <div
                  key={doc.id}
                  onClick={() => openDocument(doc.id)}
                  className="flex items-center justify-between px-3.5 py-2.5 hover:bg-[#F5F5F5] transition-colors cursor-pointer text-xs group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileText className="w-3.5 h-3.5 text-[#777777] shrink-0" />
                    <span className="font-medium text-[#202020] group-hover:text-indigo-600 transition-colors truncate">
                      {doc.title}
                    </span>
                    {doc.tags && doc.tags.length > 0 && (
                      <span className="hidden sm:inline-block text-[10px] text-[#888888] font-mono">
                        #{doc.tags[0]}
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-[#888888] font-mono shrink-0">
                    {new Date(doc.updatedAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>
              ))
            ) : (
              <div className="p-4 text-center text-xs text-[#777777]">
                No matching notes found.
              </div>
            )}
          </div>
        </section>

        {/* Favorites */}
        {favoriteDocs.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#777777] flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span>Favorites</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {favoriteDocs.map((doc) => (
                <div
                  key={doc.id}
                  onClick={() => openDocument(doc.id)}
                  className="p-3 rounded-md border border-[#EAEAEA] hover:border-[#CCCCCC] hover:bg-[#F5F5F5] transition-all cursor-pointer flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2 truncate">
                    <FileText className="w-3.5 h-3.5 text-[#777777] shrink-0" />
                    <span className="font-medium text-[#202020] truncate">{doc.title}</span>
                  </div>
                  <Star className="w-3 h-3 text-amber-500 fill-amber-500 shrink-0" />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Today's Tasks */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#777777] flex items-center gap-1.5">
              <CheckSquare className="w-3.5 h-3.5 text-[#777777]" />
              <span>Today's Tasks</span>
            </h2>
            <button
              onClick={() => setActiveView('tasks')}
              className="text-xs text-[#777777] hover:text-[#202020] flex items-center gap-1"
            >
              <span>Manage tasks</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="border border-[#EAEAEA] rounded-md overflow-hidden bg-white divide-y divide-[#EAEAEA]">
            {pendingTasks.map((t) => (
              <div
                key={t.id}
                className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-[#F5F5F5] transition-colors text-xs"
              >
                <input
                  type="checkbox"
                  checked={t.status === 'done'}
                  onChange={() => toggleTaskStatus(t.id)}
                  className="rounded text-[#202020] focus:ring-0 cursor-pointer"
                />
                <span className="flex-1 text-[#202020] font-normal truncate">
                  {t.title}
                </span>
                {t.dueDate && (
                  <span className="text-[10px] text-[#888888] font-mono shrink-0">
                    {t.dueDate}
                  </span>
                )}
              </div>
            ))}

            {/* Quick Task Add Row */}
            <form onSubmit={handleCreateQuickTask} className="px-3 py-2 bg-[#FAFAFA]">
              <input
                type="text"
                value={quickTaskText}
                onChange={(e) => setQuickTaskText(e.target.value)}
                placeholder="+ Add a quick task and press Enter..."
                className="w-full bg-transparent border-none text-xs text-[#202020] placeholder-[#888888] focus:outline-none"
              />
            </form>
          </div>
        </section>

        {/* Recent Documents (PDFs) */}
        {pdfs.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#777777] flex items-center gap-1.5">
                <FileSearch className="w-3.5 h-3.5 text-[#777777]" />
                <span>Recent Documents & Reports</span>
              </h2>
              <button
                onClick={() => setActiveView('pdf-intelligence')}
                className="text-xs text-[#777777] hover:text-[#202020] flex items-center gap-1"
              >
                <span>View all ({pdfs.length})</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {pdfs.slice(0, 4).map((p) => (
                <div
                  key={p.id}
                  onClick={() => setActiveView('pdf-intelligence')}
                  className="p-3 rounded-md border border-[#EAEAEA] hover:border-[#CCCCCC] hover:bg-[#F5F5F5] transition-all cursor-pointer flex items-center justify-between text-xs"
                >
                  <div className="min-w-0 pr-2">
                    <p className="font-medium text-[#202020] truncate">{p.title}</p>
                    <p className="text-[10px] text-[#888888] font-mono mt-0.5">
                      {p.pages} Pages • {p.fileSize}
                    </p>
                  </div>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#FAFAFA] text-[#777777] border border-[#EAEAEA] font-mono shrink-0">
                    {p.category}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
      </div>
    </div>
  );
};
