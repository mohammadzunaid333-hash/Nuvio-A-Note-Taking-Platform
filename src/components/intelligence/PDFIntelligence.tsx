import React, { useState, useRef, useEffect } from 'react';
import {
  FileSearch,
  Upload,
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
  Search,
  FileText,
  Sparkles,
  BookOpen,
  GraduationCap,
  Layers,
  Bookmark,
  Highlighter,
  Download,
  AlertCircle,
  RotateCw,
  FolderOpen
} from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import { useApp } from '../../context/AppContext';
import { PDFDocument, PDFPage, PDFChatMessage } from '../../types';
import { PDFViewer } from './PDFViewer';
import { PDFChat } from './PDFChat';
import { PDFSummarizer } from './PDFSummarizer';
import { PDFStudyAssistant } from './PDFStudyAssistant';
import { GeminiService } from '../../services/gemini';
import { PdfStorageService } from '../../services/pdfStorage';

type ActiveTab = 'viewer' | 'chat' | 'summarize' | 'study' | 'compare';

export const PDFIntelligence: React.FC = () => {
  const {
    pdfs,
    addPdf,
    updatePdf,
    deletePdf,
    addPdfAnnotation,
    deletePdfAnnotation,
    addPdfBookmark,
    deletePdfBookmark,
    addPdfChatMessage,
    clearPdfChatHistory,
    showToast,
  } = useApp();

  const [activePdfId, setActivePdfId] = useState<string>(pdfs[0]?.id || '');
  const activePdf = pdfs.find((p) => p.id === activePdfId) || pdfs[0];

  const [activeTab, setActiveTab] = useState<ActiveTab>('viewer');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Upload state
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadProgress, setUploadProgress] = useState<string>('');
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Rename modal / inline edit
  const [editingPdfId, setEditingPdfId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState<string>('');

  // Annotation Modal
  const [showAnnotationModal, setShowAnnotationModal] = useState<boolean>(false);
  const [annoText, setAnnoText] = useState<string>('');
  const [annoNote, setAnnoNote] = useState<string>('');
  const [annoColor, setAnnoColor] = useState<string>('#F59E0B');
  const [annoPage, setAnnoPage] = useState<number>(1);

  // Right sidebar toggle (Annotations & Bookmarks)
  const [showSideDrawer, setShowSideDrawer] = useState<boolean>(false);

  // Compare Tab state
  const [comparePdfId, setComparePdfId] = useState<string>(pdfs[1]?.id || pdfs[0]?.id || '');
  const [compareResult, setCompareResult] = useState<string>('');
  const [isComparing, setIsComparing] = useState<boolean>(false);

  // Ensure active page is within bounds when changing document
  useEffect(() => {
    setCurrentPage(1);
    setCompareResult('');
  }, [activePdfId]);

  // Handle PDF file parsing & text extraction
  const processPdfFile = async (file: File) => {
    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      showToast('Invalid File Type', 'Please upload a valid .pdf document', 'error');
      return;
    }

    if (file.size === 0) {
      showToast('Corrupted File', 'The selected PDF is empty (0 bytes)', 'error');
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      showToast('File Too Large', 'Maximum supported PDF size is 50 MB', 'error');
      return;
    }

    setIsUploading(true);
    setUploadProgress('Reading file binary (20%)...');

    try {
      const arrayBuffer = await file.arrayBuffer();

      setUploadProgress('Parsing PDF structures (50%)...');

      let numPages = 1;
      const extractedPages: PDFPage[] = [];

      try {
        const pdfDoc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        numPages = pdfDoc.numPages;

        for (let i = 1; i <= numPages; i++) {
          setUploadProgress(`Extracting text from page ${i} of ${numPages}...`);
          try {
            const page = await pdfDoc.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items
              .map((item: any) => ('str' in item ? item.str : ''))
              .join(' ')
              .replace(/\s+/g, ' ')
              .trim();

            extractedPages.push({
              pageNumber: i,
              text: pageText || `Page ${i} - Scanned image or non-selectable text.`,
              isScanned: pageText.length < 25,
            });
          } catch (pageErr) {
            extractedPages.push({
              pageNumber: i,
              text: `Page ${i} content could not be read directly.`,
              isScanned: true,
            });
          }
        }
      } catch (pdfErr) {
        console.warn('PDF.js structure parse notice:', pdfErr);
        // Fallback: create single page wrapper
        extractedPages.push({
          pageNumber: 1,
          text: `Document: ${file.name}\nSize: ${(file.size / 1024 / 1024).toFixed(2)} MB\nUploaded on ${new Date().toISOString()}`,
          isScanned: false,
        });
      }

      setUploadProgress('Saving to persistent storage (90%)...');

      const fullText = extractedPages.map((p) => `[Page ${p.pageNumber}]\n${p.text}`).join('\n\n');
      const docId = 'pdf_' + Date.now();
      const fileSizeStr = (file.size / 1024 / 1024).toFixed(1) + ' MB';

      const newPdf: PDFDocument = {
        id: docId,
        title: file.name,
        pages: numPages,
        fileSize: fileSizeStr,
        category: 'Uploaded Document',
        uploadDate: new Date().toISOString().split('T')[0],
        contentSnippet: extractedPages[0]?.text.slice(0, 200) || `Uploaded: ${file.name}`,
        fullText,
        extractedPages,
        annotations: [],
        bookmarks: [{ id: 'bm_' + Date.now(), page: 1, title: 'Introduction', createdAt: new Date().toISOString().split('T')[0] }],
        chatHistory: [
          {
            id: 'init_' + docId,
            role: 'assistant',
            content: `I have ingested "${file.name}" with ${numPages} pages and extracted ${fullText.split(/\s+/).length} words. You can now chat, generate summaries, or create study flashcards from this PDF!`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            followUps: ['Summarize this PDF', 'What are the main topics?', 'Generate 5 quiz questions'],
          },
        ],
        status: 'ready',
      };

      // Store in AppContext + IndexedDB
      addPdf(newPdf, arrayBuffer);
      setActivePdfId(docId);
      setCurrentPage(1);
      setActiveTab('viewer');
      showToast('PDF Ingested Successfully', `${file.name} ready for AI analysis`, 'success');
    } catch (err: any) {
      console.error('PDF upload error:', err);
      showToast('Upload Failed', err.message || 'Could not parse the PDF file', 'error');
    } finally {
      setIsUploading(false);
      setUploadProgress('');
    }
  };

  const handleMultipleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    for (let i = 0; i < files.length; i++) {
      await processPdfFile(files[i]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await handleMultipleFiles(e.dataTransfer.files);
    }
  };

  const handleStartRename = (pdf: PDFDocument, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingPdfId(pdf.id);
    setEditTitle(pdf.title);
  };

  const handleSaveRename = (pdfId: string) => {
    if (editTitle.trim()) {
      updatePdf(pdfId, { title: editTitle.trim() });
      showToast('Document Renamed', editTitle.trim(), 'info');
    }
    setEditingPdfId(null);
  };

  const handleDeleteWithConfirm = (pdfId: string, title: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete "${title}"?`)) {
      deletePdf(pdfId);
      if (activePdfId === pdfId) {
        const remaining = pdfs.filter((p) => p.id !== pdfId);
        if (remaining.length > 0) {
          setActivePdfId(remaining[0].id);
        }
      }
    }
  };

  const handleAddAnnotationSubmit = () => {
    if (!annoNote.trim() || !activePdf) return;
    addPdfAnnotation(activePdf.id, annoText.trim() || 'Selected passage', annoNote.trim(), annoColor, annoPage);
    setShowAnnotationModal(false);
    setAnnoText('');
    setAnnoNote('');
  };

  const handleCompareRun = async () => {
    if (!activePdf) return;
    const secondDoc = pdfs.find((p) => p.id === comparePdfId);
    if (!secondDoc) return;

    setIsComparing(true);
    try {
      const comparison = await GeminiService.comparePdfs(
        { title: activePdf.title, text: activePdf.fullText },
        { title: secondDoc.title, text: secondDoc.fullText }
      );
      setCompareResult(comparison);
      showToast('Comparison Complete', `${activePdf.title} vs ${secondDoc.title}`, 'success');
    } catch (e) {
      showToast('Comparison failed', undefined, 'error');
    } finally {
      setIsComparing(false);
    }
  };

  const filteredPdfs = pdfs.filter(
    (p) =>
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.fullText.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const isCurrentPageBookmarked =
    Boolean(activePdf?.bookmarks?.some((b) => b.page === currentPage));

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`flex-1 flex flex-col md:flex-row h-full bg-white text-[#202020] overflow-hidden select-none relative ${
        isDragOver ? 'ring-2 ring-indigo-500 ring-inset' : ''
      }`}
    >
      {/* Drag Over Overlay */}
      {isDragOver && (
        <div className="absolute inset-0 z-50 bg-indigo-50/90 backdrop-blur-xs flex flex-col items-center justify-center p-8 text-center pointer-events-none">
          <Upload className="w-12 h-12 text-indigo-600 animate-bounce mb-3" />
          <h3 className="text-base font-bold text-[#202020]">Drop PDF here to ingest</h3>
          <p className="text-xs text-[#666666] mt-1">Multi-page parsing, OCR, and AI indexing will begin immediately.</p>
        </div>
      )}

      {/* Upload Progress Banner */}
      {isUploading && (
        <div className="absolute top-0 left-0 right-0 z-40 bg-indigo-600 text-white px-4 py-2 text-xs flex items-center justify-between shadow-md">
          <div className="flex items-center gap-2">
            <RotateCw className="w-3.5 h-3.5 animate-spin" />
            <span>{uploadProgress || 'Processing PDF...'}</span>
          </div>
          <span className="text-[10px] font-mono opacity-80">Do not refresh</span>
        </div>
      )}

      {/* Left Sidebar: Document Library */}
      <div className="w-full md:w-64 border-r border-[#EAEAEA] bg-[#FAFAFA] flex flex-col shrink-0">
        {/* Header */}
        <div className="h-10 border-b border-[#EAEAEA] px-3 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#202020]">
            <FolderOpen className="w-3.5 h-3.5 text-[#777777]" />
            <span>PDF Library ({pdfs.length})</span>
          </div>

          <label
            className="p-1 rounded text-[#555555] hover:text-[#202020] hover:bg-[#EAEAEA] cursor-pointer flex items-center gap-1 text-[11px]"
            title="Upload PDF from computer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Upload</span>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              multiple
              onChange={(e) => handleMultipleFiles(e.target.files)}
              className="hidden"
            />
          </label>
        </div>

        {/* Search Documents */}
        <div className="p-2 border-b border-[#EAEAEA] bg-white">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#999999] absolute left-2.5 top-2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search documents..."
              className="w-full bg-[#FAFAFA] border border-[#EAEAEA] rounded pl-8 pr-2.5 py-1 text-xs text-[#202020] placeholder-[#999999] focus:outline-none focus:border-[#777777]"
            />
          </div>
        </div>

        {/* Documents List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {filteredPdfs.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#888888] px-3 space-y-2">
              <p>No documents found.</p>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1 rounded bg-white border border-[#EAEAEA] hover:bg-[#F5F5F5] text-[11px] text-[#555555]"
              >
                Upload First PDF
              </button>
            </div>
          ) : (
            filteredPdfs.map((pdf) => {
              const isSelected = pdf.id === activePdf?.id;
              const isEditing = editingPdfId === pdf.id;

              return (
                <div
                  key={pdf.id}
                  onClick={() => {
                    setActivePdfId(pdf.id);
                    setCurrentPage(1);
                  }}
                  className={`group relative p-2.5 rounded-md cursor-pointer transition-colors border ${
                    isSelected
                      ? 'bg-white border-[#EAEAEA] shadow-2xs text-[#202020]'
                      : 'border-transparent hover:bg-[#F5F5F5] text-[#555555]'
                  }`}
                >
                  {isEditing ? (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="flex items-center gap-1"
                    >
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSaveRename(pdf.id);
                          if (e.key === 'Escape') setEditingPdfId(null);
                        }}
                        autoFocus
                        className="w-full bg-white border border-[#202020] rounded px-1.5 py-0.5 text-xs text-[#202020]"
                      />
                      <button
                        onClick={() => handleSaveRename(pdf.id)}
                        className="p-1 text-emerald-600 hover:bg-emerald-50 rounded"
                      >
                        <Check className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => setEditingPdfId(null)}
                        className="p-1 text-[#777777] hover:bg-[#EAEAEA] rounded"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-1">
                        <p className="truncate text-xs font-medium leading-snug">
                          {pdf.title}
                        </p>

                        {/* Hover actions */}
                        <div className="hidden group-hover:flex items-center gap-0.5 shrink-0">
                          <button
                            onClick={(e) => handleStartRename(pdf, e)}
                            className="p-1 rounded text-[#777777] hover:text-[#202020] hover:bg-[#EAEAEA]"
                            title="Rename document"
                          >
                            <Edit2 className="w-3 h-3" />
                          </button>
                          <button
                            onClick={(e) => handleDeleteWithConfirm(pdf.id, pdf.title, e)}
                            className="p-1 rounded text-[#777777] hover:text-rose-600 hover:bg-rose-50"
                            title="Delete document"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-[#888888] font-mono mt-1">
                        <span>
                          {pdf.pages || pdf.extractedPages?.length || 1} Pages • {pdf.fileSize}
                        </span>
                        {pdf.annotations && pdf.annotations.length > 0 && (
                          <span className="text-amber-600">
                            ★ {pdf.annotations.length}
                          </span>
                        )}
                      </div>
                    </>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Drag Drop Hint Footer */}
        <div className="p-3 border-t border-[#EAEAEA] bg-white text-[11px] text-[#888888] flex items-center justify-between">
          <span>Drop PDFs anywhere</span>
          <span className="font-mono text-[10px]">Max 50MB</span>
        </div>
      </div>

      {/* Main Center Area */}
      <div className="flex-1 flex flex-col overflow-hidden bg-white">
        {!activePdf ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
            <FileText className="w-10 h-10 text-[#CCCCCC]" />
            <h3 className="text-sm font-semibold text-[#202020]">No Document Selected</h3>
            <p className="text-xs text-[#777777] max-w-sm">
              Upload a PDF from your computer or select a document from the library on the left.
            </p>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 rounded bg-[#202020] text-white text-xs font-medium hover:bg-[#333333]"
            >
              Upload PDF
            </button>
          </div>
        ) : (
          <>
            {/* Top Workspace Navigation Tabs */}
            <div className="h-10 border-b border-[#EAEAEA] px-4 flex items-center justify-between shrink-0 bg-white select-none">
              <div className="flex items-center gap-1">
                {[
                  { id: 'viewer' as const, label: 'Document Viewer', icon: FileText },
                  { id: 'chat' as const, label: 'Chat with PDF', icon: Sparkles },
                  { id: 'summarize' as const, label: 'Summarize', icon: BookOpen },
                  { id: 'study' as const, label: 'Study Assistant', icon: GraduationCap },
                  { id: 'compare' as const, label: 'Compare Documents', icon: Layers },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const isSelected = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs transition-colors ${
                        isSelected
                          ? 'bg-[#FAFAFA] font-semibold text-[#202020] border border-[#EAEAEA]'
                          : 'text-[#666666] hover:text-[#202020] hover:bg-[#F5F5F5]'
                      }`}
                    >
                      <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-indigo-600' : 'text-[#888888]'}`} />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Toggle Annotations Drawer */}
              <button
                onClick={() => setShowSideDrawer(!showSideDrawer)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded border text-xs transition-colors ${
                  showSideDrawer
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : 'bg-white text-[#555555] border-[#EAEAEA] hover:bg-[#F5F5F5]'
                }`}
                title="View Annotations & Bookmarks"
              >
                <Bookmark className="w-3.5 h-3.5 text-amber-600" />
                <span className="hidden sm:inline">Notes ({activePdf.annotations?.length || 0})</span>
              </button>
            </div>

            {/* Main Tab Content */}
            <div className="flex-1 flex overflow-hidden">
              {activeTab === 'viewer' && (
                <PDFViewer
                  document={activePdf}
                  currentPage={currentPage}
                  onPageChange={(p) => setCurrentPage(p)}
                  onAddAnnotation={(page, text) => {
                    setAnnoPage(page);
                    setAnnoText(text);
                    setShowAnnotationModal(true);
                  }}
                  onAddBookmark={(page) => addPdfBookmark(activePdf.id, page)}
                  isBookmarked={isCurrentPageBookmarked}
                  onUpdateExtractedText={(pageNum, text) => {
                    const pages = activePdf.extractedPages || [];
                    const updated = pages.map((p) =>
                      p.pageNumber === pageNum ? { ...p, text, isScanned: false } : p
                    );
                    updatePdf(activePdf.id, { extractedPages: updated });
                  }}
                  showToast={showToast}
                />
              )}

              {activeTab === 'chat' && (
                <PDFChat
                  document={activePdf}
                  currentPage={currentPage}
                  onJumpToPage={(p) => {
                    setCurrentPage(p);
                    setActiveTab('viewer');
                  }}
                  onAddChatMessage={(msg) => addPdfChatMessage(activePdf.id, msg)}
                  onClearChat={() => clearPdfChatHistory(activePdf.id)}
                  showToast={showToast}
                />
              )}

              {activeTab === 'summarize' && (
                <PDFSummarizer
                  document={activePdf}
                  onJumpToPage={(p) => {
                    setCurrentPage(p);
                    setActiveTab('viewer');
                  }}
                  showToast={showToast}
                />
              )}

              {activeTab === 'study' && (
                <PDFStudyAssistant
                  document={activePdf}
                  onJumpToPage={(p) => {
                    setCurrentPage(p);
                    setActiveTab('viewer');
                  }}
                  showToast={showToast}
                />
              )}

              {activeTab === 'compare' && (
                <div className="flex-1 flex flex-col h-full bg-white p-6 overflow-y-auto text-xs">
                  <div className="max-w-3xl mx-auto w-full space-y-5">
                    <div className="border-b border-[#EAEAEA] pb-4">
                      <h3 className="text-sm font-bold text-[#202020]">Cross-Document Comparison</h3>
                      <p className="text-[#777777] text-xs mt-0.5">
                        Compare "{activePdf.title}" side-by-side with another uploaded document to synthesize commonalities and contrasts.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 rounded-lg bg-[#FAFAFA] border border-[#EAEAEA] space-y-1.5">
                        <span className="text-[10px] font-semibold text-indigo-600 uppercase tracking-wider">
                          Primary Document (A)
                        </span>
                        <h4 className="font-semibold text-xs text-[#202020] truncate">{activePdf.title}</h4>
                        <p className="text-[11px] text-[#777777] font-mono">
                          {activePdf.pages || activePdf.extractedPages?.length || 1} Pages • {activePdf.fileSize}
                        </p>
                      </div>

                      <div className="p-4 rounded-lg bg-[#FAFAFA] border border-[#EAEAEA] space-y-1.5">
                        <span className="text-[10px] font-semibold text-indigo-600 uppercase tracking-wider">
                          Compare Against (B)
                        </span>
                        <select
                          value={comparePdfId}
                          onChange={(e) => setComparePdfId(e.target.value)}
                          className="w-full bg-white border border-[#EAEAEA] rounded px-2.5 py-1.5 text-xs text-[#202020]"
                        >
                          {pdfs.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.title}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <button
                      onClick={handleCompareRun}
                      disabled={isComparing || comparePdfId === activePdf.id}
                      className="px-4 py-2 bg-[#202020] hover:bg-[#333333] text-white rounded text-xs font-medium flex items-center gap-1.5 disabled:opacity-40"
                    >
                      {isComparing ? (
                        <RotateCw className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                      ) : (
                        <Layers className="w-3.5 h-3.5 text-indigo-400" />
                      )}
                      <span>{isComparing ? 'Analyzing...' : 'Run Comparative Synthesis'}</span>
                    </button>

                    {compareResult && (
                      <div className="bg-white border border-[#EAEAEA] rounded-lg p-6 shadow-2xs space-y-3">
                        <h4 className="font-bold text-xs text-[#202020]">Comparative Findings</h4>
                        <div className="whitespace-pre-wrap leading-relaxed text-[#202020] text-xs">
                          {compareResult}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Right Drawer: Annotations & Bookmarks */}
              {showSideDrawer && (
                <div className="w-72 border-l border-[#EAEAEA] bg-[#FAFAFA] flex flex-col shrink-0 text-xs">
                  <div className="h-10 border-b border-[#EAEAEA] px-3 flex items-center justify-between shrink-0 bg-white">
                    <span className="font-semibold text-[#202020]">Notes & Bookmarks</span>
                    <button
                      onClick={() => setShowSideDrawer(false)}
                      className="p-1 rounded text-[#777777] hover:text-[#202020] hover:bg-[#EAEAEA]"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto p-3 space-y-4">
                    {/* Bookmarks Section */}
                    <div>
                      <div className="flex items-center justify-between pb-1 mb-1.5 border-b border-[#EAEAEA]">
                        <span className="text-[10px] uppercase font-bold text-[#888888] tracking-wider">
                          Bookmarks ({activePdf.bookmarks?.length || 0})
                        </span>
                        <button
                          onClick={() => addPdfBookmark(activePdf.id, currentPage)}
                          className="text-[10px] text-indigo-600 hover:underline"
                        >
                          + Bookmark P{currentPage}
                        </button>
                      </div>

                      {activePdf.bookmarks && activePdf.bookmarks.length > 0 ? (
                        <div className="space-y-1">
                          {activePdf.bookmarks.map((bm) => (
                            <div
                              key={bm.id}
                              onClick={() => {
                                setCurrentPage(bm.page);
                                setActiveTab('viewer');
                              }}
                              className="p-2 rounded bg-white border border-[#EAEAEA] hover:border-[#CCCCCC] cursor-pointer flex items-center justify-between"
                            >
                              <div className="flex items-center gap-1.5 truncate">
                                <Bookmark className="w-3 h-3 text-amber-600 shrink-0" fill="currentColor" />
                                <span className="font-medium truncate">{bm.title}</span>
                              </div>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deletePdfBookmark(activePdf.id, bm.id);
                                }}
                                className="text-[#AAAAAA] hover:text-rose-600 p-0.5"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[11px] text-[#888888] italic">No bookmarks added yet.</p>
                      )}
                    </div>

                    {/* Annotations Section */}
                    <div>
                      <div className="flex items-center justify-between pb-1 mb-1.5 border-b border-[#EAEAEA]">
                        <span className="text-[10px] uppercase font-bold text-[#888888] tracking-wider">
                          Annotations ({activePdf.annotations?.length || 0})
                        </span>
                        <button
                          onClick={() => {
                            setAnnoPage(currentPage);
                            setShowAnnotationModal(true);
                          }}
                          className="text-[10px] text-indigo-600 hover:underline"
                        >
                          + New Note
                        </button>
                      </div>

                      {activePdf.annotations && activePdf.annotations.length > 0 ? (
                        <div className="space-y-1.5">
                          {activePdf.annotations.map((an) => (
                            <div
                              key={an.id}
                              onClick={() => {
                                setCurrentPage(an.page);
                                setActiveTab('viewer');
                              }}
                              className="p-2.5 rounded bg-white border border-[#EAEAEA] hover:border-[#CCCCCC] cursor-pointer space-y-1"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-mono px-1 rounded bg-[#FAFAFA] border border-[#EAEAEA]">
                                  Page {an.page}
                                </span>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    deletePdfAnnotation(activePdf.id, an.id);
                                  }}
                                  className="text-[#AAAAAA] hover:text-rose-600 p-0.5"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>

                              <p className="text-[11px] text-[#777777] italic line-clamp-2">
                                "{an.text}"
                              </p>

                              <p className="font-medium text-[#202020] text-xs">
                                {an.note}
                              </p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[11px] text-[#888888] italic">No annotations added yet.</p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Add Annotation Modal */}
      {showAnnotationModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20">
          <div className="w-full max-w-sm bg-white border border-[#EAEAEA] rounded-lg p-5 shadow-xl text-[#202020] space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[#EAEAEA]">
              <h4 className="text-xs font-bold">Add Note Annotation</h4>
              <button
                onClick={() => setShowAnnotationModal(false)}
                className="text-[#777777] hover:text-[#202020]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="text-[11px] text-[#777777] block mb-1">Target Page</label>
              <input
                type="number"
                min={1}
                max={activePdf?.pages || 100}
                value={annoPage}
                onChange={(e) => setAnnoPage(parseInt(e.target.value, 10) || 1)}
                className="w-full bg-[#FAFAFA] border border-[#EAEAEA] rounded px-2.5 py-1 text-xs"
              />
            </div>

            <div>
              <label className="text-[11px] text-[#777777] block mb-1">Referenced Text / Passage</label>
              <textarea
                value={annoText}
                onChange={(e) => setAnnoText(e.target.value)}
                rows={2}
                placeholder="Selected document text..."
                className="w-full bg-[#FAFAFA] border border-[#EAEAEA] rounded p-2 text-xs"
              />
            </div>

            <div>
              <label className="text-[11px] text-[#777777] block mb-1">Your Personal Note</label>
              <textarea
                value={annoNote}
                onChange={(e) => setAnnoNote(e.target.value)}
                rows={3}
                placeholder="Insights, exam notes, review comments..."
                className="w-full bg-[#FAFAFA] border border-[#EAEAEA] rounded p-2 text-xs"
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              {/* Color choices */}
              <div className="flex items-center gap-1.5">
                {['#F59E0B', '#10B981', '#6366F1', '#EC4899'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setAnnoColor(c)}
                    style={{ backgroundColor: c }}
                    className={`w-5 h-5 rounded-full transition-transform ${
                      annoColor === c ? 'scale-125 ring-2 ring-offset-1 ring-[#202020]' : 'opacity-70'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowAnnotationModal(false)}
                  className="px-3 py-1 text-xs text-[#777777]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAddAnnotationSubmit}
                  disabled={!annoNote.trim()}
                  className="px-3.5 py-1 bg-[#202020] text-white rounded text-xs font-medium disabled:opacity-40"
                >
                  Save Note
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
