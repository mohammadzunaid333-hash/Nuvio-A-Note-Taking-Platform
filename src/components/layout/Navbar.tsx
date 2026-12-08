import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Search,
  Sparkles,
  ChevronRight,
  ArrowLeft,
  Maximize2,
  Minimize2,
  Menu,
  Star,
  Share2,
  MoreHorizontal
} from 'lucide-react';
import { UserAvatar } from '../common/UserAvatar';
import { NuvioLogo } from '../common/NuvioLogo';

interface NavbarProps {
  isFocusMode?: boolean;
  onToggleFocusMode?: () => void;
  onToggleSidebar?: () => void;
  isSidebarOpen?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  isFocusMode,
  onToggleFocusMode,
  onToggleSidebar,
  isSidebarOpen,
}) => {
  const {
    activeView,
    activeDocumentId,
    documents,
    workspaces,
    activeWorkspaceId,
    toggleFavoriteDocument,
    setIsCommandPaletteOpen,
    setIsAuthModalOpen,
    setIsSettingsModalOpen,
    isAiPanelOpen,
    setIsAiPanelOpen,
    user,
    showToast,
    isSidebarOpen: appSidebarOpen,
    toggleSidebar,
    goBack,
    canGoBack,
    navigateTo,
    openDocument,
  } = useApp();

  const currentWorkspace = workspaces.find((w) => w.id === activeWorkspaceId) || workspaces[0];
  const currentDoc = documents.find((d) => d.id === activeDocumentId);

  // Helper to trace document parent lineage for nested breadcrumbs
  const getDocumentAncestors = (docId: string | null) => {
    if (!docId) return [];
    const ancestors: { id: string; title: string }[] = [];
    let curr = documents.find((d) => d.id === docId);
    const visited = new Set<string>();
    while (curr && !visited.has(curr.id)) {
      visited.add(curr.id);
      if (curr.parentId) {
        const parent = documents.find((d) => d.id === curr!.parentId);
        if (parent) {
          ancestors.unshift({ id: parent.id, title: parent.title || 'Untitled' });
          curr = parent;
        } else {
          break;
        }
      } else {
        break;
      }
    }
    return ancestors;
  };

  const viewTitles: Record<string, string> = {
    dashboard: 'Home',
    document: currentDoc ? currentDoc.title : 'Page',
    'all-notes': 'All Notes',
    'ai-chat': 'NUVIO AI',
    'creative-studio': 'Creative Studio',
    'mind-maps': 'Mind Maps',
    drawing: 'Drawing Studio',
    'image-studio': 'Image Studio',
    'pdf-intelligence': 'PDF Intelligence',
    tasks: 'Tasks',
    'tasks-planner': 'Tasks & Planner',
    calendar: 'Calendar',
    databases: 'Databases',
    templates: 'Templates Gallery',
    'flashcards-quizzes': 'Flashcards & Quizzes',
    favorites: 'Favorites',
  };

  const handleShare = () => {
    navigator.clipboard?.writeText?.(window.location.href);
    showToast('Page link copied to clipboard', undefined, 'success');
  };

  return (
    <header className="h-11 border-b border-[#EAEAEA] bg-white px-3 flex items-center justify-between shrink-0 sticky top-0 z-30 select-none text-[#202020]">
      {/* Left Breadcrumb, Back button & Sidebar toggle */}
      <div className="flex items-center gap-1.5 sm:gap-2 overflow-hidden min-w-0">
        <button
          onClick={onToggleSidebar || toggleSidebar}
          className={`p-1.5 rounded transition-colors ${
            (isSidebarOpen ?? appSidebarOpen)
              ? 'text-[#202020] hover:bg-[#F0F0F0]'
              : 'text-[#777777] hover:text-[#202020] hover:bg-[#F5F5F5]'
          }`}
          title={(isSidebarOpen ?? appSidebarOpen) ? 'Collapse Sidebar (☰)' : 'Expand Sidebar (☰)'}
          aria-label="Toggle Sidebar Navigation"
        >
          <Menu className="w-4 h-4" />
        </button>

        {/* Consistent Back Button for Every Internal Page */}
        {canGoBack && activeView !== 'dashboard' && (
          <button
            onClick={goBack}
            className="flex items-center gap-1 sm:gap-1.5 px-2 py-1 text-xs font-medium text-[#555555] hover:text-[#202020] hover:bg-[#F0F0F0] active:bg-[#EAEAEA] rounded-md transition-colors shrink-0 group border border-[#EAEAEA] bg-white shadow-2xs cursor-pointer"
            title="Back (Alt+Left Arrow)"
            aria-label="Back"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#666666] group-hover:text-[#202020] transition-colors" />
            <span className="font-medium text-xs">Back</span>
          </button>
        )}

        {/* Responsive Breadcrumbs with Nested Pages Support */}
        <nav className="flex items-center gap-1 sm:gap-1.5 text-xs text-[#777777] min-w-0 overflow-hidden">
          <button
            onClick={() => navigateTo('dashboard')}
            className="flex items-center gap-1.5 text-[#555555] hover:text-[#202020] transition-colors shrink-0 cursor-pointer"
            title="Go to Home"
          >
            <NuvioLogo size="xs" alt="NUVIO Logo" />
            <span className="font-medium hidden sm:inline select-none">
              NUVIO Workspace
            </span>
          </button>

          {activeView === 'dashboard' && (
            <>
              <ChevronRight className="w-3.5 h-3.5 shrink-0 text-[#CCCCCC]" />
              <span className="truncate font-semibold text-[#202020]">Home</span>
            </>
          )}

          {activeView === 'document' && (
            <>
              <ChevronRight className="w-3.5 h-3.5 shrink-0 text-[#CCCCCC]" />
              <button
                onClick={() => navigateTo('all-notes')}
                className="hover:text-[#202020] transition-colors truncate hidden sm:inline cursor-pointer"
                title="All Notes"
              >
                Notes
              </button>
              {getDocumentAncestors(activeDocumentId).map((ancestor) => (
                <React.Fragment key={ancestor.id}>
                  <ChevronRight className="w-3.5 h-3.5 shrink-0 text-[#CCCCCC]" />
                  <button
                    onClick={() => openDocument(ancestor.id)}
                    className="hover:text-[#202020] transition-colors truncate max-w-[80px] md:max-w-[130px] cursor-pointer"
                    title={ancestor.title}
                  >
                    {ancestor.title}
                  </button>
                </React.Fragment>
              ))}
              <ChevronRight className="w-3.5 h-3.5 shrink-0 text-[#CCCCCC]" />
              <span className="truncate font-semibold text-[#202020] max-w-[120px] sm:max-w-[180px] md:max-w-[240px]">
                {currentDoc?.title || 'Untitled Note'}
              </span>
            </>
          )}

          {activeView === 'all-notes' && (
            <>
              <ChevronRight className="w-3.5 h-3.5 shrink-0 text-[#CCCCCC]" />
              <span className="truncate font-semibold text-[#202020]">All Notes</span>
            </>
          )}

          {activeView === 'favorites' && (
            <>
              <ChevronRight className="w-3.5 h-3.5 shrink-0 text-[#CCCCCC]" />
              <button
                onClick={() => navigateTo('all-notes')}
                className="hover:text-[#202020] transition-colors cursor-pointer"
              >
                Notes
              </button>
              <ChevronRight className="w-3.5 h-3.5 shrink-0 text-[#CCCCCC]" />
              <span className="truncate font-semibold text-[#202020]">Favorites</span>
            </>
          )}

          {(activeView === 'mind-maps' || activeView === 'drawing' || activeView === 'image-studio') && (
            <>
              <ChevronRight className="w-3.5 h-3.5 shrink-0 text-[#CCCCCC]" />
              <button
                onClick={() => navigateTo('creative-studio')}
                className="hover:text-[#202020] transition-colors hidden sm:inline cursor-pointer"
              >
                Creative Studio
              </button>
              <ChevronRight className="w-3.5 h-3.5 shrink-0 text-[#CCCCCC] hidden sm:inline" />
              <span className="truncate font-semibold text-[#202020]">
                {viewTitles[activeView]}
              </span>
            </>
          )}

          {activeView === 'calendar' && (
            <>
              <ChevronRight className="w-3.5 h-3.5 shrink-0 text-[#CCCCCC]" />
              <button
                onClick={() => navigateTo('tasks-planner')}
                className="hover:text-[#202020] transition-colors hidden sm:inline cursor-pointer"
              >
                Tasks & Planner
              </button>
              <ChevronRight className="w-3.5 h-3.5 shrink-0 text-[#CCCCCC] hidden sm:inline" />
              <span className="truncate font-semibold text-[#202020]">Calendar</span>
            </>
          )}

          {activeView !== 'dashboard' &&
            activeView !== 'document' &&
            activeView !== 'all-notes' &&
            activeView !== 'favorites' &&
            activeView !== 'mind-maps' &&
            activeView !== 'drawing' &&
            activeView !== 'image-studio' &&
            activeView !== 'calendar' && (
              <>
                <ChevronRight className="w-3.5 h-3.5 shrink-0 text-[#CCCCCC]" />
                <span className="truncate font-semibold text-[#202020]">
                  {viewTitles[activeView] || 'Workspace'}
                </span>
              </>
            )}
        </nav>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-1 shrink-0 text-xs">
        {/* Search button */}
        <button
          onClick={() => setIsCommandPaletteOpen(true)}
          className="flex items-center gap-1.5 px-2 py-1 rounded text-[#555555] hover:bg-[#F5F5F5] hover:text-[#202020] transition-colors"
          title="Search (⌘K)"
        >
          <Search className="w-3.5 h-3.5 text-[#777777]" />
          <span className="hidden sm:inline text-xs">Search</span>
          <kbd className="hidden sm:inline text-[10px] text-[#999999] font-mono">⌘K</kbd>
        </button>

        {/* NUVIO AI toggle button */}
        <button
          onClick={() => setIsAiPanelOpen((prev) => !prev)}
          className={`flex items-center gap-1 px-2.5 py-1 rounded transition-colors ${
            isAiPanelOpen
              ? 'bg-indigo-50 text-indigo-700 font-medium'
              : 'text-[#555555] hover:bg-[#F5F5F5] hover:text-[#202020]'
          }`}
          title="Toggle NUVIO AI Assistant"
        >
          <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
          <span className="text-xs">Ask AI</span>
        </button>

        {/* Favorite Document button (when in document editor) */}
        {activeView === 'document' && currentDoc && (
          <button
            onClick={() => toggleFavoriteDocument(currentDoc.id)}
            className="p-1 rounded text-[#777777] hover:text-[#202020] hover:bg-[#F5F5F5] transition-colors"
            title={currentDoc.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Star
              className={`w-3.5 h-3.5 ${
                currentDoc.isFavorite ? 'text-amber-500 fill-amber-500' : ''
              }`}
            />
          </button>
        )}

        {/* Share Action */}
        <button
          onClick={handleShare}
          className="flex items-center gap-1 px-2 py-1 rounded text-[#555555] hover:bg-[#F5F5F5] hover:text-[#202020] transition-colors"
          title="Share Page"
        >
          <Share2 className="w-3.5 h-3.5 text-[#777777]" />
          <span className="hidden md:inline">Share</span>
        </button>

        {/* Focus Mode button */}
        {activeView === 'document' && onToggleFocusMode && (
          <button
            onClick={onToggleFocusMode}
            className="p-1 rounded text-[#777777] hover:text-[#202020] hover:bg-[#F5F5F5] transition-colors"
            title={isFocusMode ? 'Exit full width' : 'Full width mode'}
          >
            {isFocusMode ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        )}

        {/* User Avatar */}
        <button
          onClick={() => setIsAuthModalOpen(true)}
          className="p-0.5 rounded-full hover:ring-1 hover:ring-[#EAEAEA] ml-1 transition-all"
          title={user?.name || 'Account'}
        >
          <UserAvatar user={user} size="xs" />
        </button>
      </div>
    </header>
  );
};
