import React, { useState, useEffect, useRef, useCallback, useLayoutEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  FileText,
  Star,
  Undo2,
  Redo2,
  MoreHorizontal,
  Copy,
  Trash2,
  Download
} from 'lucide-react';
import { NuvioDocument } from '../../types';
import { stripTitleEmojis } from '../../services/storage';

/**
 * Helper to extract continuous text from any document,
 * preserving all content whether stored in .content or .blocks
 */
const extractDocumentText = (doc: NuvioDocument): string => {
  if (typeof doc.content === 'string') {
    return doc.content;
  }
  if (Array.isArray(doc.blocks) && doc.blocks.length > 0) {
    return doc.blocks
      .map((b) => b.content)
      .filter((c) => typeof c === 'string')
      .join('\n\n');
  }
  return '';
};

export const DocumentEditor: React.FC = () => {
  const {
    activeDocumentId,
    documents,
    updateDocument,
    deleteDocument,
    duplicateDocument,
    toggleFavoriteDocument,
    showToast,
  } = useApp();

  const doc = documents.find((d) => d.id === activeDocumentId);

  // Continuous local note state
  const [title, setTitle] = useState<string>(() => doc ? stripTitleEmojis(doc.title) : 'Untitled Note');
  const [description, setDescription] = useState<string>(() => doc?.description || '');
  const [content, setContent] = useState<string>(() => doc ? extractDocumentText(doc) : '');

  // Undo / Redo history for continuous text
  const [undoStack, setUndoStack] = useState<string[]>([]);
  const [redoStack, setRedoStack] = useState<string[]>([]);

  // Autosave status
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);

  // References
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastSavedTextRef = useRef<string>('');

  // Auto-resize continuous editor height based on content
  const adjustEditorHeight = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;
    el.style.height = 'auto';
    // Minimum comfortable typing space
    const minHeight = 500;
    el.style.height = `${Math.max(minHeight, el.scrollHeight)}px`;
  }, []);

  useLayoutEffect(() => {
    adjustEditorHeight();
  }, [content, adjustEditorHeight]);

  // Synchronize when switching documents
  useEffect(() => {
    if (!doc) return;

    // Flush any pending save before switching
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    const initialText = extractDocumentText(doc);
    const initialTitle = stripTitleEmojis(doc.title) || 'Untitled Note';
    const initialDesc = doc.description || '';

    setTitle(initialTitle);
    setDescription(initialDesc);
    setContent(initialText);
    setUndoStack([initialText]);
    setRedoStack([]);
    setSaveStatus('saved');
    lastSavedTextRef.current = initialText;

    // Reset scroll position to top only on document switch
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [doc?.id]);

  const latestDocStateRef = useRef({
    id: doc?.id,
    title,
    description,
    content,
    hasPendingSave: false,
  });

  useEffect(() => {
    latestDocStateRef.current = {
      id: doc?.id,
      title,
      description,
      content,
      hasPendingSave: saveStatus === 'saving',
    };
  }, [doc?.id, title, description, content, saveStatus]);

  // Clean up debounce and flush unsaved note content on unmount
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
      const st = latestDocStateRef.current;
      if (st && st.id && st.hasPendingSave) {
        updateDocument(st.id, {
          title: stripTitleEmojis(st.title),
          description: st.description,
          content: st.content,
          blocks: [
            {
              id: 'b_main',
              type: 'p',
              content: st.content,
            },
          ],
        });
      }
    };
  }, [updateDocument]);

  if (!doc) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-[#777777] bg-white">
        <p className="text-xs">No page selected. Select or create a page to start writing.</p>
      </div>
    );
  }

  // Debounced auto-save function
  const triggerDebouncedSave = (
    newContent: string,
    newTitle = title,
    newDesc = description
  ) => {
    setSaveStatus('saving');
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);

    saveTimeoutRef.current = setTimeout(() => {
      updateDocument(doc.id, {
        title: stripTitleEmojis(newTitle),
        description: newDesc,
        content: newContent,
        blocks: [
          {
            id: 'b_main',
            type: 'p',
            content: newContent,
          },
        ],
      });
      setSaveStatus('saved');
      lastSavedTextRef.current = newContent;
    }, 400);
  };

  // Immediate save for menu actions
  const saveImmediately = (
    newContent: string,
    newTitle = title,
    newDesc = description
  ) => {
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    updateDocument(doc.id, {
      title: stripTitleEmojis(newTitle),
      description: newDesc,
      content: newContent,
      blocks: [
        {
          id: 'b_main',
          type: 'p',
          content: newContent,
        },
      ],
    });
    setSaveStatus('saved');
    lastSavedTextRef.current = newContent;
  };

  // Content change handler
  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newText = e.target.value;
    setContent(newText);
    adjustEditorHeight();
    triggerDebouncedSave(newText);
  };

  // Title change handler
  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTitle = stripTitleEmojis(e.target.value);
    setTitle(newTitle);
    triggerDebouncedSave(content, newTitle, description);
  };

  // Subtitle change handler
  const handleDescriptionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDesc = e.target.value;
    setDescription(newDesc);
    triggerDebouncedSave(content, title, newDesc);
  };

  // Tab indentation support & clean typing shortcuts
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;

      // Insert 2 spaces for tab
      const updated = content.substring(0, start) + '  ' + content.substring(end);
      setContent(updated);
      triggerDebouncedSave(updated);

      // Restore caret position right after inserted spaces
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      });
    }
  };

  // Undo / Redo
  const handleUndo = () => {
    if (undoStack.length <= 1) return;
    const previous = undoStack[undoStack.length - 1];
    setRedoStack((prev) => [content, ...prev]);
    setUndoStack((prev) => prev.slice(0, -1));
    setContent(previous);
    saveImmediately(previous);
    showToast('Undo applied', undefined, 'info');
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[0];
    setUndoStack((prev) => [...prev, content]);
    setRedoStack((prev) => prev.slice(1));
    setContent(next);
    saveImmediately(next);
    showToast('Redo applied', undefined, 'info');
  };

  // Word & character stats
  const wordsCount = content.trim() ? content.trim().split(/\s+/).filter(Boolean).length : 0;
  const charsCount = content.length;

  return (
    <div className="flex-1 flex flex-col min-h-0 min-w-0 overflow-hidden bg-white text-[#202020] relative">
      {/* Top Document Header Bar */}
      <div className="h-11 border-b border-[#EAEAEA] px-4 sm:px-8 flex items-center justify-between text-xs text-[#777777] shrink-0 bg-white select-none">
        {/* Autosave status & Word count */}
        <div className="flex items-center gap-3">
          <span className="text-[#888888] font-mono text-[11px]">
            {saveStatus === 'saving' ? 'Saving...' : 'Saved'}
          </span>
          <span className="text-[#D0D0D0]">•</span>
          <span className="text-[#888888] font-mono text-[11px]">
            {wordsCount} {wordsCount === 1 ? 'word' : 'words'}
          </span>
          <span className="text-[#D0D0D0] hidden sm:inline">•</span>
          <span className="text-[#888888] font-mono text-[11px] hidden sm:inline">
            {charsCount} characters
          </span>
          <span className="text-[#D0D0D0] hidden md:inline">•</span>
          <span className="text-[#888888] font-mono text-[11px] hidden md:inline">
            Last edited {new Date(doc.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>

        {/* Action icons: Undo, Redo, Favorite, More */}
        <div className="flex items-center gap-1">
          <button
            onClick={handleUndo}
            disabled={undoStack.length <= 1}
            className="p-1.5 rounded-md text-[#777777] hover:text-[#202020] hover:bg-[#F5F5F5] disabled:opacity-30 transition-colors"
            title="Undo (Ctrl+Z)"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleRedo}
            disabled={redoStack.length === 0}
            className="p-1.5 rounded-md text-[#777777] hover:text-[#202020] hover:bg-[#F5F5F5] disabled:opacity-30 transition-colors"
            title="Redo (Ctrl+Y)"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => toggleFavoriteDocument(doc.id)}
            className="p-1.5 rounded-md text-[#777777] hover:text-amber-500 hover:bg-[#F5F5F5] transition-colors"
            title={doc.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Star
              className={`w-3.5 h-3.5 ${
                doc.isFavorite ? 'text-amber-500 fill-amber-500' : ''
              }`}
            />
          </button>

          <button
            onClick={() => setMoreMenuOpen(!moreMenuOpen)}
            className="p-1.5 rounded-md text-[#777777] hover:text-[#202020] hover:bg-[#F5F5F5] transition-colors relative"
            title="More note options"
          >
            <MoreHorizontal className="w-3.5 h-3.5" />
          </button>

          {/* More Dropdown */}
          {moreMenuOpen && (
            <div className="absolute right-6 top-10 w-48 bg-white border border-[#EAEAEA] rounded-md shadow-lg p-1 z-30 text-xs space-y-0.5">
              <button
                onClick={() => {
                  duplicateDocument(doc.id);
                  setMoreMenuOpen(false);
                }}
                className="w-full text-left px-2.5 py-1.5 rounded hover:bg-[#F5F5F5] text-[#202020] flex items-center gap-2"
              >
                <Copy className="w-3.5 h-3.5 text-[#777777]" />
                <span>Duplicate Note</span>
              </button>
              <button
                onClick={() => {
                  const blob = new Blob(
                    [`# ${title}\n\n${description ? `> ${description}\n\n` : ''}${content}`],
                    { type: 'text/markdown' }
                  );
                  const a = document.createElement('a');
                  a.href = URL.createObjectURL(blob);
                  a.download = `${title.toLowerCase().replace(/\s+/g, '-') || 'note'}.md`;
                  a.click();
                  setMoreMenuOpen(false);
                  showToast('Exported Markdown', undefined, 'success');
                }}
                className="w-full text-left px-2.5 py-1.5 rounded hover:bg-[#F5F5F5] text-[#202020] flex items-center gap-2"
              >
                <Download className="w-3.5 h-3.5 text-[#777777]" />
                <span>Export as Markdown</span>
              </button>
              <div className="border-t border-[#EAEAEA] my-1" />
              <button
                onClick={() => {
                  deleteDocument(doc.id);
                  setMoreMenuOpen(false);
                }}
                className="w-full text-left px-2.5 py-1.5 rounded hover:bg-rose-50 text-rose-600 flex items-center gap-2"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Note</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Document Body - Pure, Distraction-Free Continuous Note Editor */}
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto px-5 sm:px-10 md:px-16 lg:px-24 py-8 min-h-0 w-full"
      >
        <div className="max-w-3xl mx-auto space-y-4">
          {/* Note Title & Optional Subtitle */}
          <div className="space-y-1.5 pb-2 border-b border-[#F0F0F0]/80">
            <input
              ref={titleInputRef}
              type="text"
              value={title}
              onChange={handleTitleChange}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  editorRef.current?.focus();
                }
              }}
              placeholder="Untitled Note"
              className="w-full text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#202020] bg-transparent border-none focus:outline-none placeholder-[#CCCCCC] leading-tight"
            />

            <input
              type="text"
              value={description}
              onChange={handleDescriptionChange}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  editorRef.current?.focus();
                }
              }}
              placeholder="Add an optional subtitle or summary..."
              className="w-full text-xs sm:text-sm text-[#777777] bg-transparent border-none focus:outline-none placeholder-[#CCCCCC]"
            />
          </div>

          {/* One Large, Continuous Text Editor */}
          <div
            className="pt-2 pb-32 min-h-[600px] cursor-text"
            onClick={(e) => {
              if (e.target !== editorRef.current) {
                editorRef.current?.focus();
              }
            }}
          >
            <textarea
              ref={editorRef}
              value={content}
              onChange={handleContentChange}
              onKeyDown={handleKeyDown}
              placeholder="Start typing your thoughts here... Press Enter for a new line or paragraph."
              className="w-full bg-transparent border-none focus:outline-none resize-none text-[15px] sm:text-base leading-relaxed text-[#202020] placeholder-[#BBBBBB] font-normal tracking-normal selection:bg-indigo-100 selection:text-indigo-900"
              style={{
                overflow: 'hidden',
                lineHeight: '1.75',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
