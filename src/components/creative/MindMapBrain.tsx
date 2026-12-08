import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Network,
  Sparkles,
  Plus,
  Trash2,
  ZoomIn,
  ZoomOut,
  FolderOpen,
  ArrowRight
} from 'lucide-react';
import { MindMap, MindMapNode, MindMapEdge } from '../../types';
import { GeminiService } from '../../services/gemini';

export const MindMapBrain: React.FC = () => {
  const { mindMaps, saveMindMap, createMindMap, deleteMindMap, showToast } = useApp();

  const [activeMapId, setActiveMapId] = useState<string>(mindMaps[0]?.id || '');
  const activeMap = mindMaps.find((m) => m.id === activeMapId) || mindMaps[0];

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [aiTopicInput, setAiTopicInput] = useState('');
  const [showAiModal, setShowAiModal] = useState(false);

  // Dragging node state
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  if (!activeMap) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-[#777777] bg-white">
        <Network className="w-8 h-8 stroke-[1.5] mb-2 text-[#999999]" />
        <p className="text-xs">No Mind Map available.</p>
        <button
          onClick={() => {
            const m = createMindMap('Knowledge Graph');
            setActiveMapId(m.id);
          }}
          className="mt-3 px-3 py-1.5 bg-[#202020] text-white rounded text-xs"
        >
          Create Mind Map
        </button>
      </div>
    );
  }

  const handleMouseDownNode = (e: React.MouseEvent, node: MindMapNode) => {
    e.stopPropagation();
    setSelectedNodeId(node.id);
    setDraggingNodeId(node.id);
    setDragOffset({
      x: e.clientX - node.x,
      y: e.clientY - node.y,
    });
  };

  const handleMouseMoveCanvas = (e: React.MouseEvent) => {
    if (!draggingNodeId) return;
    const updated = activeMap.nodes.map((n) => {
      if (n.id === draggingNodeId) {
        return {
          ...n,
          x: Math.round(e.clientX - dragOffset.x),
          y: Math.round(e.clientY - dragOffset.y),
        };
      }
      return n;
    });
    saveMindMap({ ...activeMap, nodes: updated });
  };

  const handleMouseUpCanvas = () => {
    setDraggingNodeId(null);
  };

  const handleAddChildNode = () => {
    if (!selectedNodeId) return;
    const parentNode = activeMap.nodes.find((n) => n.id === selectedNodeId);
    if (!parentNode) return;

    const childId = 'n_' + Date.now();
    const newChild: MindMapNode = {
      id: childId,
      label: 'New Concept',
      x: parentNode.x + 160 + (Math.random() * 30 - 15),
      y: parentNode.y + (Math.random() * 60 - 30),
      color: parentNode.color || '#4F46E5',
      parentId: parentNode.id,
      isExpanded: true,
    };

    const newEdge: MindMapEdge = {
      id: 'e_' + Date.now(),
      source: parentNode.id,
      target: childId,
    };

    saveMindMap({
      ...activeMap,
      nodes: [...activeMap.nodes, newChild],
      edges: [...activeMap.edges, newEdge],
    });
    setSelectedNodeId(childId);
    showToast('Sub-node connected', undefined, 'success');
  };

  const handleDeleteSelectedNode = () => {
    if (!selectedNodeId || activeMap.nodes.length <= 1) return;
    const updatedNodes = activeMap.nodes.filter((n) => n.id !== selectedNodeId);
    const updatedEdges = activeMap.edges.filter(
      (e) => e.source !== selectedNodeId && e.target !== selectedNodeId
    );
    saveMindMap({ ...activeMap, nodes: updatedNodes, edges: updatedEdges });
    setSelectedNodeId(null);
    showToast('Node removed', undefined, 'info');
  };

  const handleGenerateMindMapAI = async () => {
    if (!aiTopicInput.trim()) return;
    setIsAiGenerating(true);
    try {
      const branches = await GeminiService.generateMindMap(aiTopicInput.trim());

      const rootNode: MindMapNode = {
        id: 'root_' + Date.now(),
        label: aiTopicInput.trim(),
        x: 400,
        y: 220,
        color: '#202020',
        parentId: null,
        isExpanded: true,
      };

      const newNodes: MindMapNode[] = [rootNode];
      const newEdges: MindMapEdge[] = [];

      branches.forEach((branch, bIdx) => {
        const branchId = `b_${Date.now()}_${bIdx}`;
        const angle = (bIdx / branches.length) * Math.PI * 2;
        const bx = Math.round(rootNode.x + Math.cos(angle) * 180);
        const by = Math.round(rootNode.y + Math.sin(angle) * 140);

        newNodes.push({
          id: branchId,
          label: branch.label,
          x: bx,
          y: by,
          color: ['#4F46E5', '#059669', '#D97706', '#2563EB'][bIdx % 4],
          parentId: rootNode.id,
          isExpanded: true,
        });

        newEdges.push({
          id: `e_${rootNode.id}_${branchId}`,
          source: rootNode.id,
          target: branchId,
        });

        branch.children.forEach((child, cIdx) => {
          const childId = `c_${branchId}_${cIdx}`;
          const cx = Math.round(bx + Math.cos(angle) * 140 + (cIdx - 1) * 20);
          const cy = Math.round(by + (cIdx - 1) * 35);

          newNodes.push({
            id: childId,
            label: child,
            x: cx,
            y: cy,
            color: '#777777',
            parentId: branchId,
            isExpanded: true,
          });

          newEdges.push({
            id: `e_${branchId}_${childId}`,
            source: branchId,
            target: childId,
          });
        });
      });

      const newMap: MindMap = {
        id: 'map_' + Date.now(),
        title: aiTopicInput.trim(),
        nodes: newNodes,
        edges: newEdges,
        updatedAt: new Date().toISOString(),
      };

      saveMindMap(newMap);
      setActiveMapId(newMap.id);
      setShowAiModal(false);
      setAiTopicInput('');
      showToast('AI Mind Map generated', undefined, 'success');
    } catch (e) {
      showToast('Mind Map generation failed', undefined, 'error');
    } finally {
      setIsAiGenerating(false);
    }
  };

  return (
    <div
      onMouseMove={handleMouseMoveCanvas}
      onMouseUp={handleMouseUpCanvas}
      className="flex-1 flex flex-col h-full bg-white text-[#202020] overflow-hidden select-none relative"
    >
      {/* Top Controls Toolbar */}
      <div className="h-10 border-b border-[#EAEAEA] px-4 flex items-center justify-between bg-white z-20 text-xs">
        <div className="flex items-center gap-2">
          <Network className="w-3.5 h-3.5 text-[#777777]" />
          <select
            value={activeMap.id}
            onChange={(e) => setActiveMapId(e.target.value)}
            className="bg-transparent border border-[#EAEAEA] rounded px-2 py-1 text-xs text-[#202020] focus:outline-none"
          >
            {mindMaps.map((m) => (
              <option key={m.id} value={m.id}>
                {m.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setShowAiModal(true)}
            className="flex items-center gap-1 px-2.5 py-1 rounded bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-medium hover:bg-indigo-100"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Generate with AI</span>
          </button>

          <button
            onClick={handleAddChildNode}
            disabled={!selectedNodeId}
            className="flex items-center gap-1 px-2.5 py-1 rounded bg-[#FAFAFA] border border-[#EAEAEA] hover:bg-[#F5F5F5] disabled:opacity-40 text-xs"
          >
            <Plus className="w-3 h-3" />
            <span>Add Branch</span>
          </button>

          <button
            onClick={handleDeleteSelectedNode}
            disabled={!selectedNodeId}
            className="p-1 rounded text-[#777777] hover:text-rose-600 hover:bg-[#F5F5F5] disabled:opacity-30"
            title="Delete Node"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>

          <div className="flex items-center gap-0.5 border-l border-[#EAEAEA] pl-1.5">
            <button
              onClick={() => setZoom((z) => Math.min(1.8, z + 0.15))}
              className="p-1 rounded text-[#777777] hover:bg-[#F5F5F5]"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setZoom((z) => Math.max(0.6, z - 0.15))}
              className="p-1 rounded text-[#777777] hover:bg-[#F5F5F5]"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Canvas Area */}
      <div
        className="flex-1 relative overflow-hidden bg-white bg-subtle-grid cursor-grab active:cursor-grabbing"
        onClick={() => setSelectedNodeId(null)}
      >
        <div
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: '0 0',
            width: '100%',
            height: '100%',
            position: 'absolute',
          }}
        >
          {/* SVG Connector Edges */}
          <svg className="w-full h-full absolute inset-0 pointer-events-none">
            {activeMap.edges.map((edge) => {
              const src = activeMap.nodes.find((n) => n.id === edge.source);
              const tgt = activeMap.nodes.find((n) => n.id === edge.target);
              if (!src || !tgt) return null;

              const dx = (tgt.x - src.x) / 2;
              const pathD = `M ${src.x + 70} ${src.y + 16} C ${src.x + 70 + dx} ${src.y + 16}, ${tgt.x - dx} ${tgt.y + 16}, ${tgt.x} ${tgt.y + 16}`;

              return (
                <path
                  key={edge.id}
                  d={pathD}
                  fill="none"
                  stroke="#CCCCCC"
                  strokeWidth="1.5"
                />
              );
            })}
          </svg>

          {/* Nodes */}
          {activeMap.nodes.map((node) => {
            const isSelected = selectedNodeId === node.id;

            return (
              <div
                key={node.id}
                onMouseDown={(e) => handleMouseDownNode(e, node)}
                style={{
                  left: `${node.x}px`,
                  top: `${node.y}px`,
                }}
                className={`absolute z-10 px-3 py-1.5 rounded-md bg-white cursor-pointer transition-all border text-xs shadow-2xs ${
                  isSelected
                    ? 'border-[#202020] ring-1 ring-[#202020] font-medium'
                    : 'border-[#EAEAEA] hover:border-[#CCCCCC]'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: node.color || '#202020' }}
                  />
                  <input
                    type="text"
                    value={node.label}
                    onChange={(e) => {
                      const updated = activeMap.nodes.map((n) =>
                        n.id === node.id ? { ...n, label: e.target.value } : n
                      );
                      saveMindMap({ ...activeMap, nodes: updated });
                    }}
                    className="bg-transparent border-none text-xs text-[#202020] focus:outline-none w-28 font-normal"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* AI Mind Map Generation Modal */}
      {showAiModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20">
          <div className="w-full max-w-sm bg-white border border-[#EAEAEA] rounded-lg p-5 shadow-xl text-[#202020] space-y-3">
            <h4 className="text-xs font-bold text-[#202020] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <span>Generate Mind Map with AI</span>
            </h4>
            <p className="text-xs text-[#777777]">
              Enter a topic to generate structured branches automatically.
            </p>
            <input
              type="text"
              value={aiTopicInput}
              onChange={(e) => setAiTopicInput(e.target.value)}
              placeholder="e.g. Distributed State Systems"
              className="w-full bg-[#FAFAFA] border border-[#EAEAEA] rounded px-3 py-1.5 text-xs text-[#202020] focus:outline-none focus:border-[#777777]"
              autoFocus
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowAiModal(false)}
                className="px-3 py-1.5 text-xs text-[#777777] hover:text-[#202020]"
              >
                Cancel
              </button>
              <button
                onClick={handleGenerateMindMapAI}
                disabled={isAiGenerating || !aiTopicInput.trim()}
                className="px-3.5 py-1.5 bg-[#202020] hover:bg-[#333333] text-white rounded text-xs font-medium"
              >
                {isAiGenerating ? 'Generating...' : 'Generate'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
