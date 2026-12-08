import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  FileText,
  BookOpen,
  CheckCheck,
  RotateCw,
  Check,
  X,
  AlertCircle,
  ArrowRight,
  RefreshCw
} from 'lucide-react';
import { GeminiService } from '../../services/gemini';

export type AiWritingAction = 'improve' | 'summarize' | 'expand' | 'fix_grammar';

export interface AiWritingMenuProps {
  isOpen: boolean;
  blockId: string | null;
  initialText: string;
  onApply: (newText: string) => void;
  onClose: () => void;
  anchorPos?: { top: number; left: number } | null;
}

const ACTION_OPTIONS: {
  id: AiWritingAction;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'improve',
    title: 'Improve Writing',
    description: 'Improve clarity, grammar, readability and sentence structure while preserving the original meaning.',
    icon: Sparkles,
  },
  {
    id: 'summarize',
    title: 'Summarize',
    description: 'Generate a concise summary of the selected text.',
    icon: FileText,
  },
  {
    id: 'expand',
    title: 'Elaborate',
    description: 'Expand the selected text with relevant explanations and details.',
    icon: BookOpen,
  },
  {
    id: 'fix_grammar',
    title: 'Fix Grammar',
    description: 'Correct grammar, spelling, punctuation and sentence errors.',
    icon: CheckCheck,
  },
];

export const AiWritingMenu: React.FC<AiWritingMenuProps> = ({
  isOpen,
  blockId,
  initialText,
  onApply,
  onClose,
  anchorPos,
}) => {
  const [selectedAction, setSelectedAction] = useState<AiWritingAction | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [generatedText, setGeneratedText] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [customPrompt, setCustomPrompt] = useState('');
  const menuRef = useRef<HTMLDivElement>(null);

  // Reset state when opening/closing or changing block
  useEffect(() => {
    if (isOpen) {
      setSelectedAction(null);
      setIsLoading(false);
      setGeneratedText(null);
      setErrorMessage(null);
      setCustomPrompt('');
    }
  }, [isOpen, blockId]);

  // Click outside listener to dismiss
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  // Escape key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const cleanInitialText = initialText.trim();

  const handleSelectAction = async (action: AiWritingAction) => {
    if (!cleanInitialText) {
      setErrorMessage('Please type some text in this block before using the AI Writing Assistant.');
      return;
    }

    setSelectedAction(action);
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const result = await GeminiService.transformText(cleanInitialText, action);
      if (result && result.trim()) {
        setGeneratedText(result.trim());
      } else {
        throw new Error('No content returned from Gemini.');
      }
    } catch (err: any) {
      console.error('[AI Writing Assistant] Error:', err);
      setErrorMessage(err?.message || 'Could not complete the AI request. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleApply = () => {
    if (generatedText !== null) {
      onApply(generatedText);
      onClose();
    }
  };

  const handleCancel = () => {
    setGeneratedText(null);
    setSelectedAction(null);
    onClose();
  };

  // Viewport calculation to prevent clipping
  const menuWidth = 380;
  const menuHeightEstimate = generatedText ? 360 : 320;
  let top = anchorPos?.top ?? 150;
  let left = anchorPos?.left ?? 250;

  if (typeof window !== 'undefined') {
    const maxLeft = window.innerWidth - menuWidth - 16;
    const maxTop = window.innerHeight - menuHeightEstimate - 16;
    left = Math.max(16, Math.min(left, maxLeft));
    top = Math.max(60, Math.min(top, maxTop));
  }

  const activeOptionMeta = ACTION_OPTIONS.find((o) => o.id === selectedAction);

  return (
    <div
      ref={menuRef}
      style={{
        position: 'fixed',
        top: `${top}px`,
        left: `${left}px`,
        width: `${menuWidth}px`,
      }}
      className="z-50 bg-white border border-[#EAEAEA] rounded-xl shadow-xl overflow-hidden text-[#202020] animate-in fade-in zoom-in-95 duration-150 select-none text-xs"
    >
      {/* Header */}
      <div className="h-10 px-3.5 border-b border-[#F0F0F0] flex items-center justify-between bg-[#FAFAFA]">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-md bg-indigo-50 flex items-center justify-center text-indigo-600">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <span className="font-semibold text-xs text-[#202020]">
            AI Writing Assistant
          </span>
        </div>
        <button
          onClick={onClose}
          className="text-[#888888] hover:text-[#202020] p-1 rounded hover:bg-[#EAEAEA] transition-colors"
          title="Close (Esc)"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Body */}
      <div className="p-3 space-y-3">
        {/* Source Text Snippet */}
        <div className="px-2.5 py-1.5 bg-[#FAFAFA] border border-[#EAEAEA] rounded-md text-[11px] text-[#555555]">
          <span className="font-medium text-[#777777] block text-[10px] uppercase tracking-wider mb-0.5">
            Original Text
          </span>
          <p className="line-clamp-2 italic">
            {cleanInitialText || '(Empty block)'}
          </p>
        </div>

        {/* Error Notice */}
        {errorMessage && (
          <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-md text-xs text-rose-700 flex items-start gap-2">
            <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <div className="flex-1 text-[11px]">{errorMessage}</div>
          </div>
        )}

        {/* STATE 1: Loading Indicator */}
        {isLoading && (
          <div className="py-6 flex flex-col items-center justify-center space-y-2.5 text-center">
            <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center">
              <RotateCw className="w-4 h-4 text-indigo-600 animate-spin" />
            </div>
            <div>
              <p className="text-xs font-medium text-[#202020]">
                {activeOptionMeta ? activeOptionMeta.title : 'Generating'}...
              </p>
              <p className="text-[11px] text-[#777777] mt-0.5">
                Gemini is synthesizing high-clarity suggestions
              </p>
            </div>
          </div>
        )}

        {/* STATE 2: Review Generated Result with Apply & Cancel */}
        {!isLoading && generatedText !== null && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold text-indigo-600 uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                <span>Result: {activeOptionMeta?.title || 'Enhanced Text'}</span>
              </span>
              <button
                onClick={() => selectedAction && handleSelectAction(selectedAction)}
                className="text-[11px] text-[#777777] hover:text-[#202020] flex items-center gap-1 hover:underline"
                title="Regenerate with Gemini"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Retry</span>
              </button>
            </div>

            {/* Editable or Scrollable Result Card */}
            <div className="relative">
              <textarea
                value={generatedText}
                onChange={(e) => setGeneratedText(e.target.value)}
                rows={5}
                className="w-full bg-[#FAFAFA] border border-[#EAEAEA] rounded-md p-2.5 text-xs text-[#202020] leading-relaxed focus:outline-none focus:border-[#202020] resize-y"
                placeholder="Generated text will appear here..."
              />
            </div>

            {/* Actions: Apply & Cancel */}
            <div className="flex items-center justify-between pt-1 gap-2 border-t border-[#F0F0F0]">
              <button
                type="button"
                onClick={() => {
                  setGeneratedText(null);
                  setSelectedAction(null);
                }}
                className="text-[11px] text-[#777777] hover:text-[#202020] hover:underline"
              >
                ← Back to options
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-3 py-1.5 border border-[#EAEAEA] hover:bg-[#FAFAFA] text-[#555555] hover:text-[#202020] rounded-md text-xs font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleApply}
                  className="px-3.5 py-1.5 bg-[#202020] hover:bg-[#333333] text-white rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 shadow-xs"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Apply Changes</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STATE 3: Default 4 Contextual Actions Menu */}
        {!isLoading && generatedText === null && (
          <div className="space-y-1">
            <div className="px-1 py-0.5 text-[10px] font-semibold text-[#888888] uppercase tracking-wider">
              Choose an AI Action
            </div>
            {ACTION_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              return (
                <button
                  key={opt.id}
                  onClick={() => handleSelectAction(opt.id)}
                  className="w-full text-left p-2.5 rounded-lg hover:bg-[#F5F5F5] transition-colors border border-transparent hover:border-[#EAEAEA] flex items-start gap-2.5 group cursor-pointer"
                >
                  <div className="w-6 h-6 rounded-md bg-[#FAFAFA] border border-[#EAEAEA] group-hover:bg-white group-hover:border-[#CCCCCC] flex items-center justify-center shrink-0 mt-0.5 text-[#555555] group-hover:text-indigo-600 transition-colors">
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-xs text-[#202020] group-hover:text-indigo-600 transition-colors">
                        {opt.title}
                      </p>
                      <ArrowRight className="w-3 h-3 text-[#CCCCCC] group-hover:text-[#202020] transition-colors" />
                    </div>
                    <p className="text-[11px] text-[#777777] leading-snug mt-0.5">
                      {opt.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
