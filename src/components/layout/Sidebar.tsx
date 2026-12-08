import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Home,
  Search,
  FileText,
  Star,
  Plus,
  Sparkles,
  Palette,
  FileSearch,
  CheckSquare,
  Calendar,
  ChevronDown,
  ChevronRight,
  Database,
  GraduationCap,
  LayoutTemplate,
  Settings,
  MoreHorizontal,
  Trash2,
  Copy,
  ChevronLeft,
  LogOut
} from 'lucide-react';
import { NuvioDocument } from '../../types';
import { AuthService } from '../../services/auth';
import { UserAvatar } from '../common/UserAvatar';
import { NuvioLogo } from '../common/NuvioLogo';

interface SidebarProps {
  isOpen?: boolean;
  onCloseMobile?: () => void;
  onToggleCollapse?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onCloseMobile,
  onToggleCollapse,
}) => {
  const {
    activeView,
    setActiveView,
    activeDocumentId,
    openDocument,
    documents,
    createDocument,
    deleteDocument,
    duplicateDocument,
    toggleFavoriteDocument,
    workspaces,
    activeWorkspaceId,
    setActiveWorkspaceId,
    user,
    setIsSettingsModalOpen,
    setIsCommandPaletteOpen,
    setIsAuthModalOpen,
    setIsAiPanelOpen,
    createDatabaseRow,
    setUser,
    showToast,
    isSidebarOpen: appSidebarOpen,
    toggleSidebar,
  } = useApp();

  const isExpanded = isOpen !== undefined ? isOpen : appSidebarOpen;

  const [isWorkspaceOpen, setIsWorkspaceOpen] = useState(true);
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(true);
  const [isMoreToolsOpen, setIsMoreToolsOpen] = useState(false);
  const [expandedDocIds, setExpandedDocIds] = useState<Record<string, boolean>>({});
  const [menuDocId, setMenuDocId] = useState<string | null>(null);

  const currentWorkspace = workspaces.find((w) => w.id === activeWorkspaceId) || workspaces[0];
  const favoriteDocs = documents.filter((d) => d.isFavorite && !d.isArchived);
  const rootDocs = documents.filter((d) => !d.isArchived && !d.parentId);

  const toggleExpandDoc = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedDocIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCreateSubpage = (parentId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const doc = createDocument('Untitled Subpage', parentId);
    setExpandedDocIds((prev) => ({ ...prev, [parentId]: true }));
    openDocument(doc.id);
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isExpanded && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/20 md:hidden"
        />
      )}

      <aside
        className={`fixed md:relative top-0 left-0 z-40 h-full bg-[#FAFAFA] flex flex-col transition-all duration-200 ease-in-out shrink-0 select-none text-[#202020] ${
          isExpanded
            ? 'w-64 md:w-60 translate-x-0 border-r border-[#EAEAEA] opacity-100 shadow-lg md:shadow-none'
            : 'w-0 -translate-x-full md:translate-x-0 md:w-0 border-r-0 opacity-0 overflow-hidden pointer-events-none'
        }`}
      >
        {/* Workspace Static Label with Official NUVIO Logo */}
        <div className="p-3 border-b border-[#EAEAEA]/80 shrink-0">
          <div className="flex items-center gap-2.5 px-2 py-1.5 select-none">
            <NuvioLogo size="sm" alt="NUVIO Logo" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#202020] truncate">
                NUVIO Workspace
              </p>
            </div>
          </div>
        </div>

        {/* Scrollable Navigation */}
        <div className="flex-1 overflow-y-auto px-2 py-2 space-y-4 text-xs font-normal">
          {/* MAIN SECTION */}
          <div className="space-y-0.5">
            <button
              onClick={() => {
                setActiveView('dashboard');
                onCloseMobile?.();
              }}
              className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-left transition-colors ${
                activeView === 'dashboard'
                  ? 'bg-[#EAEAEA] text-[#202020] font-medium'
                  : 'text-[#555555] hover:bg-[#F5F5F5] hover:text-[#202020]'
              }`}
            >
              <Home className="w-4 h-4 text-[#777777]" />
              <span>Home</span>
            </button>

            <button
              onClick={() => setIsCommandPaletteOpen(true)}
              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-left text-[#555555] hover:bg-[#F5F5F5] hover:text-[#202020] transition-colors"
            >
              <div className="flex items-center gap-2">
                <Search className="w-4 h-4 text-[#777777]" />
                <span>Search</span>
              </div>
              <span className="text-[10px] text-[#999999] font-mono">⌘K</span>
            </button>

            <button
              onClick={() => {
                setActiveView('all-notes');
                onCloseMobile?.();
              }}
              className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-left transition-colors ${
                activeView === 'all-notes'
                  ? 'bg-[#EAEAEA] text-[#202020] font-medium'
                  : 'text-[#555555] hover:bg-[#F5F5F5] hover:text-[#202020]'
              }`}
            >
              <FileText className="w-4 h-4 text-[#777777]" />
              <span>All Notes</span>
            </button>

            <button
              onClick={() => {
                setActiveView('favorites');
                onCloseMobile?.();
              }}
              className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-left transition-colors ${
                activeView === 'favorites'
                  ? 'bg-[#EAEAEA] text-[#202020] font-medium'
                  : 'text-[#555555] hover:bg-[#F5F5F5] hover:text-[#202020]'
              }`}
            >
              <Star className="w-4 h-4 text-[#777777]" />
              <span>Favorites</span>
            </button>
          </div>

          {/* CREATE SHORTCUTS */}
          <div className="pt-1">
            <div className="px-2 py-1 text-[11px] font-semibold text-[#888888] uppercase tracking-wider">
              Create
            </div>
            <div className="space-y-0.5 mt-0.5">
              <button
                onClick={() => {
                  createDocument('Untitled Note');
                  onCloseMobile?.();
                }}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-left text-[#555555] hover:bg-[#F5F5F5] hover:text-[#202020] transition-colors"
              >
                <Plus className="w-4 h-4 text-[#777777]" />
                <span>New Page</span>
              </button>

              <button
                onClick={() => {
                  createDatabaseRow({ name: 'Untitled Record' });
                  setActiveView('databases');
                  onCloseMobile?.();
                }}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-left text-[#555555] hover:bg-[#F5F5F5] hover:text-[#202020] transition-colors"
              >
                <Plus className="w-4 h-4 text-[#777777]" />
                <span>New Database</span>
              </button>
            </div>
          </div>

          {/* AI & TOOLS */}
          <div>
            <div className="px-2 py-1 text-[11px] font-semibold text-[#888888] uppercase tracking-wider">
              AI & Tools
            </div>
            <div className="space-y-0.5 mt-0.5">
              <button
                onClick={() => {
                  setIsAiPanelOpen((prev) => !prev);
                  setActiveView('ai-chat');
                  onCloseMobile?.();
                }}
                className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-left transition-colors ${
                  activeView === 'ai-chat'
                    ? 'bg-[#EAEAEA] text-[#202020] font-medium'
                    : 'text-[#555555] hover:bg-[#F5F5F5] hover:text-[#202020]'
                }`}
              >
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <span>NUVIO AI</span>
              </button>

              <button
                onClick={() => {
                  setActiveView('creative-studio');
                  onCloseMobile?.();
                }}
                className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-left transition-colors ${
                  activeView === 'creative-studio' || activeView === 'image-studio' || activeView === 'drawing' || activeView === 'mind-maps'
                    ? 'bg-[#EAEAEA] text-[#202020] font-medium'
                    : 'text-[#555555] hover:bg-[#F5F5F5] hover:text-[#202020]'
                }`}
              >
                <Palette className="w-4 h-4 text-[#777777]" />
                <span>Creative Studio</span>
              </button>

              <button
                onClick={() => {
                  setActiveView('pdf-intelligence');
                  onCloseMobile?.();
                }}
                className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-left transition-colors ${
                  activeView === 'pdf-intelligence'
                    ? 'bg-[#EAEAEA] text-[#202020] font-medium'
                    : 'text-[#555555] hover:bg-[#F5F5F5] hover:text-[#202020]'
                }`}
              >
                <FileSearch className="w-4 h-4 text-[#777777]" />
                <span>PDF Intelligence</span>
              </button>
            </div>
          </div>

          {/* PRODUCTIVITY */}
          <div>
            <div className="px-2 py-1 text-[11px] font-semibold text-[#888888] uppercase tracking-wider">
              Productivity
            </div>
            <div className="space-y-0.5 mt-0.5">
              <button
                onClick={() => {
                  setActiveView('tasks');
                  onCloseMobile?.();
                }}
                className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-left transition-colors ${
                  activeView === 'tasks' || activeView === 'tasks-planner'
                    ? 'bg-[#EAEAEA] text-[#202020] font-medium'
                    : 'text-[#555555] hover:bg-[#F5F5F5] hover:text-[#202020]'
                }`}
              >
                <CheckSquare className="w-4 h-4 text-[#777777]" />
                <span>Tasks</span>
              </button>

              <button
                onClick={() => {
                  setActiveView('calendar');
                  onCloseMobile?.();
                }}
                className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-left transition-colors ${
                  activeView === 'calendar'
                    ? 'bg-[#EAEAEA] text-[#202020] font-medium'
                    : 'text-[#555555] hover:bg-[#F5F5F5] hover:text-[#202020]'
                }`}
              >
                <Calendar className="w-4 h-4 text-[#777777]" />
                <span>Calendar</span>
              </button>
            </div>
          </div>

          {/* WORKSPACE & NESTED PAGES */}
          <div>
            <div className="flex items-center justify-between px-2 py-1 text-[11px] font-semibold text-[#888888] uppercase tracking-wider">
              <button
                onClick={() => setIsWorkspaceOpen(!isWorkspaceOpen)}
                className="flex items-center gap-1 hover:text-[#202020]"
              >
                {isWorkspaceOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                <span>Workspace</span>
              </button>
              <button
                onClick={() => createDocument('Untitled Page')}
                className="p-0.5 text-[#777777] hover:text-[#202020] hover:bg-[#EAEAEA] rounded"
                title="New Page"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {isWorkspaceOpen && (
              <div className="space-y-0.5 mt-0.5">
                {rootDocs.map((doc) => {
                  const isActive = activeView === 'document' && activeDocumentId === doc.id;
                  const isExpanded = Boolean(expandedDocIds[doc.id]);
                  const children = documents.filter((d) => d.parentId === doc.id && !d.isArchived);

                  return (
                    <div key={doc.id} className="space-y-0.5">
                      <div className="group relative flex items-center rounded-md hover:bg-[#F5F5F5]">
                        <button
                          onClick={(e) => toggleExpandDoc(doc.id, e)}
                          className="p-1 text-[#888888] hover:text-[#202020]"
                        >
                          {children.length > 0 ? (
                            isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />
                          ) : (
                            <span className="w-3 inline-block" />
                          )}
                        </button>

                        <button
                          onClick={() => {
                            openDocument(doc.id);
                            onCloseMobile?.();
                          }}
                          className={`flex-1 flex items-center gap-2 py-1.5 pr-6 truncate text-left ${
                            isActive ? 'font-medium text-[#202020]' : 'text-[#444444]'
                          }`}
                        >
                          <FileText className="w-3.5 h-3.5 text-[#777777] shrink-0" />
                          <span className="truncate">{doc.title}</span>
                        </button>

                        {/* Hover Quick Actions */}
                        <div className="absolute right-1 opacity-0 group-hover:opacity-100 flex items-center gap-0.5">
                          <button
                            onClick={(e) => handleCreateSubpage(doc.id, e)}
                            className="p-0.5 text-[#888888] hover:text-[#202020] rounded hover:bg-[#EAEAEA]"
                            title="Add subpage"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setMenuDocId(menuDocId === doc.id ? null : doc.id);
                            }}
                            className="p-0.5 text-[#888888] hover:text-[#202020] rounded hover:bg-[#EAEAEA]"
                            title="More options"
                          >
                            <MoreHorizontal className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      {/* Dropdown menu for doc */}
                      {menuDocId === doc.id && (
                        <div className="p-1 ml-4 bg-white border border-[#EAEAEA] rounded-md shadow-md text-[11px] space-y-0.5 z-30">
                          <button
                            onClick={() => {
                              toggleFavoriteDocument(doc.id);
                              setMenuDocId(null);
                            }}
                            className="w-full text-left px-2 py-1 rounded hover:bg-[#F5F5F5]"
                          >
                            {doc.isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
                          </button>
                          <button
                            onClick={() => {
                              duplicateDocument(doc.id);
                              setMenuDocId(null);
                            }}
                            className="w-full text-left px-2 py-1 rounded hover:bg-[#F5F5F5]"
                          >
                            Duplicate Note
                          </button>
                          <button
                            onClick={() => {
                              deleteDocument(doc.id);
                              setMenuDocId(null);
                            }}
                            className="w-full text-left px-2 py-1 rounded hover:bg-rose-50 text-rose-600"
                          >
                            Delete
                          </button>
                        </div>
                      )}

                      {/* Nested Children */}
                      {isExpanded && children.length > 0 && (
                        <div className="pl-4 space-y-0.5 border-l border-[#EAEAEA] ml-2">
                          {children.map((child) => (
                            <button
                              key={child.id}
                              onClick={() => {
                                openDocument(child.id);
                                onCloseMobile?.();
                              }}
                              className={`w-full flex items-center gap-2 px-2 py-1 rounded text-left truncate ${
                                activeView === 'document' && activeDocumentId === child.id
                                  ? 'bg-[#EAEAEA] font-medium text-[#202020]'
                                  : 'text-[#555555] hover:bg-[#F5F5F5]'
                              }`}
                            >
                              <FileText className="w-3.5 h-3.5 text-[#777777] shrink-0" />
                              <span className="truncate">{child.title}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* MORE TOOLS (Expandable) */}
          <div>
            <button
              onClick={() => setIsMoreToolsOpen(!isMoreToolsOpen)}
              className="w-full flex items-center justify-between px-2 py-1 text-[11px] font-semibold text-[#888888] uppercase tracking-wider hover:text-[#202020]"
            >
              <span>More Tools</span>
              {isMoreToolsOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
            </button>

            {isMoreToolsOpen && (
              <div className="space-y-0.5 mt-0.5">
                <button
                  onClick={() => {
                    setActiveView('databases');
                    onCloseMobile?.();
                  }}
                  className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-left transition-colors ${
                    activeView === 'databases'
                      ? 'bg-[#EAEAEA] text-[#202020] font-medium'
                      : 'text-[#555555] hover:bg-[#F5F5F5] hover:text-[#202020]'
                  }`}
                >
                  <Database className="w-4 h-4 text-[#777777]" />
                  <span>Databases</span>
                </button>

                <button
                  onClick={() => {
                    setActiveView('flashcards-quizzes');
                    onCloseMobile?.();
                  }}
                  className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-left transition-colors ${
                    activeView === 'flashcards-quizzes'
                      ? 'bg-[#EAEAEA] text-[#202020] font-medium'
                      : 'text-[#555555] hover:bg-[#F5F5F5] hover:text-[#202020]'
                  }`}
                >
                  <GraduationCap className="w-4 h-4 text-[#777777]" />
                  <span>Flashcards & Quizzes</span>
                </button>

                <button
                  onClick={() => {
                    setActiveView('templates');
                    onCloseMobile?.();
                  }}
                  className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-left transition-colors ${
                    activeView === 'templates'
                      ? 'bg-[#EAEAEA] text-[#202020] font-medium'
                      : 'text-[#555555] hover:bg-[#F5F5F5] hover:text-[#202020]'
                  }`}
                >
                  <LayoutTemplate className="w-4 h-4 text-[#777777]" />
                  <span>Templates Gallery</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* BOTTOM SECTION: Settings & Profile */}
        <div className="p-2 border-t border-[#EAEAEA] bg-[#FAFAFA] space-y-1">
          <button
            onClick={() => setIsSettingsModalOpen(true)}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs text-[#555555] hover:bg-[#F5F5F5] hover:text-[#202020] transition-colors"
          >
            <Settings className="w-4 h-4 text-[#777777]" />
            <span>Settings</span>
          </button>

          <div className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-md text-xs hover:bg-[#F5F5F5] transition-colors group">
            <button
              onClick={() => setIsSettingsModalOpen(true)}
              className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
              title="Account Settings"
            >
              <UserAvatar user={user} size="xs" />
              <div className="truncate flex-1">
                <p className="font-medium text-[#202020] truncate text-xs leading-tight">
                  {user?.name || 'Alex Vance'}
                </p>
                <p className="text-[10px] text-[#888888] truncate leading-tight">
                  {user?.role || 'Personal Pro'}
                </p>
              </div>
            </button>
            <button
              onClick={() => {
                AuthService.logout();
                setUser(null);
                showToast('Signed out', 'You have been redirected to the login page.', 'info');
              }}
              className="p-1 rounded text-[#888888] hover:text-rose-600 hover:bg-[#EAEAEA] opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shrink-0"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
