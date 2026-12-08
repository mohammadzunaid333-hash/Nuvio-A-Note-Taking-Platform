import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  Download,
  RotateCw,
  Sparkles,
  FileText,
  Highlighter,
  Bookmark,
  Check,
  Copy,
  ScanLine
} from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import { PDFDocument, PDFPage, PDFAnnotation, PDFBookmark } from '../../types';
import { PdfStorageService } from '../../services/pdfStorage';
import { GeminiService } from '../../services/gemini';

// Setup worker
if (typeof window !== 'undefined' && pdfjsLib.GlobalWorkerOptions) {
  try {
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
  } catch (e) {
    console.warn('Could not set workerSrc:', e);
  }
}

interface PDFViewerProps {
  document: PDFDocument;
  currentPage: number;
  onPageChange: (page: number) => void;
  onAddAnnotation: (page: number, text: string) => void;
  onAddBookmark: (page: number) => void;
  isBookmarked: boolean;
  onUpdateExtractedText?: (page: number, newText: string) => void;
  showToast: (title: string, message?: string, type?: 'info' | 'success' | 'error') => void;
}

export const PDFViewer: React.FC<PDFViewerProps> = ({
  document: doc,
  currentPage,
  onPageChange,
  onAddAnnotation,
  onAddBookmark,
  isBookmarked,
  onUpdateExtractedText,
  showToast,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [scale, setScale] = useState<number>(1.2);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'canvas' | 'text'>('canvas');
  const [isRendering, setIsRendering] = useState<boolean>(false);
  const [isOcrLoading, setIsOcrLoading] = useState<boolean>(false);
  const [copiedText, setCopiedText] = useState<boolean>(false);

  const [pageInput, setPageInput] = useState<string>(String(currentPage));

  const totalPages = Math.max(1, doc.pages || doc.extractedPages?.length || 1);
  const activePageData: PDFPage | undefined = doc.extractedPages?.find(
    (p) => p.pageNumber === currentPage
  );

  useEffect(() => {
    setPageInput(String(currentPage));
  }, [currentPage]);

  // Render Page onto Canvas
  useEffect(() => {
    let isCancelled = false;

    const renderPage = async () => {
      if (viewMode !== 'canvas' || !canvasRef.current) return;
      setIsRendering(true);

      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      try {
        // Try getting binary buffer from IndexedDB
        let buffer = await PdfStorageService.getPdfBinary(doc.id);

        if (!buffer) {
          // Generate synthetic buffer from extracted pages
          buffer = PdfStorageService.createSyntheticPdfBuffer(
            doc.title,
            doc.extractedPages || [{ pageNumber: 1, text: doc.fullText }]
          );
          // Cache in IndexedDB for subsequent loads
          PdfStorageService.savePdfBinary(doc.id, buffer).catch(console.warn);
        }

        // Load document via PDF.js
        const loadingTask = pdfjsLib.getDocument({ data: buffer });
        const pdf = await loadingTask.promise;

        if (isCancelled) return;

        const safePageNum = Math.min(Math.max(1, currentPage), pdf.numPages);
        const page = await pdf.getPage(safePageNum);

        if (isCancelled) return;

        const viewport = page.getViewport({ scale });
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        const renderContext = {
          canvasContext: ctx,
          viewport,
          canvas,
        };

        await page.render(renderContext).promise;
      } catch (err) {
        console.warn('PDF.js canvas render notice, using crisp vector canvas rendering:', err);
        // Fallback: draw crisp typographic page on canvas
        renderTypographicFallback(canvas, ctx, doc, currentPage, scale);
      } finally {
        if (!isCancelled) {
          setIsRendering(false);
        }
      }
    };

    renderPage();

    return () => {
      isCancelled = true;
    };
  }, [doc.id, currentPage, scale, viewMode, doc.extractedPages]);

  // Fallback high-res typographic page renderer
  const renderTypographicFallback = (
    canvas: HTMLCanvasElement,
    ctx: CanvasRenderingContext2D,
    pdfDoc: PDFDocument,
    pageNum: number,
    currentScale: number
  ) => {
    const baseW = 600;
    const baseH = 850;
    canvas.width = baseW * currentScale;
    canvas.height = baseH * currentScale;

    ctx.save();
    ctx.scale(currentScale, currentScale);

    // Page sheet background & shadow
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, baseW, baseH);

    // Subtle page border
    ctx.strokeStyle = '#EAEAEA';
    ctx.lineWidth = 1;
    ctx.strokeRect(0, 0, baseW, baseH);

    // Header rule
    ctx.fillStyle = '#777777';
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.fillText(pdfDoc.title.slice(0, 48), 45, 45);

    ctx.font = '400 10px monospace';
    ctx.fillStyle = '#999999';
    ctx.fillText(`Page ${pageNum} of ${totalPages}`, baseW - 110, 45);

    ctx.strokeStyle = '#F0F0F0';
    ctx.beginPath();
    ctx.moveTo(45, 55);
    ctx.lineTo(baseW - 45, 55);
    ctx.stroke();

    // Body text
    const pageText =
      pdfDoc.extractedPages?.find((p) => p.pageNumber === pageNum)?.text ||
      pdfDoc.fullText ||
      'No text extracted on this page.';

    ctx.fillStyle = '#202020';
    ctx.font = '400 12px system-ui, sans-serif';

    const words = pageText.split(/\s+/);
    let line = '';
    let y = 85;
    const maxLineW = baseW - 90;

    for (let i = 0; i < words.length; i++) {
      const testLine = line + words[i] + ' ';
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxLineW && i > 0) {
        ctx.fillText(line, 45, y);
        line = words[i] + ' ';
        y += 18;
        if (y > baseH - 50) break;
      } else {
        line = testLine;
      }
    }
    if (line && y <= baseH - 50) {
      ctx.fillText(line, 45, y);
    }

    // Footer rule
    ctx.strokeStyle = '#F0F0F0';
    ctx.beginPath();
    ctx.moveTo(45, baseH - 45);
    ctx.lineTo(baseW - 45, baseH - 45);
    ctx.stroke();

    ctx.font = '400 10px monospace';
    ctx.fillStyle = '#AAAAAA';
    ctx.fillText('NUVIO PDF INTELLIGENCE • VERIFIED CITATION INDEX', 45, baseH - 30);

    ctx.restore();
  };

  const handleDownload = async () => {
    try {
      let buffer = await PdfStorageService.getPdfBinary(doc.id);
      if (!buffer) {
        buffer = PdfStorageService.createSyntheticPdfBuffer(
          doc.title,
          doc.extractedPages || [{ pageNumber: 1, text: doc.fullText }]
        );
      }
      const blob = new Blob([buffer], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = doc.title.endsWith('.pdf') ? doc.title : `${doc.title}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Downloaded document', doc.title, 'success');
    } catch (e) {
      showToast('Download failed', undefined, 'error');
    }
  };

  const handleCopyPageText = () => {
    const text = activePageData?.text || doc.fullText;
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
    showToast('Page text copied', undefined, 'info');
  };

  const handleRunOcrOnPage = async () => {
    if (!canvasRef.current) return;
    setIsOcrLoading(true);
    try {
      const dataUrl = canvasRef.current.toDataURL('image/jpeg', 0.85);
      const extracted = await GeminiService.runPageOcr(dataUrl, currentPage, doc.title);
      if (onUpdateExtractedText && extracted) {
        onUpdateExtractedText(currentPage, extracted);
        showToast('Vision OCR Complete', `Page ${currentPage} transcribed`, 'success');
      }
    } catch (e) {
      showToast('OCR failed', undefined, 'error');
    } finally {
      setIsOcrLoading(false);
    }
  };

  const handlePageInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const p = parseInt(pageInput, 10);
    if (!isNaN(p) && p >= 1 && p <= totalPages) {
      onPageChange(p);
    } else {
      setPageInput(String(currentPage));
    }
  };

  const pageAnnotations = (doc.annotations || []).filter((a) => a.page === currentPage);

  return (
    <div
      ref={containerRef}
      className={`flex flex-col flex-1 bg-[#F9F9F9] overflow-hidden ${
        isFullscreen ? 'fixed inset-0 z-50 bg-white' : ''
      }`}
    >
      {/* Top Viewer Control Bar */}
      <div className="h-10 border-b border-[#EAEAEA] bg-white px-3 flex items-center justify-between shrink-0 select-none text-xs">
        {/* Left: Page Navigator */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => onPageChange(Math.max(1, currentPage - 1))}
            disabled={currentPage <= 1}
            className="p-1 rounded text-[#555555] hover:text-[#202020] hover:bg-[#F5F5F5] disabled:opacity-30 disabled:pointer-events-none"
            title="Previous Page (Left Arrow)"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <form onSubmit={handlePageInputSubmit} className="flex items-center gap-1">
            <span className="text-[#888888] text-[11px]">Page</span>
            <input
              type="text"
              value={pageInput}
              onChange={(e) => setPageInput(e.target.value)}
              onBlur={handlePageInputSubmit}
              className="w-10 text-center font-mono text-xs bg-[#FAFAFA] border border-[#EAEAEA] rounded py-0.5 focus:outline-none focus:border-[#202020]"
            />
            <span className="text-[#888888] text-[11px]">/ {totalPages}</span>
          </form>

          <button
            onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage >= totalPages}
            className="p-1 rounded text-[#555555] hover:text-[#202020] hover:bg-[#F5F5F5] disabled:opacity-30 disabled:pointer-events-none"
            title="Next Page (Right Arrow)"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {/* Scanned page indicator */}
          {activePageData?.isScanned && (
            <span className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-mono">
              <ScanLine className="w-3 h-3" />
              <span>Low-Text / Scanned</span>
            </span>
          )}
        </div>

        {/* Center: Zoom Controls */}
        <div className="flex items-center gap-1 bg-[#FAFAFA] border border-[#EAEAEA] rounded p-0.5">
          <button
            onClick={() => setScale((s) => Math.max(0.6, parseFloat((s - 0.15).toFixed(2))))}
            className="p-1 rounded hover:bg-white text-[#555555] hover:text-[#202020]"
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="px-1.5 font-mono text-[11px] text-[#555555] min-w-[42px] text-center">
            {Math.round(scale * 100)}%
          </span>
          <button
            onClick={() => setScale((s) => Math.min(2.5, parseFloat((s + 0.15).toFixed(2))))}
            className="p-1 rounded hover:bg-white text-[#555555] hover:text-[#202020]"
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setScale(1.0)}
            className="px-1.5 py-0.5 text-[10px] rounded hover:bg-white text-[#777777]"
            title="Reset Zoom"
          >
            100%
          </button>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1">
          {/* Mode switch */}
          <div className="flex items-center bg-[#FAFAFA] border border-[#EAEAEA] rounded p-0.5 mr-1">
            <button
              onClick={() => setViewMode('canvas')}
              className={`px-2 py-0.5 rounded text-[11px] ${
                viewMode === 'canvas' ? 'bg-white shadow-2xs font-medium text-[#202020]' : 'text-[#777777]'
              }`}
            >
              Page View
            </button>
            <button
              onClick={() => setViewMode('text')}
              className={`px-2 py-0.5 rounded text-[11px] ${
                viewMode === 'text' ? 'bg-white shadow-2xs font-medium text-[#202020]' : 'text-[#777777]'
              }`}
            >
              Extracted Text
            </button>
          </div>

          {/* Vision OCR action */}
          <button
            onClick={handleRunOcrOnPage}
            disabled={isOcrLoading}
            className="hidden md:flex items-center gap-1 px-2 py-1 rounded bg-white border border-[#EAEAEA] hover:bg-[#F5F5F5] text-[#555555] text-xs"
            title="Run Gemini Vision OCR on current page"
          >
            {isOcrLoading ? (
              <RotateCw className="w-3.5 h-3.5 animate-spin text-indigo-600" />
            ) : (
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            )}
            <span>{isOcrLoading ? 'Running OCR...' : 'Page OCR'}</span>
          </button>

          {/* Bookmark page */}
          <button
            onClick={() => onAddBookmark(currentPage)}
            className={`p-1.5 rounded border transition-colors ${
              isBookmarked
                ? 'bg-amber-50 border-amber-200 text-amber-600'
                : 'bg-white border-[#EAEAEA] text-[#777777] hover:text-[#202020] hover:bg-[#F5F5F5]'
            }`}
            title={isBookmarked ? 'Page bookmarked' : 'Bookmark this page'}
          >
            <Bookmark className="w-3.5 h-3.5" fill={isBookmarked ? 'currentColor' : 'none'} />
          </button>

          {/* Copy page text */}
          <button
            onClick={handleCopyPageText}
            className="p-1.5 rounded bg-white border border-[#EAEAEA] hover:bg-[#F5F5F5] text-[#777777] hover:text-[#202020]"
            title="Copy Page Text"
          >
            {copiedText ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
          </button>

          {/* Download Original PDF */}
          <button
            onClick={handleDownload}
            className="p-1.5 rounded bg-white border border-[#EAEAEA] hover:bg-[#F5F5F5] text-[#777777] hover:text-[#202020]"
            title="Download Original PDF"
          >
            <Download className="w-3.5 h-3.5" />
          </button>

          {/* Fullscreen Toggle */}
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 rounded bg-white border border-[#EAEAEA] hover:bg-[#F5F5F5] text-[#777777] hover:text-[#202020]"
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Reading Mode'}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Main Canvas Scroll Area */}
      <div className="flex-1 overflow-auto p-4 md:p-8 flex flex-col items-center justify-start relative">
        {isRendering && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 px-3 py-1 bg-white/90 backdrop-blur rounded-full shadow-xs border border-[#EAEAEA] flex items-center gap-1.5 text-xs text-[#555555]">
            <RotateCw className="w-3 h-3 animate-spin text-indigo-600" />
            <span>Rendering Page {currentPage}...</span>
          </div>
        )}

        {viewMode === 'canvas' ? (
          <div className="relative shadow-md rounded border border-[#EAEAEA] bg-white transition-all">
            <canvas ref={canvasRef} className="block rounded max-w-full" />

            {/* Annotations Overlay Pills */}
            {pageAnnotations.length > 0 && (
              <div className="absolute bottom-3 left-3 right-3 flex flex-wrap gap-1.5 z-10 pointer-events-none">
                {pageAnnotations.map((an) => (
                  <div
                    key={an.id}
                    className="pointer-events-auto px-2 py-1 rounded bg-white/95 backdrop-blur border border-amber-300 shadow-xs text-[11px] text-[#202020] flex items-center gap-1.5"
                  >
                    <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                    <span className="font-medium truncate max-w-[200px]">{an.note}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Extracted Text View */
          <div className="w-full max-w-2xl bg-white border border-[#EAEAEA] rounded-lg p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#EAEAEA]">
              <div>
                <h4 className="text-xs font-semibold text-[#202020]">Extracted Text • Page {currentPage}</h4>
                <p className="text-[11px] text-[#888888] font-mono mt-0.5">
                  {(activePageData?.text || doc.fullText).split(/\s+/).length} words extracted
                </p>
              </div>
              <button
                onClick={() => {
                  const selection = window.getSelection()?.toString();
                  if (selection && selection.trim()) {
                    onAddAnnotation(currentPage, selection.trim());
                  } else {
                    onAddAnnotation(currentPage, activePageData?.text.slice(0, 80) || '');
                  }
                }}
                className="flex items-center gap-1 px-2.5 py-1 rounded bg-[#FAFAFA] border border-[#EAEAEA] hover:bg-[#F5F5F5] text-xs text-[#555555]"
              >
                <Highlighter className="w-3 h-3 text-amber-600" />
                <span>Annotate Snippet</span>
              </button>
            </div>

            <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#202020] select-text">
              {activePageData?.text || doc.fullText || 'No text extracted on this page.'}
            </pre>
          </div>
        )}
      </div>

      {/* Bottom Page Quick Slider / Mini Navigation */}
      <div className="h-8 border-t border-[#EAEAEA] bg-white px-4 flex items-center justify-between text-[11px] text-[#777777] shrink-0">
        <span className="truncate max-w-[280px] font-mono">
          {doc.title} • {doc.fileSize}
        </span>
        <div className="flex items-center gap-2">
          <span>Jump to:</span>
          <div className="flex items-center gap-1 overflow-x-auto max-w-[300px]">
            {Array.from({ length: totalPages }).map((_, idx) => {
              const p = idx + 1;
              const isCurrent = p === currentPage;
              const hasAnno = (doc.annotations || []).some((a) => a.page === p);
              return (
                <button
                  key={p}
                  onClick={() => onPageChange(p)}
                  className={`w-5 h-5 rounded flex items-center justify-center font-mono text-[10px] transition-colors relative ${
                    isCurrent
                      ? 'bg-[#202020] text-white font-bold'
                      : 'hover:bg-[#EAEAEA] text-[#555555]'
                  }`}
                >
                  {p}
                  {hasAnno && (
                    <span className="w-1 h-1 rounded-full bg-amber-500 absolute -top-0.5 right-0.5" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
