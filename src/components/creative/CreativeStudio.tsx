import React, { useState } from 'react';
import { Network, Palette, Image as ImageIcon } from 'lucide-react';
import { MindMapBrain } from './MindMapBrain';
import { DrawingStudio } from './DrawingStudio';
import { ImageStudio } from './ImageStudio';

export const CreativeStudio: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'mind-maps' | 'drawing' | 'image-studio'>('mind-maps');

  return (
    <div className="flex-1 flex flex-col h-full bg-white text-[#202020] overflow-hidden">
      {/* Minimalist Top Studio Tab Bar */}
      <div className="h-10 border-b border-[#EAEAEA] px-4 flex items-center justify-between bg-[#FAFAFA] shrink-0 text-xs">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setActiveTab('mind-maps')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-colors ${
              activeTab === 'mind-maps'
                ? 'bg-white border border-[#EAEAEA] text-[#202020] shadow-2xs'
                : 'text-[#777777] hover:text-[#202020] hover:bg-[#F5F5F5]'
            }`}
          >
            <Network className="w-3.5 h-3.5 text-indigo-600" />
            <span>Mind Maps & Brain</span>
          </button>

          <button
            onClick={() => setActiveTab('drawing')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-colors ${
              activeTab === 'drawing'
                ? 'bg-white border border-[#EAEAEA] text-[#202020] shadow-2xs'
                : 'text-[#777777] hover:text-[#202020] hover:bg-[#F5F5F5]'
            }`}
          >
            <Palette className="w-3.5 h-3.5 text-emerald-600" />
            <span>Drawing Studio</span>
          </button>

          <button
            onClick={() => setActiveTab('image-studio')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-colors ${
              activeTab === 'image-studio'
                ? 'bg-white border border-[#EAEAEA] text-[#202020] shadow-2xs'
                : 'text-[#777777] hover:text-[#202020] hover:bg-[#F5F5F5]'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5 text-blue-600" />
            <span>AI Image Studio</span>
          </button>
        </div>
      </div>

      {/* Studio Content */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        {activeTab === 'mind-maps' && <MindMapBrain />}
        {activeTab === 'drawing' && <DrawingStudio />}
        {activeTab === 'image-studio' && <ImageStudio />}
      </div>
    </div>
  );
};
