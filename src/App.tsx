import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { ToastContainer } from './components/common/Toast';
import { CommandPalette } from './components/common/CommandPalette';
import { AuthModal } from './components/auth/AuthModal';
import { SettingsModal } from './components/settings/SettingsModal';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { Dashboard } from './components/dashboard/Dashboard';
import { DocumentEditor } from './components/editor/DocumentEditor';
import { AllNotes } from './components/notes/AllNotes';
import { CreativeStudio } from './components/creative/CreativeStudio';
import { CalendarView } from './components/calendar/CalendarView';
import { NuvioAIChat } from './components/ai/NuvioAIChat';
import { MindMapBrain } from './components/creative/MindMapBrain';
import { DrawingStudio } from './components/creative/DrawingStudio';
import { ImageStudio } from './components/creative/ImageStudio';
import { PDFIntelligence } from './components/intelligence/PDFIntelligence';
import { TasksPlanner } from './components/tasks/TasksPlanner';
import { DatabasesView } from './components/databases/DatabasesView';
import { TemplatesGallery } from './components/templates/TemplatesGallery';
import { FlashcardsQuizzes } from './components/ai/FlashcardsQuizzes';
import { LoginPage } from './components/auth/LoginPage';

const MainLayout: React.FC = () => {
  const { user, activeView, isAiPanelOpen, isSidebarOpen, setIsSidebarOpen, toggleSidebar } = useApp();
  const [isFocusMode, setIsFocusMode] = useState(false);

  // Keyboard shortcut: Cmd+B / Ctrl+B to toggle sidebar
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        toggleSidebar();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleSidebar]);

  // Authentication Guard:
  // If no authenticated user session exists, show the LoginPage.
  // Private workspace components and documents are completely protected from unauthenticated access.
  if (!user) {
    return (
      <div className="min-h-screen w-screen bg-white text-[#202020]">
        <ToastContainer />
        <LoginPage />
      </div>
    );
  }

  return (
    <div className="flex h-full w-full overflow-hidden bg-white text-[#202020] transition-colors">
      {/* Toast notifications */}
      <ToastContainer />

      {/* Global Command Palette Spotlight (Cmd+K) */}
      <CommandPalette />

      {/* Auth & Profile Modal */}
      <AuthModal />

      {/* Settings Modal */}
      <SettingsModal />

      {/* Sidebar (hidden in Focus Mode) */}
      {!isFocusMode && (
        <Sidebar
          isOpen={isSidebarOpen}
          onCloseMobile={() => setIsSidebarOpen(false)}
          onToggleCollapse={toggleSidebar}
        />
      )}

      {/* Main View Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Top Navbar */}
        {!isFocusMode && (
          <Navbar
            isFocusMode={isFocusMode}
            onToggleFocusMode={() => setIsFocusMode(!isFocusMode)}
            onToggleSidebar={toggleSidebar}
            isSidebarOpen={isSidebarOpen}
          />
        )}

        {/* Dynamic Studio / Workspace View with Collapsible AI Side Panel */}
        <div className="flex-1 flex min-h-0 min-w-0 overflow-hidden relative">
          <main className="flex-1 flex flex-col min-h-0 min-w-0 overflow-hidden relative bg-white">
            {activeView === 'dashboard' && <Dashboard />}
            {activeView === 'document' && <DocumentEditor />}
            {activeView === 'all-notes' && <AllNotes />}
            {activeView === 'favorites' && <AllNotes favoritesOnly />}
            {activeView === 'ai-chat' && <NuvioAIChat />}
            {activeView === 'creative-studio' && <CreativeStudio />}
            {activeView === 'mind-maps' && <MindMapBrain />}
            {activeView === 'drawing' && <DrawingStudio />}
            {activeView === 'image-studio' && <ImageStudio />}
            {activeView === 'pdf-intelligence' && <PDFIntelligence />}
            {(activeView === 'tasks' || activeView === 'tasks-planner') && <TasksPlanner />}
            {activeView === 'calendar' && <CalendarView />}
            {activeView === 'databases' && <DatabasesView />}
            {activeView === 'templates' && <TemplatesGallery />}
            {activeView === 'flashcards-quizzes' && <FlashcardsQuizzes />}
          </main>

          {/* Collapsible NUVIO AI Assistant Side Panel */}
          {isAiPanelOpen && activeView !== 'ai-chat' && (
            <NuvioAIChat />
          )}
        </div>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
