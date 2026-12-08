import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Sparkles,
  Send,
  X,
  FileText,
  RotateCw,
  Plus,
  Copy,
  Check,
  Trash2,
  Edit2,
  Square,
  RefreshCw,
  ChevronDown,
  MessageSquare,
  BookOpen,
  CheckSquare,
  Lightbulb,
  ArrowDown
} from 'lucide-react';
import { GeminiService } from '../../services/gemini';
import { AssistantContextMode, AssistantMessage } from '../../types';

export const NuvioAIChat: React.FC = () => {
  const {
    activeView,
    documents,
    activeDocumentId,
    conversations,
    activeConversationId,
    setActiveConversationId,
    createConversation,
    updateConversation,
    deleteConversation,
    addMessageToConversation,
    clearConversation,
    setIsAiPanelOpen,
    showToast,
  } = useApp();

  const isFullView = activeView === 'ai-chat';
  const currentDoc = documents.find((d) => d.id === activeDocumentId) || documents[0];
  const activeConv =
    conversations.find((c) => c.id === activeConversationId) || conversations[0];

  // Resizable panel width state (persisted to localStorage)
  const [panelWidth, setPanelWidth] = useState<number>(() => {
    const saved = localStorage.getItem('nuvio_ai_panel_width');
    return saved ? Math.max(360, Math.min(700, parseInt(saved, 10))) : 440;
  });
  const [isResizing, setIsResizing] = useState(false);

  const [inputQuery, setInputQuery] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [streamingText, setStreamingText] = useState<string | null>(null);
  const [usedModelBadge, setUsedModelBadge] = useState<string>('Gemini 2.5 Flash');
  const [contextMode, setContextMode] = useState<AssistantContextMode>(
    activeConv?.contextMode || 'general'
  );
  const [showHistoryDrawer, setShowHistoryDrawer] = useState(false);
  const [editingConvId, setEditingConvId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const [isUserScrolledUp, setIsUserScrolledUp] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Resize Dragging Handlers
  const handleMouseDownResize = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
  };

  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      const newWidth = window.innerWidth - e.clientX;
      const clampedWidth = Math.max(360, Math.min(720, newWidth));
      setPanelWidth(clampedWidth);
      localStorage.setItem('nuvio_ai_panel_width', clampedWidth.toString());
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing]);

  // Scroll detection to avoid interrupting users reading earlier messages
  const handleScroll = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const distanceToBottom = container.scrollHeight - container.scrollTop - container.clientHeight;
    setIsUserScrolledUp(distanceToBottom > 120);
  }, []);

  const scrollToBottom = useCallback((smooth = true) => {
    if (!isUserScrolledUp || !smooth) {
      messagesEndRef.current?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
    }
  }, [isUserScrolledUp]);

  useEffect(() => {
    scrollToBottom(true);
  }, [activeConv?.messages?.length, streamingText, scrollToBottom]);

  useEffect(() => {
    if (activeConv) {
      setContextMode(activeConv.contextMode || 'general');
    }
  }, [activeConv?.id]);

  // Adjust input textarea height dynamically
  const adjustTextareaHeight = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(160, textareaRef.current.scrollHeight)}px`;
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const q = (textToSend || inputQuery).trim();
    if (!q || isProcessing || !activeConv) return;

    // Abort prior running request if any
    abortControllerRef.current?.abort();
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    const userMsg: AssistantMessage = {
      id: 'usr_' + Date.now(),
      role: 'user',
      text: q,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      contextMode,
      contextTitle: contextMode === 'current_note' ? currentDoc?.title : undefined,
    };

    addMessageToConversation(activeConv.id, userMsg);
    setInputQuery('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    setIsProcessing(true);
    setStreamingText('');
    setIsUserScrolledUp(false);

    const aiMsgId = 'ai_' + Date.now();
    let accumulatedText = '';

    try {
      let currentNotePayload: { id?: string; title: string; content: string } | undefined = undefined;
      let contextDocsPayload = undefined;

      if (contextMode === 'current_note' && currentDoc) {
        const noteText = (currentDoc.content && typeof currentDoc.content === 'string')
          ? currentDoc.content
          : (currentDoc.blocks || []).map((b) => b.content).join('\n');
        currentNotePayload = {
          id: currentDoc.id,
          title: currentDoc.title || 'Untitled Note',
          content: noteText,
        };
      } else if (contextMode === 'workspace') {
        contextDocsPayload = documents.slice(0, 6);
      }

      const relevantHistory = activeConv.messages
        .slice(-8)
        .filter((m) => !m.isError)
        .map((m) => ({ role: m.role, text: m.text }));

      const responseText = await GeminiService.chatWithAssistant(q, {
        contextMode,
        currentNote: currentNotePayload,
        contextDocuments: contextDocsPayload,
        chatHistory: relevantHistory,
        signal: abortController.signal,
        onChunk: (partialChunk) => {
          accumulatedText = partialChunk;
          setStreamingText(partialChunk);
        },
      });

      const finalReply = responseText || accumulatedText;
      if (finalReply.trim()) {
        const aiMsg: AssistantMessage = {
          id: aiMsgId,
          role: 'assistant',
          text: finalReply.trim(),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        addMessageToConversation(activeConv.id, aiMsg);
        setUsedModelBadge('Gemini 2.5 Flash');
      }
    } catch (err: any) {
      if (err.name === 'AbortError') {
        if (accumulatedText.trim()) {
          addMessageToConversation(activeConv.id, {
            id: aiMsgId,
            role: 'assistant',
            text: accumulatedText + ' [Generation stopped]',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          });
        }
        return;
      }

      console.error('[NUVIO AI] Chat generation error:', err);
      const errMsg: AssistantMessage = {
        id: 'err_' + Date.now(),
        role: 'assistant',
        text: err.message || 'Gemini model is currently experiencing high demand. Please try again.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isError: true,
      };
      addMessageToConversation(activeConv.id, errMsg);
      showToast('AI Request Notice', err.message || 'Model temporarily busy', 'warning');
    } finally {
      setIsProcessing(false);
      setStreamingText(null);
      abortControllerRef.current = null;
    }
  };

  const handleStopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setIsProcessing(false);
    setStreamingText(null);
  };

  const handleRetryMessage = (lastUserMessageText: string) => {
    handleSendMessage(lastUserMessageText);
  };

  const handleCopyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedMessageId(id);
    setTimeout(() => setCopiedMessageId(null), 2000);
    showToast('Copied to clipboard', undefined, 'info');
  };

  const handleQuickSuggestion = (prompt: string) => {
    handleSendMessage(prompt);
  };

  // Render markdown-like simple syntax with code blocks
  const renderMessageContent = (text: string) => {
    if (!text) return null;

    const codeBlockRegex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;
    let match;

    while ((match = codeBlockRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(
          <span key={lastIndex} className="whitespace-pre-wrap">
            {text.slice(lastIndex, match.index)}
          </span>
        );
      }
      const lang = match[1] || 'code';
      const codeContent = match[2];
      parts.push(
        <div key={match.index} className="my-2.5 rounded-md bg-[#18181B] text-[#F4F4F5] p-3 font-mono text-[11px] overflow-x-auto relative group">
          <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-white/10 text-[10px] text-white/50 uppercase tracking-wider">
            <span>{lang}</span>
            <button
              onClick={() => handleCopyText('code_' + match.index, codeContent)}
              className="hover:text-white flex items-center gap-1 transition-colors"
            >
              <Copy className="w-3 h-3" />
              <span>Copy</span>
            </button>
          </div>
          <pre className="whitespace-pre leading-relaxed">{codeContent}</pre>
        </div>
      );
      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < text.length) {
      parts.push(
        <span key={lastIndex} className="whitespace-pre-wrap">
          {text.slice(lastIndex)}
        </span>
      );
    }

    return parts;
  };

  return (
    <div
      style={!isFullView ? { width: `${panelWidth}px` } : undefined}
      className={`border-l border-[#EAEAEA] bg-white flex flex-col h-full min-h-0 shrink-0 select-none text-[#202020] relative ${
        isFullView ? 'w-full max-w-4xl mx-auto border-x border-[#EAEAEA]' : 'w-full md:w-auto shadow-xs'
      }`}
    >
      {/* Left Resizable Drag Handle (Desktop side panel mode only) */}
      {!isFullView && (
        <div
          onMouseDown={handleMouseDownResize}
          className={`absolute top-0 bottom-0 -left-1 w-2 cursor-col-resize z-30 transition-colors ${
            isResizing ? 'bg-indigo-500' : 'hover:bg-indigo-300 bg-transparent'
          }`}
          title="Drag to resize AI Assistant panel"
        />
      )}

      {/* Top Header */}
      <div className="h-12 border-b border-[#EAEAEA] px-4 flex items-center justify-between shrink-0 bg-white">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#202020]">
          <div className="w-6 h-6 rounded-md bg-indigo-50 flex items-center justify-center text-indigo-600">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <button
            onClick={() => setShowHistoryDrawer(!showHistoryDrawer)}
            className="flex items-center gap-1.5 hover:text-indigo-600 font-medium truncate max-w-[190px]"
            title="Switch or manage conversations"
          >
            <span className="truncate">{activeConv?.title || 'NUVIO AI Assistant'}</span>
            <ChevronDown className="w-3 h-3 text-[#777777] shrink-0" />
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => {
              createConversation();
              setShowHistoryDrawer(false);
            }}
            className="p-1.5 rounded-md text-[#777777] hover:text-[#202020] hover:bg-[#F5F5F5] transition-colors"
            title="New Chat"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            onClick={() => activeConv && clearConversation(activeConv.id)}
            className="p-1.5 rounded-md text-[#777777] hover:text-rose-600 hover:bg-[#F5F5F5] transition-colors"
            title="Clear Chat Messages"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          {!isFullView && (
            <button
              onClick={() => setIsAiPanelOpen(false)}
              className="p-1.5 rounded-md text-[#777777] hover:text-[#202020] hover:bg-[#F5F5F5] transition-colors ml-1"
              title="Close AI Panel"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Conversation History Drawer */}
      {showHistoryDrawer && (
        <div className="absolute top-12 left-0 right-0 z-40 bg-white border-b border-[#EAEAEA] shadow-lg max-h-72 overflow-y-auto p-2.5 space-y-1 text-xs">
          <div className="flex items-center justify-between px-2 py-1 text-[11px] font-semibold text-[#888888] uppercase tracking-wider">
            <span>Conversations</span>
            <button
              onClick={() => {
                createConversation();
                setShowHistoryDrawer(false);
              }}
              className="text-indigo-600 hover:underline flex items-center gap-0.5 text-xs normal-case font-medium"
            >
              <Plus className="w-3 h-3" />
              <span>New Chat</span>
            </button>
          </div>

          {conversations.map((c) => {
            const isSelected = c.id === activeConv?.id;
            const isEditing = editingConvId === c.id;

            return (
              <div
                key={c.id}
                onClick={() => {
                  setActiveConversationId(c.id);
                  setShowHistoryDrawer(false);
                }}
                className={`group flex items-center justify-between px-2.5 py-2 rounded-md cursor-pointer transition-colors ${
                  isSelected ? 'bg-[#FAFAFA] font-medium text-[#202020] border border-[#EAEAEA]' : 'hover:bg-[#F5F5F5] text-[#555555]'
                }`}
              >
                {isEditing ? (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="flex items-center gap-1.5 w-full"
                  >
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          if (editTitle.trim()) updateConversation(c.id, { title: editTitle.trim() });
                          setEditingConvId(null);
                        }
                      }}
                      autoFocus
                      className="w-full bg-white border border-[#202020] rounded px-2 py-0.5 text-xs text-[#202020]"
                    />
                    <button
                      onClick={() => {
                        if (editTitle.trim()) updateConversation(c.id, { title: editTitle.trim() });
                        setEditingConvId(null);
                      }}
                      className="p-1 text-emerald-600 hover:bg-[#F0FDF4] rounded"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-2 truncate">
                      <MessageSquare className="w-3.5 h-3.5 text-[#888888] shrink-0" />
                      <span className="truncate">{c.title}</span>
                    </div>

                    <div className="hidden group-hover:flex items-center gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingConvId(c.id);
                          setEditTitle(c.title);
                        }}
                        className="p-1 text-[#888888] hover:text-[#202020] rounded hover:bg-[#EAEAEA]"
                        title="Rename"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                      {conversations.length > 1 && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteConversation(c.id);
                          }}
                          className="p-1 text-[#888888] hover:text-rose-600 rounded hover:bg-[#FEE2E2]"
                          title="Delete"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Context Mode Selector Bar */}
      <div className="px-3.5 py-2 border-b border-[#EAEAEA] bg-[#FAFAFA] flex items-center justify-between text-xs shrink-0">
        <span className="text-[11px] font-medium text-[#777777]">Context:</span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setContextMode('general')}
            className={`px-2.5 py-1 rounded-md text-[11px] transition-colors ${
              contextMode === 'general'
                ? 'bg-[#202020] text-white font-medium shadow-2xs'
                : 'text-[#666666] hover:bg-[#EAEAEA]'
            }`}
            title="General AI conversation (unconstrained)"
          >
            General Chat
          </button>
          <button
            onClick={() => setContextMode('current_note')}
            className={`px-2.5 py-1 rounded-md text-[11px] transition-colors flex items-center gap-1 ${
              contextMode === 'current_note'
                ? 'bg-[#202020] text-white font-medium shadow-2xs'
                : 'text-[#666666] hover:bg-[#EAEAEA]'
            }`}
            title={`Focus on current note: "${currentDoc?.title || 'Note'}"`}
          >
            <FileText className="w-3 h-3" />
            <span className="truncate max-w-[100px]">{currentDoc?.title || 'Current Note'}</span>
          </button>
          <button
            onClick={() => setContextMode('workspace')}
            className={`px-2.5 py-1 rounded-md text-[11px] transition-colors ${
              contextMode === 'workspace'
                ? 'bg-[#202020] text-white font-medium shadow-2xs'
                : 'text-[#666666] hover:bg-[#EAEAEA]'
            }`}
            title="Reference your whole workspace"
          >
            Workspace
          </button>
        </div>
      </div>

      {/* Messages Thread */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 text-xs leading-relaxed"
      >
        {/* Welcome Empty State & Suggested Prompts */}
        {(!activeConv?.messages || activeConv.messages.length === 0) && (
          <div className="h-full flex flex-col justify-center items-center text-center px-4 py-8 space-y-5">
            <div className="w-10 h-10 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="space-y-1 max-w-xs">
              <h3 className="text-sm font-semibold text-[#202020]">How can NUVIO help today?</h3>
              <p className="text-[11px] text-[#777777] leading-relaxed">
                Ask questions, synthesize notes, brainstorm ideas, or summarize current work.
              </p>
            </div>

            <div className="w-full space-y-1.5 pt-2">
              <button
                onClick={() =>
                  handleQuickSuggestion(
                    currentDoc
                      ? `Summarize "${currentDoc.title}" in clear, structured bullet points.`
                      : 'Summarize my current note in clear, structured bullet points.'
                  )
                }
                className="w-full text-left p-2.5 rounded-lg border border-[#EAEAEA] hover:border-[#CCCCCC] hover:bg-[#FAFAFA] text-[#444444] transition-all flex items-center gap-2.5 group"
              >
                <BookOpen className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span className="text-xs truncate flex-1">Summarize current note</span>
              </button>

              <button
                onClick={() =>
                  handleQuickSuggestion('Extract a prioritized list of clear action items from my workspace.')
                }
                className="w-full text-left p-2.5 rounded-lg border border-[#EAEAEA] hover:border-[#CCCCCC] hover:bg-[#FAFAFA] text-[#444444] transition-all flex items-center gap-2.5 group"
              >
                <CheckSquare className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="text-xs truncate flex-1">Extract key action items</span>
              </button>

              <button
                onClick={() =>
                  handleQuickSuggestion('Give me 3 creative ideas to structure and expand this topic.')
                }
                className="w-full text-left p-2.5 rounded-lg border border-[#EAEAEA] hover:border-[#CCCCCC] hover:bg-[#FAFAFA] text-[#444444] transition-all flex items-center gap-2.5 group"
              >
                <Lightbulb className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span className="text-xs truncate flex-1">Brainstorm structure & ideas</span>
              </button>
            </div>
          </div>
        )}

        {/* Render Conversation Messages */}
        {(activeConv?.messages || []).map((m, index) => {
          const isUser = m.role === 'user';

          return (
            <div
              key={m.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-1`}
            >
              {isUser && m.contextTitle && (
                <span className="text-[10px] text-[#888888] font-mono mr-1">
                  Context: {m.contextTitle}
                </span>
              )}

              <div
                className={`rounded-2xl p-3.5 text-xs select-text ${
                  isUser
                    ? 'bg-[#202020] text-white rounded-br-sm max-w-[85%] shadow-2xs'
                    : m.isError
                    ? 'bg-rose-50 border border-rose-200 text-rose-900 rounded-bl-sm max-w-[92%]'
                    : 'bg-white border border-[#EAEAEA] text-[#202020] rounded-bl-sm max-w-[92%] shadow-2xs'
                }`}
              >
                <div className="leading-relaxed">{renderMessageContent(m.text)}</div>

                {/* Assistant Message Actions & Model Badge */}
                {!isUser && !m.isError && (
                  <div className="mt-3 pt-2 border-t border-[#EAEAEA] flex items-center justify-between text-[10px] text-[#888888]">
                    <span className="font-mono text-[#999999]">{usedModelBadge}</span>
                    <button
                      onClick={() => handleCopyText(m.id, m.text)}
                      className="hover:text-[#202020] flex items-center gap-1 transition-colors px-1 py-0.5 rounded"
                      title="Copy response"
                    >
                      {copiedMessageId === m.id ? (
                        <Check className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      <span>{copiedMessageId === m.id ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                )}

                {/* Retry Button for Failed Messages */}
                {m.isError && (
                  <div className="mt-2.5 pt-2 border-t border-rose-200/60 flex items-center justify-between text-[11px]">
                    <span className="text-rose-700 text-[10px]">Temporary connection issue</span>
                    <button
                      onClick={() => {
                        const prevUserMsg = activeConv.messages
                          .slice(0, index)
                          .reverse()
                          .find((msg) => msg.role === 'user');
                        if (prevUserMsg) handleRetryMessage(prevUserMsg.text);
                      }}
                      className="px-2.5 py-1 rounded bg-rose-600 hover:bg-rose-700 text-white font-medium text-xs flex items-center gap-1.5 transition-colors shadow-2xs"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Retry</span>
                    </button>
                  </div>
                )}
              </div>

              <span className="text-[10px] text-[#AAAAAA] font-mono px-1">
                {m.timestamp}
              </span>
            </div>
          );
        })}

        {/* Live Streaming Assistant Message */}
        {isProcessing && streamingText && (
          <div className="flex flex-col items-start space-y-1 w-full">
            <div className="max-w-[92%] rounded-2xl rounded-bl-sm p-3.5 bg-white border border-[#EAEAEA] text-[#202020] select-text shadow-2xs">
              <div className="leading-relaxed">
                {renderMessageContent(streamingText)}
                <span className="inline-block w-1.5 h-3.5 bg-indigo-600 ml-0.5 animate-pulse align-middle" />
              </div>
              <div className="mt-3 pt-2 border-t border-[#EAEAEA] flex items-center justify-between text-[10px] text-[#888888]">
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                  <span className="font-mono">{usedModelBadge} (Responding...)</span>
                </div>
                <button
                  onClick={handleStopGeneration}
                  className="px-2 py-0.5 rounded bg-[#FAFAFA] border border-[#EAEAEA] hover:bg-[#F5F5F5] text-[10px] text-rose-600 flex items-center gap-1 transition-colors"
                >
                  <Square className="w-2.5 h-2.5 fill-current" />
                  <span>Stop</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Initial Thinking State before tokens arrive */}
        {isProcessing && !streamingText && (
          <div className="flex items-center justify-between bg-[#FAFAFA] px-3.5 py-3 rounded-xl border border-[#EAEAEA] w-full text-xs text-[#777777]">
            <div className="flex items-center gap-2.5">
              <RotateCw className="w-3.5 h-3.5 animate-spin text-indigo-600" />
              <span>NUVIO AI is generating response...</span>
            </div>
            <button
              onClick={handleStopGeneration}
              className="px-2 py-1 rounded bg-white border border-[#EAEAEA] hover:bg-[#F5F5F5] text-[11px] text-rose-600 font-medium flex items-center gap-1 transition-colors"
            >
              <Square className="w-2.5 h-2.5 fill-current" />
              <span>Stop</span>
            </button>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Scroll to bottom button if scrolled up */}
      {isUserScrolledUp && (
        <button
          onClick={() => {
            setIsUserScrolledUp(false);
            scrollToBottom(true);
          }}
          className="absolute bottom-20 right-6 p-2 bg-[#202020] text-white rounded-full shadow-lg hover:bg-[#333333] transition-all z-20"
          title="Scroll to latest response"
        >
          <ArrowDown className="w-3.5 h-3.5" />
        </button>
      )}

      {/* Clean Message Input Area Fixed at Bottom */}
      <div className="p-3 sm:p-3.5 border-t border-[#EAEAEA] bg-white">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="relative flex flex-col bg-[#FAFAFA] border border-[#EAEAEA] rounded-xl focus-within:border-[#777777] focus-within:bg-white transition-all shadow-2xs"
        >
          <textarea
            ref={textareaRef}
            rows={1}
            value={inputQuery}
            onChange={(e) => {
              setInputQuery(e.target.value);
              adjustTextareaHeight();
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            disabled={isProcessing}
            placeholder={
              isProcessing
                ? 'NUVIO AI is responding...'
                : contextMode === 'current_note'
                ? `Ask about "${currentDoc?.title || 'this note'}"...`
                : 'Message NUVIO AI (Enter to send, Shift+Enter for newline)...'
            }
            className="w-full bg-transparent px-3.5 pt-3 pb-8 text-xs text-[#202020] placeholder-[#999999] focus:outline-none resize-none disabled:opacity-60 leading-relaxed"
          />

          {/* Action Row Inside Input */}
          <div className="absolute bottom-2 right-2 flex items-center gap-1.5">
            {isProcessing ? (
              <button
                type="button"
                onClick={handleStopGeneration}
                className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg text-[11px] font-medium flex items-center gap-1 transition-colors"
                title="Stop generation"
              >
                <Square className="w-3 h-3 fill-current" />
                <span>Stop</span>
              </button>
            ) : (
              <button
                type="submit"
                disabled={!inputQuery.trim()}
                className="p-1.5 rounded-lg bg-[#202020] hover:bg-[#333333] text-white disabled:opacity-30 disabled:hover:bg-[#202020] transition-colors"
                title="Send Message"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
