import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  CheckSquare,
  Plus,
  Trash2,
  Clock,
  Sparkles,
  LayoutGrid,
  List as ListIcon,
  Flame,
  Check
} from 'lucide-react';
import { TaskItem, TaskPriority, TaskStatus } from '../../types';

export const TasksPlanner: React.FC = () => {
  const {
    tasks,
    createTask,
    updateTask,
    deleteTask,
    toggleTaskStatus,
    habits,
    toggleHabitDate,
    showToast,
  } = useApp();

  const [viewMode, setViewMode] = useState<'board' | 'list'>('board');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<TaskPriority>('medium');
  const [newTaskDue, setNewTaskDue] = useState('');

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    createTask(newTaskTitle.trim(), newTaskPriority, newTaskDue || undefined);
    setNewTaskTitle('');
    setNewTaskDue('');
  };

  const handleAiSuggest = () => {
    createTask('Review security encryption audit specs', 'urgent', '2026-03-05');
    createTask('Benchmark search query latency under 50ms', 'high', '2026-03-06');
    createTask('Verify offline persistent cache sync', 'medium', '2026-03-07');
    showToast('AI synthesized 3 priority tasks', undefined, 'success');
  };

  const columns: { status: TaskStatus; label: string }[] = [
    { status: 'todo', label: 'To Do' },
    { status: 'in_progress', label: 'In Progress' },
    { status: 'review', label: 'Review' },
    { status: 'done', label: 'Done' },
  ];

  return (
    <div className="flex-1 flex flex-col min-h-0 w-full overflow-y-auto bg-white text-[#202020]">
      <div className="max-w-5xl mx-auto w-full px-4 sm:px-8 md:px-12 py-6 space-y-6">
        {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EAEAEA]">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#202020]">Tasks</h1>
          <p className="text-xs text-[#777777] mt-0.5">
            Organize action items with priorities and status boards.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleAiSuggest}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-medium hover:bg-indigo-100"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Task Suggestions</span>
          </button>

          <div className="flex p-0.5 bg-[#FAFAFA] border border-[#EAEAEA] rounded">
            <button
              onClick={() => setViewMode('board')}
              className={`p-1 rounded ${viewMode === 'board' ? 'bg-white shadow-2xs text-[#202020]' : 'text-[#777777]'}`}
              title="Board view"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1 rounded ${viewMode === 'list' ? 'bg-white shadow-2xs text-[#202020]' : 'text-[#777777]'}`}
              title="List view"
            >
              <ListIcon className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Quick Add Bar */}
      <form onSubmit={handleCreateTask} className="flex gap-2">
        <input
          type="text"
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
          placeholder="+ Add task and press Enter..."
          className="flex-1 bg-[#FAFAFA] border border-[#EAEAEA] rounded px-3 py-1.5 text-xs text-[#202020] placeholder-[#888888] focus:outline-none focus:border-[#777777]"
        />
        <select
          value={newTaskPriority}
          onChange={(e) => setNewTaskPriority(e.target.value as TaskPriority)}
          className="bg-[#FAFAFA] border border-[#EAEAEA] rounded px-2.5 py-1.5 text-xs text-[#555555]"
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="urgent">Urgent</option>
        </select>
        <button
          type="submit"
          className="px-3.5 py-1.5 bg-[#202020] hover:bg-[#333333] text-white rounded text-xs font-medium transition-colors"
        >
          Add
        </button>
      </form>

      {/* Board or List View */}
      {viewMode === 'board' ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {columns.map((col) => {
            const colTasks = tasks.filter((t) => t.status === col.status);
            return (
              <div key={col.status} className="p-3 rounded-lg bg-[#FAFAFA] border border-[#EAEAEA] flex flex-col space-y-2 min-h-[320px]">
                <div className="flex items-center justify-between pb-1 border-b border-[#EAEAEA]">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#777777]">
                    {col.label}
                  </span>
                  <span className="text-[10px] font-mono text-[#888888]">{colTasks.length}</span>
                </div>

                <div className="flex-1 space-y-2 overflow-y-auto">
                  {colTasks.map((t) => (
                    <div
                      key={t.id}
                      className="p-2.5 rounded bg-white border border-[#EAEAEA] hover:border-[#CCCCCC] transition-colors space-y-1.5 shadow-2xs group"
                    >
                      <div className="flex items-start gap-2">
                        <input
                          type="checkbox"
                          checked={t.status === 'done'}
                          onChange={() => toggleTaskStatus(t.id)}
                          className="mt-0.5 rounded text-[#202020] focus:ring-0 cursor-pointer"
                        />
                        <p
                          className={`flex-1 text-xs font-normal leading-snug ${
                            t.status === 'done' ? 'line-through text-[#888888]' : 'text-[#202020]'
                          }`}
                        >
                          {t.title}
                        </p>
                        <button
                          onClick={() => deleteTask(t.id)}
                          className="opacity-0 group-hover:opacity-100 text-[#888888] hover:text-rose-600 p-0.5"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-[#777777] pt-1 border-t border-[#EAEAEA]/80">
                        <span
                          className={`px-1 rounded uppercase font-mono text-[9px] ${
                            t.priority === 'urgent'
                              ? 'bg-rose-50 text-rose-700'
                              : t.priority === 'high'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-[#FAFAFA] text-[#777777]'
                          }`}
                        >
                          {t.priority}
                        </span>
                        {t.dueDate && <span className="font-mono">{t.dueDate}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="border border-[#EAEAEA] rounded-md divide-y divide-[#EAEAEA] bg-white">
          {tasks.map((t) => (
            <div
              key={t.id}
              className="flex items-center justify-between px-3.5 py-2.5 hover:bg-[#F5F5F5] transition-colors text-xs"
            >
              <div className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={t.status === 'done'}
                  onChange={() => toggleTaskStatus(t.id)}
                  className="rounded text-[#202020] focus:ring-0"
                />
                <span
                  className={`font-normal ${
                    t.status === 'done' ? 'line-through text-[#888888]' : 'text-[#202020]'
                  }`}
                >
                  {t.title}
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] uppercase font-mono ${
                    t.priority === 'urgent'
                      ? 'bg-rose-50 text-rose-700'
                      : t.priority === 'high'
                      ? 'bg-amber-50 text-amber-700'
                      : 'bg-[#FAFAFA] text-[#777777]'
                  }`}
                >
                  {t.priority}
                </span>
                <span className="text-[11px] font-mono text-[#888888]">{t.dueDate || 'No date'}</span>
                <button
                  onClick={() => deleteTask(t.id)}
                  className="text-[#888888] hover:text-rose-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      </div>
    </div>
  );
};
