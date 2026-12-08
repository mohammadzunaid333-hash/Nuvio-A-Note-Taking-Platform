import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  FileText,
  Search,
  Plus,
  Star,
  Trash2,
  Copy,
  Clock,
  Tag
} from 'lucide-react';

interface AllNotesProps {
  favoritesOnly?: boolean;
}

export const AllNotes: React.FC<AllNotesProps> = ({ favoritesOnly = false }) => {
  const {
    documents,
    openDocument,
    createDocument,
    deleteDocument,
    duplicateDocument,
    toggleFavoriteDocument,
  } = useApp();

  const [query, setQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const containerRef = useRef<HTMLDivElement>(null);

  // Reset scroll to top when opening All Notes or switching favorites filter
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = 0;
    }
  }, [favoritesOnly]);

  // Extract all unique tags
  const allTags = Array.from(new Set(documents.flatMap((d) => d.tags || [])));

  const filteredDocs = documents.filter((doc) => {
    if (doc.isArchived) return false;
    if (favoritesOnly && !doc.isFavorite) return false;
    const matchesQuery =
      doc.title.toLowerCase().includes(query.toLowerCase()) ||
      (typeof doc.content === 'string' && doc.content.toLowerCase().includes(query.toLowerCase())) ||
      doc.blocks.some((b) => b.content.toLowerCase().includes(query.toLowerCase()));
    const matchesTag = selectedTag === 'all' || doc.tags?.includes(selectedTag);
    return matchesQuery && matchesTag;
  });

  return (
    <div
      ref={containerRef}
      className="flex-1 flex flex-col min-h-0 w-full overflow-y-auto bg-white text-[#202020]"
    >
      <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 md:px-12 py-4 sm:py-5 space-y-3.5">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#EAEAEA]">
          <div>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-[#202020]">
              {favoritesOnly ? 'Favorites' : 'All Notes'}
            </h1>
            <p className="text-xs text-[#777777] mt-1">
              {favoritesOnly
                ? `${filteredDocs.length} starred pages for quick access.`
                : `${documents.length} pages across your workspace.`}
            </p>
          </div>

          <button
            onClick={() => createDocument('Untitled Note')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#202020] hover:bg-[#333333] text-white rounded-md text-xs font-medium transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Page</span>
          </button>
        </div>

        {/* Filter and Search Bar */}
        <div className="py-2 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="relative flex-1 max-w-xs">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter pages..."
            className="w-full bg-[#FAFAFA] border border-[#EAEAEA] rounded-md pl-8 pr-3 py-1.5 text-xs text-[#202020] focus:outline-none focus:border-[#777777]"
          />
          <Search className="w-3.5 h-3.5 text-[#999999] absolute left-2.5 top-2" />
        </div>

        {allTags.length > 0 && (
          <div className="flex items-center gap-1 overflow-x-auto">
            <button
              onClick={() => setSelectedTag('all')}
              className={`px-2 py-1 rounded text-xs transition-colors ${
                selectedTag === 'all'
                  ? 'bg-[#EAEAEA] font-medium text-[#202020]'
                  : 'text-[#777777] hover:bg-[#F5F5F5]'
              }`}
            >
              All Tags
            </button>
            {allTags.map((tag) => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag)}
                className={`px-2 py-1 rounded text-xs transition-colors ${
                  selectedTag === tag
                    ? 'bg-[#EAEAEA] font-medium text-[#202020]'
                    : 'text-[#777777] hover:bg-[#F5F5F5]'
                }`}
              >
                #{tag}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Notes List */}
      <div className="divide-y divide-[#EAEAEA] border border-[#EAEAEA] rounded-md overflow-hidden bg-white">
        {filteredDocs.length > 0 ? (
          filteredDocs.map((doc) => (
            <div
              key={doc.id}
              onClick={() => openDocument(doc.id)}
              className="flex items-center justify-between px-3.5 py-3 hover:bg-[#F5F5F5] transition-colors cursor-pointer text-xs group"
            >
              <div className="flex items-center gap-3 min-w-0 pr-4">
                <FileText className="w-4 h-4 text-[#777777] shrink-0" />
                <div className="truncate">
                  <p className="font-medium text-[#202020] truncate group-hover:text-indigo-600 transition-colors">
                    {doc.title}
                  </p>
                  <p className="text-[11px] text-[#777777] truncate mt-0.5">
                    {doc.description || doc.content?.slice(0, 70) || doc.blocks[0]?.content.slice(0, 70) || 'Empty page'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="text-[11px] text-[#888888] font-mono hidden sm:inline">
                  {new Date(doc.updatedAt).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFavoriteDocument(doc.id);
                  }}
                  className="p-1 text-[#888888] hover:text-amber-500 rounded"
                  title={doc.isFavorite ? 'Remove favorite' : 'Add favorite'}
                >
                  <Star
                    className={`w-3.5 h-3.5 ${
                      doc.isFavorite ? 'text-amber-500 fill-amber-500' : ''
                    }`}
                  />
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    duplicateDocument(doc.id);
                  }}
                  className="p-1 text-[#888888] hover:text-[#202020] rounded"
                  title="Duplicate Note"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteDocument(doc.id);
                  }}
                  className="p-1 text-[#888888] hover:text-rose-600 rounded"
                  title="Delete Note"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="p-8 text-center text-xs text-[#777777]">
            No notes match your filter.
          </div>
        )}
      </div>
      </div>
    </div>
  );
};
