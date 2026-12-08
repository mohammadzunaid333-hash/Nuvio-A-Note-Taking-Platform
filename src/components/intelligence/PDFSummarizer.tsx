import React, { useState } from 'react';
import {
  Sparkles,
  FileText,
  RotateCw,
  Plus,
  Check,
  ListOrdered,
  FileSpreadsheet,
  GraduationCap,
  Briefcase,
  Layers,
  Copy
} from 'lucide-react';
import { PDFDocument } from '../../types';
import { GeminiService } from '../../services/gemini';
import { useApp } from '../../context/AppContext';

interface PDFSummarizerProps {
  document: PDFDocument;
  onJumpToPage: (page: number) => void;
  showToast: (title: string, message?: string, type?: 'info' | 'success' | 'error') => void;
}

type SummaryMode = 'short' | 'detailed' | 'chapter' | 'points' | 'executive' | 'exam';

export const PDFSummarizer: React.FC<PDFSummarizerProps> = ({
  document: doc,
  onJumpToPage,
  showToast,
}) => {
  const { createDocument } = useApp();

  const [activeMode, setActiveMode] = useState<SummaryMode>('detailed');
  const [summaryText, setSummaryText] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [savedAsNote, setSavedAsNote] = useState<boolean>(false);

  const summaryModes: {
    id: SummaryMode;
    label: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: 'short',
      label: 'Short Summary',
      description: 'Quick 2-3 paragraph brief highlighting the core hypothesis and primary outcomes.',
      icon: FileText,
    },
    {
      id: 'detailed',
      label: 'Detailed Summary',
      description: 'Comprehensive section-by-section breakdown with architectural findings and results.',
      icon: Layers,
    },
    {
      id: 'chapter',
      label: 'Chapter / Page-wise',
      description: 'Chronological page-by-page roadmap outlining the sequential flow of ideas.',
      icon: ListOrdered,
    },
    {
      id: 'points',
      label: 'Important Points',
      description: 'Top 10 essential takeaways, quantitative benchmarks, and critical metrics.',
      icon: FileSpreadsheet,
    },
    {
      id: 'executive',
      label: 'Executive Briefing',
      description: 'Strategic analysis with problem statement, system proposal, risk factors, and actions.',
      icon: Briefcase,
    },
    {
      id: 'exam',
      label: 'Exam-Oriented Guide',
      description: 'High-yield revision notes with core principles, formulas, definitions, and likely questions.',
      icon: GraduationCap,
    },
  ];

  const handleGenerateSummary = async (mode = activeMode) => {
    setIsLoading(true);
    setSavedAsNote(false);
    try {
      const pagesToUse =
        doc.extractedPages && doc.extractedPages.length > 0
          ? doc.extractedPages
          : [{ pageNumber: 1, text: doc.fullText }];

      const result = await GeminiService.summarizePdf(mode, pagesToUse, doc.title);
      setSummaryText(result);
      showToast('Summary Generated', `${mode.toUpperCase()} mode complete`, 'success');
    } catch (e) {
      showToast('Summarization failed', undefined, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveAsNote = () => {
    if (!summaryText) return;

    // Convert markdown summary to Nuvio Document blocks
    const lines = summaryText.split('\n');
    const blocks = lines.map((line) => {
      if (line.startsWith('# ')) {
        return { id: 'b_' + Math.random(), type: 'h1' as const, content: line.replace('# ', '') };
      }
      if (line.startsWith('## ')) {
        return { id: 'b_' + Math.random(), type: 'h2' as const, content: line.replace('## ', '') };
      }
      if (line.startsWith('### ')) {
        return { id: 'b_' + Math.random(), type: 'h3' as const, content: line.replace('### ', '') };
      }
      if (line.startsWith('• ') || line.startsWith('- ')) {
        return { id: 'b_' + Math.random(), type: 'bullet' as const, content: line.replace(/^[•\-]\s*/, '') };
      }
      if (/^\d+\.\s*/.test(line)) {
        return { id: 'b_' + Math.random(), type: 'numbered' as const, content: line.replace(/^\d+\.\s*/, '') };
      }
      return { id: 'b_' + Math.random(), type: 'p' as const, content: line || ' ' };
    });

    const newDocTitle = `Summary: ${doc.title.replace(/\.pdf$/i, '')} (${activeMode})`;

    createDocument(undefined, newDocTitle, blocks);
    setSavedAsNote(true);
    showToast('Saved to NUVIO Notes', 'Created in workspace documents', 'success');
  };

  const handleCopySummary = () => {
    if (!summaryText) return;
    navigator.clipboard.writeText(summaryText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    showToast('Copied to clipboard', undefined, 'info');
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-white text-[#202020] overflow-hidden select-none text-xs">
      {/* Top Mode Selector Tabs */}
      <div className="h-10 border-b border-[#EAEAEA] bg-[#FAFAFA] px-3 flex items-center gap-1.5 overflow-x-auto shrink-0">
        {summaryModes.map((m) => {
          const Icon = m.icon;
          const isSelected = activeMode === m.id;
          return (
            <button
              key={m.id}
              onClick={() => {
                setActiveMode(m.id);
                handleGenerateSummary(m.id);
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs transition-colors shrink-0 ${
                isSelected
                  ? 'bg-white font-medium text-[#202020] shadow-2xs border border-[#EAEAEA]'
                  : 'text-[#666666] hover:text-[#202020] hover:bg-[#F0F0F0]'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-indigo-600' : 'text-[#888888]'}`} />
              <span>{m.label}</span>
            </button>
          );
        })}
      </div>

      {/* Action / Trigger Bar */}
      <div className="p-3 border-b border-[#EAEAEA] bg-white flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleGenerateSummary()}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#202020] hover:bg-[#333333] text-white text-xs font-medium disabled:opacity-40"
          >
            {isLoading ? (
              <RotateCw className="w-3.5 h-3.5 animate-spin text-indigo-400" />
            ) : (
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            )}
            <span>{isLoading ? 'Generating Summary...' : 'Regenerate Summary'}</span>
          </button>

          <span className="text-[11px] text-[#888888] hidden sm:inline">
            Grounded across {doc.pages || doc.extractedPages?.length || 1} pages
          </span>
        </div>

        {summaryText && (
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleCopySummary}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded bg-white border border-[#EAEAEA] hover:bg-[#F5F5F5] text-xs text-[#555555]"
              title="Copy to clipboard"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>

            <button
              onClick={handleSaveAsNote}
              disabled={savedAsNote}
              className={`flex items-center gap-1 px-3 py-1.5 rounded text-xs font-medium border transition-colors ${
                savedAsNote
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-white hover:bg-[#F5F5F5] text-[#202020] border-[#EAEAEA]'
              }`}
              title="Save as permanent note in NUVIO workspace"
            >
              {savedAsNote ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5 text-indigo-600" />}
              <span>{savedAsNote ? 'Saved to Notes' : 'Save as Note'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Summary Content Body */}
      <div className="flex-1 overflow-y-auto p-6 max-w-3xl mx-auto w-full">
        {isLoading ? (
          <div className="py-20 flex flex-col items-center justify-center text-center space-y-3">
            <RotateCw className="w-6 h-6 animate-spin text-indigo-600" />
            <p className="text-xs font-medium text-[#202020]">Synthesizing {activeMode.toUpperCase()} summary...</p>
            <p className="text-[11px] text-[#888888]">Reading page-level context and validating citations</p>
          </div>
        ) : summaryText ? (
          <div className="bg-white border border-[#EAEAEA] rounded-lg p-6 shadow-2xs space-y-4">
            <div className="pb-3 border-b border-[#EAEAEA] flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#202020]">
                  {doc.title.replace(/\.pdf$/i, '')}
                </h3>
                <p className="text-[11px] text-[#888888] font-mono mt-0.5 uppercase">
                  Mode: {activeMode.replace('_', ' ')} • Generated {new Date().toLocaleTimeString()}
                </p>
              </div>
            </div>

            <div className="prose prose-sm max-w-none text-xs leading-relaxed text-[#202020] whitespace-pre-wrap select-text">
              {summaryText.split(/(\[Page\s+\d+\])/gi).map((part, i) => {
                const match = part.match(/\[Page\s+(\d+)\]/i);
                if (match) {
                  const pNum = parseInt(match[1], 10);
                  return (
                    <button
                      key={i}
                      onClick={() => onJumpToPage(pNum)}
                      className="inline-flex items-center px-1.5 py-0.2 mx-0.5 rounded bg-indigo-50 border border-indigo-200 text-indigo-700 font-mono text-[10px] font-semibold hover:bg-indigo-100 transition-colors align-middle"
                    >
                      Page {pNum}
                    </button>
                  );
                }
                return part;
              })}
            </div>
          </div>
        ) : (
          <div className="py-20 flex flex-col items-center justify-center text-center space-y-3">
            <Sparkles className="w-8 h-8 text-indigo-500/60" />
            <h4 className="text-xs font-semibold text-[#202020]">No summary generated yet</h4>
            <p className="text-[11px] text-[#888888] max-w-sm">
              Select one of the 6 summary modes above and click "Regenerate Summary" to analyze the document.
            </p>
            <button
              onClick={() => handleGenerateSummary()}
              className="mt-2 px-4 py-2 bg-[#202020] text-white rounded text-xs font-medium hover:bg-[#333333]"
            >
              Generate Detailed Summary
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
