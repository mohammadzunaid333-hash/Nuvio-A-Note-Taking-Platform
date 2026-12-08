import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Sparkles,
  Download,
  Star,
  Trash2,
  FilePlus,
  RotateCw,
  Maximize2,
  X,
  AlertCircle,
  Check,
  ChevronRight,
  Layers
} from 'lucide-react';
import { GeminiService } from '../../services/gemini';
import { GeneratedImage } from '../../types';

const STYLES = [
  'Realistic Photography',
  '3D Render',
  'Minimalist',
  'Educational Diagram',
  'Architecture',
  'Abstract',
  'Vector Illustration',
  'Anime',
  'Cinematic',
];

const ASPECT_RATIOS: Array<{ label: string; value: '1:1' | '16:9' | '4:3' | '9:16' }> = [
  { label: '1:1 Square', value: '1:1' },
  { label: '16:9 Landscape', value: '16:9' },
  { label: '4:3 Classic', value: '4:3' },
  { label: '9:16 Story', value: '9:16' },
];

const PROMPT_SUGGESTIONS = [
  'A serene minimalist concrete workspace at dawn with soft morning rays',
  'Abstract geometric glass cubes floating in space with iridescent reflections',
  'Cross-section diagram of an artificial neural network with labeled layers',
  'Scandinavian modern wooden desk with espresso cup and mechanical keyboard',
  'Futuristic cybernetic interface showing real-time system telemetry',
];

export const ImageStudio: React.FC = () => {
  const {
    images,
    addImage,
    deleteImage,
    toggleFavoriteImage,
    activeDocumentId,
    documents,
    updateDocument,
    showToast,
  } = useApp();

  const [prompt, setPrompt] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('Realistic Photography');
  const [selectedRatio, setSelectedRatio] = useState<'1:1' | '16:9' | '4:3' | '9:16'>('1:1');
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'favorites'>('all');
  const [previewImage, setPreviewImage] = useState<GeneratedImage | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredImages =
    activeTab === 'favorites' ? images.filter((i) => i.isFavorite) : images;

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanPrompt = prompt.trim();
    if (!cleanPrompt || isGenerating) return;

    setIsGenerating(true);
    setErrorMessage(null);

    try {
      const result = await GeminiService.generateImage(cleanPrompt, selectedStyle, selectedRatio);

      const newImg: GeneratedImage = {
        id: 'img_' + Date.now(),
        prompt: cleanPrompt,
        style: selectedStyle,
        aspectRatio: selectedRatio,
        imageUrl: result.imageUrl,
        createdAt: new Date().toISOString(),
        isFavorite: false,
      };

      addImage(newImg);
      setPrompt('');
      showToast('Image generated successfully', undefined, 'success');
    } catch (err: any) {
      console.error('Image generation error:', err);
      const msg = err.message || 'Image generation failed. Please try a different prompt.';
      setErrorMessage(msg);
      showToast('Image generation failed', msg, 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = (img: GeneratedImage) => {
    try {
      const link = document.createElement('a');
      link.href = img.imageUrl;
      link.download = `nuvio-art-${img.id || Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('Image downloaded', undefined, 'success');
    } catch (e) {
      showToast('Could not download image', undefined, 'error');
    }
  };

  const handleInsertIntoDoc = (img: GeneratedImage) => {
    const targetDocId = activeDocumentId || documents[0]?.id;
    if (!targetDocId) {
      showToast('No document available to insert into', undefined, 'warning');
      return;
    }

    const targetDoc = documents.find((d) => d.id === targetDocId);
    if (!targetDoc) return;

    const updatedBlocks = [
      ...targetDoc.blocks,
      {
        id: 'b_img_' + Date.now(),
        type: 'image' as const,
        content: img.prompt,
        imageUrl: img.imageUrl,
      },
    ];

    updateDocument(targetDocId, {
      blocks: updatedBlocks,
    });

    showToast('Image inserted into page', targetDoc.title, 'success');
  };

  const handleCopyPrompt = (img: GeneratedImage) => {
    navigator.clipboard.writeText(img.prompt);
    setCopiedId(img.id);
    setTimeout(() => setCopiedId(null), 2000);
    showToast('Prompt copied to clipboard', undefined, 'success');
  };

  return (
    <div className="flex-1 overflow-y-auto px-6 md:px-12 py-8 max-w-5xl mx-auto w-full bg-white text-[#202020] space-y-6">
      {/* Header */}
      <div className="pb-4 border-b border-[#EAEAEA]">
        <div className="flex items-center gap-2 text-xs text-[#777777] mb-1">
          <span>Creative Studio</span>
          <ChevronRight className="w-3 h-3 text-[#CCCCCC]" />
          <span className="text-[#202020] font-medium">Gemini Image Studio</span>
        </div>
        <h1 className="text-xl font-bold tracking-tight text-[#202020]">
          AI Image Studio
        </h1>
        <p className="text-xs text-[#777777] mt-0.5">
          Generate high-resolution visual assets and conceptual imagery powered by Gemini to embed directly into your workspace notes.
        </p>
      </div>

      {/* Generation Card */}
      <form
        onSubmit={handleGenerate}
        className="p-5 rounded-lg border border-[#EAEAEA] bg-[#FAFAFA] space-y-4 shadow-2xs"
      >
        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
            Prompt Description
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={prompt}
              onChange={(e) => {
                setPrompt(e.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              placeholder="Describe the image in detail (e.g. Minimalist architectural glass pavilion in Scandinavian forest)..."
              className="flex-1 bg-white border border-[#EAEAEA] rounded-md px-3.5 py-2.5 text-xs text-[#202020] placeholder-[#888888] focus:outline-none focus:border-[#777777] transition-colors"
            />
            <button
              type="submit"
              disabled={isGenerating || !prompt.trim()}
              className="px-4 py-2.5 bg-[#202020] hover:bg-[#333333] disabled:opacity-40 text-white rounded-md text-xs font-medium transition-all flex items-center gap-2 shrink-0 shadow-xs cursor-pointer disabled:cursor-not-allowed"
            >
              {isGenerating ? (
                <>
                  <RotateCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Generating with Gemini...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Generate</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Error Notification */}
        {errorMessage && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-md flex items-start gap-2.5 text-xs text-rose-800">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-medium">Generation Error</p>
              <p className="text-[11px] text-rose-700 mt-0.5">{errorMessage}</p>
            </div>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              className="text-rose-500 hover:text-rose-800 p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Style Selector */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
            Visual Style
          </label>
          <div className="flex flex-wrap gap-1.5">
            {STYLES.map((st) => (
              <button
                type="button"
                key={st}
                onClick={() => setSelectedStyle(st)}
                className={`px-2.5 py-1 rounded text-xs transition-colors cursor-pointer ${
                  selectedStyle === st
                    ? 'bg-white border border-[#202020] text-[#202020] font-semibold shadow-2xs'
                    : 'bg-white/60 border border-[#EAEAEA] text-[#666666] hover:bg-white hover:text-[#202020]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Aspect Ratio Selector */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
            Aspect Ratio
          </label>
          <div className="flex flex-wrap gap-2">
            {ASPECT_RATIOS.map((r) => (
              <button
                type="button"
                key={r.value}
                onClick={() => setSelectedRatio(r.value)}
                className={`px-3 py-1 rounded text-xs transition-colors cursor-pointer flex items-center gap-1.5 ${
                  selectedRatio === r.value
                    ? 'bg-white border border-[#202020] text-[#202020] font-semibold shadow-2xs'
                    : 'bg-white/60 border border-[#EAEAEA] text-[#666666] hover:bg-white hover:text-[#202020]'
                }`}
              >
                <span>{r.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Quick Inspiration Prompts */}
        <div className="pt-2 border-t border-[#EAEAEA]/60">
          <p className="text-[11px] text-[#777777] mb-1.5">Prompt inspiration:</p>
          <div className="flex flex-wrap gap-1.5">
            {PROMPT_SUGGESTIONS.map((sug, idx) => (
              <button
                type="button"
                key={idx}
                onClick={() => {
                  setPrompt(sug);
                  if (errorMessage) setErrorMessage(null);
                }}
                className="text-[11px] text-left px-2.5 py-1 bg-white border border-[#EAEAEA] hover:border-[#CCCCCC] text-[#555555] hover:text-[#202020] rounded transition-colors truncate max-w-xs"
              >
                {sug}
              </button>
            ))}
          </div>
        </div>
      </form>

      {/* Gallery Section */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#777777]" />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#777777]">
              Gallery Archive ({filteredImages.length})
            </h2>
          </div>

          <div className="flex p-0.5 bg-[#FAFAFA] border border-[#EAEAEA] rounded text-xs">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-3 py-1 rounded transition-colors cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-white shadow-2xs font-medium text-[#202020]'
                  : 'text-[#777777] hover:text-[#202020]'
              }`}
            >
              All Images ({images.length})
            </button>
            <button
              onClick={() => setActiveTab('favorites')}
              className={`px-3 py-1 rounded transition-colors cursor-pointer flex items-center gap-1 ${
                activeTab === 'favorites'
                  ? 'bg-white shadow-2xs font-medium text-[#202020]'
                  : 'text-[#777777] hover:text-[#202020]'
              }`}
            >
              <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
              <span>Favorites ({images.filter((i) => i.isFavorite).length})</span>
            </button>
          </div>
        </div>

        {/* Empty State */}
        {filteredImages.length === 0 && (
          <div className="p-12 text-center border border-dashed border-[#EAEAEA] rounded-lg bg-[#FAFAFA] space-y-3">
            <div className="w-10 h-10 rounded-full bg-white border border-[#EAEAEA] flex items-center justify-center mx-auto text-[#777777]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-medium text-[#202020]">
                {activeTab === 'favorites' ? 'No favorite images yet' : 'No images generated yet'}
              </h3>
              <p className="text-xs text-[#777777] max-w-md mx-auto">
                {activeTab === 'favorites'
                  ? 'Star any generated image in the gallery to save it to your favorites collection.'
                  : 'Enter a detailed prompt above and click "Generate" to create authentic AI artwork using Gemini.'}
              </p>
            </div>
          </div>
        )}

        {/* Images Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {filteredImages.map((img) => (
            <div
              key={img.id}
              className="border border-[#EAEAEA] rounded-lg overflow-hidden bg-white shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between group"
            >
              {/* Image Container with aspect ratio preview */}
              <div
                className="relative bg-[#FAFAFA] cursor-pointer overflow-hidden aspect-video flex items-center justify-center"
                onClick={() => setPreviewImage(img)}
              >
                <img
                  src={img.imageUrl}
                  alt={img.prompt}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  loading="lazy"
                />

                {/* Top overlay pills */}
                <div className="absolute top-2 left-2 flex items-center gap-1.5 opacity-90">
                  <span className="px-1.5 py-0.5 bg-black/60 backdrop-blur-xs text-white text-[10px] rounded font-medium">
                    {img.style}
                  </span>
                  <span className="px-1.5 py-0.5 bg-black/60 backdrop-blur-xs text-white text-[10px] rounded">
                    {img.aspectRatio || '1:1'}
                  </span>
                </div>

                <div className="absolute top-2 right-2 flex items-center gap-1">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavoriteImage(img.id);
                    }}
                    className="p-1.5 rounded bg-white/90 hover:bg-white text-[#777777] hover:text-amber-500 shadow-xs transition-colors cursor-pointer"
                    title={img.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                  >
                    <Star
                      className={`w-3.5 h-3.5 ${
                        img.isFavorite ? 'text-amber-500 fill-amber-500' : ''
                      }`}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPreviewImage(img);
                    }}
                    className="p-1.5 rounded bg-white/90 hover:bg-white text-[#777777] hover:text-[#202020] shadow-xs transition-colors cursor-pointer"
                    title="View full size"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Card Footer Details */}
              <div className="p-3 space-y-2 text-xs">
                <p
                  className="font-medium text-[#202020] line-clamp-2 text-xs leading-snug cursor-pointer hover:underline"
                  onClick={() => setPreviewImage(img)}
                  title={img.prompt}
                >
                  {img.prompt}
                </p>

                <div className="flex items-center justify-between text-[11px] text-[#777777] pt-2 border-t border-[#EAEAEA]">
                  <button
                    type="button"
                    onClick={() => handleInsertIntoDoc(img)}
                    className="flex items-center gap-1 hover:text-[#202020] font-medium transition-colors cursor-pointer"
                    title="Insert into active note"
                  >
                    <FilePlus className="w-3.5 h-3.5" />
                    <span>Insert into Note</span>
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleCopyPrompt(img)}
                      className="p-1 text-[#777777] hover:text-[#202020] transition-colors cursor-pointer"
                      title="Copy prompt"
                    >
                      {copiedId === img.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <span className="text-[10px]">Copy</span>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownload(img)}
                      className="p-1 text-[#777777] hover:text-[#202020] transition-colors cursor-pointer"
                      title="Download image"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm('Delete this generated image?')) {
                          deleteImage(img.id);
                          showToast('Image removed', undefined, 'info');
                        }
                      }}
                      className="p-1 text-[#777777] hover:text-rose-600 transition-colors cursor-pointer"
                      title="Delete image"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Full-Size Preview Modal */}
      {previewImage && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 md:p-8 animate-in fade-in duration-200"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="bg-white rounded-xl overflow-hidden max-w-4xl w-full shadow-2xl flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-5 py-3.5 border-b border-[#EAEAEA] flex items-center justify-between bg-white shrink-0">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#FAFAFA] border border-[#EAEAEA] text-[#202020]">
                  {previewImage.style}
                </span>
                <span className="text-xs text-[#777777]">
                  Ratio: {previewImage.aspectRatio || '1:1'}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => toggleFavoriteImage(previewImage.id)}
                  className="p-1.5 rounded text-[#777777] hover:text-amber-500 transition-colors cursor-pointer"
                  title="Favorite"
                >
                  <Star
                    className={`w-4 h-4 ${
                      previewImage.isFavorite ? 'text-amber-500 fill-amber-500' : ''
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload(previewImage)}
                  className="p-1.5 rounded text-[#777777] hover:text-[#202020] transition-colors cursor-pointer"
                  title="Download"
                >
                  <Download className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewImage(null)}
                  className="p-1.5 rounded text-[#777777] hover:text-[#202020] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal Image View */}
            <div className="p-4 bg-[#FAFAFA] flex items-center justify-center overflow-auto flex-1 max-h-[60vh]">
              <img
                src={previewImage.imageUrl}
                alt={previewImage.prompt}
                className="max-h-full max-w-full object-contain rounded shadow-xs"
              />
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-[#EAEAEA] bg-white flex flex-col md:flex-row md:items-center justify-between gap-3 shrink-0">
              <div className="flex-1">
                <p className="text-xs text-[#777777] uppercase tracking-wider font-semibold text-[10px]">
                  Prompt
                </p>
                <p className="text-xs text-[#202020] mt-0.5 select-all">{previewImage.prompt}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    handleInsertIntoDoc(previewImage);
                    setPreviewImage(null);
                  }}
                  className="px-3 py-1.5 bg-[#202020] text-white hover:bg-[#333333] rounded text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <FilePlus className="w-3.5 h-3.5" />
                  <span>Insert into Note</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload(previewImage)}
                  className="px-3 py-1.5 border border-[#EAEAEA] hover:border-[#CCCCCC] text-[#202020] rounded text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Delete this image?')) {
                      deleteImage(previewImage.id);
                      setPreviewImage(null);
                      showToast('Image deleted', undefined, 'info');
                    }
                  }}
                  className="px-3 py-1.5 text-rose-600 hover:bg-rose-50 rounded text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
