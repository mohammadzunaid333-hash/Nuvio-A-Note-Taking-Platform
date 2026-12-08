import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Send,
  RotateCw,
  Trash2,
  ExternalLink,
  MessageSquare,
  HelpCircle,
  BookOpen
} from 'lucide-react';
import { PDFDocument, PDFChatMessage } from '../../types';
import { GeminiService } from '../../services/gemini';

interface PDFChatProps {
  document: PDFDocument;
  currentPage: number;
  onJumpToPage: (page: number) => void;
  onAddChatMessage: (msg: PDFChatMessage) => void;
  onClearChat: () => void;
  showToast: (title: string, message?: string, type?: 'info' | 'success' | 'error') => void;
}

export const PDFChat: React.FC<PDFChatProps> = ({
  document: doc,
  currentPage,
  onJumpToPage,
  onAddChatMessage,
  onClearChat,
  showToast,
}) => {
  const [inputQuery, setInputQuery] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const messages: PDFChatMessage[] = doc.chatHistory || [
    {
      id: 'init_' + doc.id,
      role: 'assistant',
      content: `Hello! I am NUVIO PDF Intelligence. I have indexed "${doc.title}" across ${
        doc.pages || doc.extractedPages?.length || 1
      } pages. Ask me anything, extract definitions, or click a citation to jump directly to the source page.`,
      timestamp: 'Now',
      followUps: [
        'Summarize this PDF',
        `Explain page ${currentPage} in simple terms`,
        'What are the key conclusions?',
      ],
    },
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages.length, isProcessing]);

  const handleSendMessage = async (queryText?: string) => {
    const q = (queryText || inputQuery).trim();
    if (!q || isProcessing) return;

    const userMsg: PDFChatMessage = {
      id: 'usr_' + Date.now(),
      role: 'user',
      content: q,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    onAddChatMessage(userMsg);
    setInputQuery('');
    setIsProcessing(true);

    try {
      const pagesToSearch =
        doc.extractedPages && doc.extractedPages.length > 0
          ? doc.extractedPages
          : [{ pageNumber: 1, text: doc.fullText }];

      const res = await GeminiService.chatWithPdf(
        q,
        pagesToSearch,
        messages.map((m) => ({ role: m.role, content: m.content })),
        currentPage,
        doc.title
      );

      const aiMsg: PDFChatMessage = {
        id: 'ai_' + Date.now(),
        role: 'assistant',
        content: res.content,
        citations: res.citations,
        followUps: res.followUps,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      onAddChatMessage(aiMsg);
    } catch (err) {
      showToast('Chat query failed', undefined, 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  // Helper to render text with clickable [Page X] badges
  const renderMessageContent = (content: string) => {
    const parts = content.split(/(\[Page\s+\d+\])/gi);

    return (
      <span className="whitespace-pre-wrap leading-relaxed">
        {parts.map((part, index) => {
          const match = part.match(/\[Page\s+(\d+)\]/i);
          if (match) {
            const pageNum = parseInt(match[1], 10);
            return (
              <button
                key={index}
                onClick={() => onJumpToPage(pageNum)}
                className="inline-flex items-center gap-0.5 px-1.5 py-0.2 mx-0.5 rounded bg-indigo-50 border border-indigo-200 text-indigo-700 font-mono text-[10px] font-semibold hover:bg-indigo-100 hover:text-indigo-900 transition-colors align-middle"
                title={`Jump to Page ${pageNum}`}
              >
                <span>Page {pageNum}</span>
                <ExternalLink className="w-2.5 h-2.5 ml-0.5" />
              </button>
            );
          }
          return part;
        })}
      </span>
    );
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-white text-[#202020] select-none text-xs">
      {/* Chat Header */}
      <div className="h-10 border-b border-[#EAEAEA] px-3 flex items-center justify-between shrink-0 bg-[#FAFAFA]">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#202020]">
          <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
          <span>Chat with "{doc.title.slice(0, 32)}"</span>
        </div>

        <button
          onClick={onClearChat}
          className="p-1 rounded text-[#777777] hover:text-rose-600 hover:bg-[#EAEAEA]"
          title="Clear Conversation History"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Suggested Quick Question Pills */}
      <div className="p-2 border-b border-[#EAEAEA] bg-white flex items-center gap-1.5 overflow-x-auto text-[11px] shrink-0">
        <button
          onClick={() => handleSendMessage('Summarize the core thesis and conclusions of this document.')}
          className="px-2 py-1 rounded bg-[#FAFAFA] border border-[#EAEAEA] hover:bg-[#F5F5F5] text-[#555555] shrink-0 flex items-center gap-1"
        >
          <BookOpen className="w-3 h-3 text-indigo-600" />
          <span>Summarize PDF</span>
        </button>
        <button
          onClick={() => handleSendMessage(`Explain the contents of Page ${currentPage} in simple, accessible language.`)}
          className="px-2 py-1 rounded bg-[#FAFAFA] border border-[#EAEAEA] hover:bg-[#F5F5F5] text-[#555555] shrink-0"
        >
          Explain Page {currentPage}
        </button>
        <button
          onClick={() => handleSendMessage('What are the key technical terms and formal definitions in this document?')}
          className="px-2 py-1 rounded bg-[#FAFAFA] border border-[#EAEAEA] hover:bg-[#F5F5F5] text-[#555555] shrink-0"
        >
          Find Definitions
        </button>
        <button
          onClick={() => handleSendMessage('Extract all quantitative metrics, percentages, and benchmark data.')}
          className="px-2 py-1 rounded bg-[#FAFAFA] border border-[#EAEAEA] hover:bg-[#F5F5F5] text-[#555555] shrink-0"
        >
          Metrics & Benchmarks
        </button>
        <button
          onClick={() => handleSendMessage('Generate 5 challenging exam questions based on this document with answers.')}
          className="px-2 py-1 rounded bg-[#FAFAFA] border border-[#EAEAEA] hover:bg-[#F5F5F5] text-[#555555] shrink-0 flex items-center gap-1"
        >
          <HelpCircle className="w-3 h-3 text-amber-600" />
          <span>Generate Exam Qs</span>
        </button>
      </div>

      {/* Messages Thread */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col ${
              m.role === 'user' ? 'items-end' : 'items-start'
            }`}
          >
            <div
              className={`max-w-[92%] rounded-lg p-3 ${
                m.role === 'user'
                  ? 'bg-[#202020] text-white'
                  : 'bg-[#FAFAFA] border border-[#EAEAEA] text-[#202020] shadow-2xs'
              }`}
            >
              <div className="text-xs">{renderMessageContent(m.content)}</div>

              {/* Source Citations Section */}
              {m.citations && m.citations.length > 0 && (
                <div className="mt-2.5 pt-2 border-t border-[#EAEAEA] space-y-1">
                  <p className="text-[10px] uppercase font-semibold text-[#888888] tracking-wider">
                    Source Citations ({m.citations.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {m.citations.map((c, i) => (
                      <button
                        key={i}
                        onClick={() => onJumpToPage(c.page)}
                        className="text-left px-2 py-1 rounded bg-white border border-indigo-100 hover:border-indigo-300 shadow-2xs text-[10px] text-[#444444] hover:text-[#202020] transition-colors flex items-center gap-1"
                        title={c.snippet}
                      >
                        <span className="font-semibold text-indigo-600 font-mono">
                          Page {c.page}
                        </span>
                        <span className="truncate max-w-[150px] text-[#777777]">
                          "{c.snippet}"
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Suggested Follow-Ups */}
              {m.followUps && m.followUps.length > 0 && (
                <div className="mt-2.5 pt-2 border-t border-[#EAEAEA] space-y-1">
                  <p className="text-[10px] text-[#888888] font-medium">Suggested follow-ups:</p>
                  <div className="flex flex-col gap-1">
                    {m.followUps.map((fu, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSendMessage(fu)}
                        className="text-left px-2 py-1 rounded bg-white border border-[#EAEAEA] hover:bg-[#F5F5F5] text-[11px] text-[#555555] hover:text-[#202020] transition-colors truncate"
                      >
                        → {fu}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <span className="text-[10px] text-[#999999] mt-0.5 px-1 font-mono">
              {m.timestamp}
            </span>
          </div>
        ))}

        {isProcessing && (
          <div className="flex items-center gap-2 text-xs text-[#777777] bg-[#FAFAFA] p-2.5 rounded-lg border border-[#EAEAEA] w-fit">
            <RotateCw className="w-3.5 h-3.5 animate-spin text-indigo-600" />
            <span>Analyzing extracted pages with Gemini...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Box */}
      <div className="p-3 border-t border-[#EAEAEA] bg-white">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="relative flex items-center"
        >
          <input
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            placeholder="Ask questions about this PDF..."
            className="w-full bg-[#FAFAFA] border border-[#EAEAEA] rounded-md pl-3 pr-8 py-2 text-xs text-[#202020] placeholder-[#999999] focus:outline-none focus:border-[#777777]"
          />
          <button
            type="submit"
            disabled={isProcessing || !inputQuery.trim()}
            className="absolute right-2 p-1 text-[#777777] hover:text-[#202020] disabled:opacity-30"
            title="Send query"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
};
