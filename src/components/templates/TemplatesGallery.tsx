import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  LayoutTemplate,
  ArrowRight,
  Plus,
  FileText,
  GraduationCap,
  Users,
  BookOpen
} from 'lucide-react';

interface TemplateItem {
  id: string;
  title: string;
  iconType: 'prd' | 'cornell' | 'meeting' | 'journal';
  category: string;
  description: string;
  blocks: { type: any; content: string }[];
}

const TEMPLATES: TemplateItem[] = [
  {
    id: 'tpl_prd',
    title: 'Product Requirement Document (PRD)',
    iconType: 'prd',
    category: 'Product',
    description: 'Technical specification with problem framing, user stories, technical boundaries, and release criteria.',
    blocks: [
      { type: 'h1', content: 'Product Requirement Document' },
      { type: 'callout', content: 'Objective: Deliver sub-50ms latency across 100k indexed workspace assets.' },
      { type: 'h2', content: '1. Problem Statement' },
      { type: 'p', content: 'Users experience context switching across separate tabs for notes, tasks, and PDF readers.' },
      { type: 'h2', content: '2. Technical Architecture & Milestones' },
      { type: 'todo', content: 'Implement client-side WASM SQLite vector cache' },
      { type: 'todo', content: 'Configure AES-256 GCM encryption' },
    ],
  },
  {
    id: 'tpl_cornell',
    title: 'Cornell Deep Study System',
    iconType: 'cornell',
    category: 'Learning',
    description: 'Structured framework dividing notes into Cues/Questions, Lecture Notes, and Summary.',
    blocks: [
      { type: 'h1', content: 'Cornell Notes: Topic Specification' },
      { type: 'h2', content: 'Cues & Core Questions' },
      { type: 'bullet', content: 'What is the primary difference between sparse (BM25) and dense retrieval?' },
      { type: 'h2', content: 'Detailed Notes' },
      { type: 'p', content: 'Hybrid search couples exact token matches with semantic conceptual vectors.' },
      { type: 'h2', content: 'Summary' },
      { type: 'quote', content: 'Hybrid indexing achieves 99.2% recall in complex technical whitepapers.' },
    ],
  },
  {
    id: 'tpl_meeting',
    title: 'Meeting & Decisions Log',
    iconType: 'meeting',
    category: 'Work',
    description: 'Record attendees, decisive consensus, debate points, and explicit assignees.',
    blocks: [
      { type: 'h1', content: 'Executive Sprint Sync' },
      { type: 'p', content: 'Attendees: Alex Vance, Elena Rostova' },
      { type: 'h2', content: 'Decisions Agreed Upon' },
      { type: 'todo', content: 'Ship minimalist white redesign with Notion simplicity' },
      { type: 'todo', content: 'Verify mobile OTP verification' },
    ],
  },
  {
    id: 'tpl_journal',
    title: 'Daily Stoic Journal',
    iconType: 'journal',
    category: 'Personal',
    description: 'Morning intention setting, afternoon energy audit, and evening gratitude logging.',
    blocks: [
      { type: 'h1', content: 'Daily Stoic Journal' },
      { type: 'quote', content: '"You have power over your mind - not outside events." — Marcus Aurelius' },
      { type: 'h2', content: 'Morning Intention' },
      { type: 'p', content: 'Build clean zero-latency workspace without visual clutter.' },
    ],
  },
];

export const TemplatesGallery: React.FC = () => {
  const { createDocument, showToast } = useApp();

  const handleUseTemplate = (tpl: TemplateItem) => {
    createDocument(tpl.title);
    showToast('Template instantiated', tpl.title, 'success');
  };

  const renderTemplateIcon = (type: TemplateItem['iconType']) => {
    switch (type) {
      case 'prd':
        return <FileText className="w-5 h-5 text-indigo-600" />;
      case 'cornell':
        return <GraduationCap className="w-5 h-5 text-emerald-600" />;
      case 'meeting':
        return <Users className="w-5 h-5 text-blue-600" />;
      case 'journal':
        return <BookOpen className="w-5 h-5 text-purple-600" />;
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 w-full overflow-y-auto bg-white text-[#202020]">
      <div className="max-w-5xl mx-auto w-full px-4 sm:px-8 md:px-12 py-6 space-y-6">
        <div className="pb-4 border-b border-[#EAEAEA]">
        <h1 className="text-xl font-bold tracking-tight text-[#202020]">Templates Gallery</h1>
        <p className="text-xs text-[#777777] mt-0.5">
          Scaffold engineering specifications, Cornell study notes, and meeting logs.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {TEMPLATES.map((tpl) => (
          <div
            key={tpl.id}
            className="p-4 rounded-md bg-white border border-[#EAEAEA] hover:border-[#CCCCCC] transition-colors flex flex-col justify-between space-y-3"
          >
            <div>
              <div className="flex items-center justify-between mb-1">
                <div className="w-8 h-8 rounded bg-[#FAFAFA] border border-[#EAEAEA] flex items-center justify-center">
                  {renderTemplateIcon(tpl.iconType)}
                </div>
                <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-[#FAFAFA] text-[#777777] border border-[#EAEAEA]">
                  {tpl.category}
                </span>
              </div>
              <h3 className="text-sm font-semibold text-[#202020] mt-1">{tpl.title}</h3>
              <p className="text-xs text-[#777777] mt-1 leading-relaxed">{tpl.description}</p>
            </div>

            <div className="pt-3 border-t border-[#EAEAEA] flex items-center justify-between">
              <span className="text-[10px] text-[#888888] font-mono">
                {tpl.blocks.length} blocks
              </span>
              <button
                onClick={() => handleUseTemplate(tpl)}
                className="flex items-center gap-1 px-3 py-1 bg-[#202020] hover:bg-[#333333] text-white rounded text-xs font-medium"
              >
                <span>Use Template</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        ))}
      </div>
      </div>
    </div>
  );
};
