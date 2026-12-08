import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Database,
  Table as TableIcon,
  LayoutGrid,
  Image as GalleryIcon,
  Plus,
  Trash2,
  Download,
  Search
} from 'lucide-react';
import { DatabaseRow } from '../../types';

export const DatabasesView: React.FC = () => {
  const { databases, createDatabaseRow, updateDatabaseRow, deleteDatabaseRow, showToast } = useApp();

  const [viewType, setViewType] = useState<'table' | 'board' | 'gallery'>('table');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredRows = databases.filter((row) => {
    const matchesPriority = filterPriority === 'all' || row.priority.toLowerCase() === filterPriority.toLowerCase();
    const matchesQuery = row.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         row.assignee.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesPriority && matchesQuery;
  });

  const handleExportCSV = () => {
    const headers = 'ID,Name,Status,Priority,Due Date,Assignee,Progress\n';
    const rows = databases.map((r) =>
      `"${r.id}","${r.name}","${r.status}","${r.priority}","${r.dueDate}","${r.assignee}","${r.progress}%"`
    ).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `database-${Date.now()}.csv`;
    a.click();
    showToast('Database exported as CSV', undefined, 'success');
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 w-full overflow-y-auto bg-white text-[#202020]">
      <div className="max-w-5xl mx-auto w-full px-4 sm:px-8 md:px-12 py-6 space-y-6">
        {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EAEAEA]">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#202020]">Databases</h1>
          <p className="text-xs text-[#777777] mt-0.5">
            Relational multi-property databases with table, board, and card views.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex p-0.5 bg-[#FAFAFA] border border-[#EAEAEA] rounded text-xs">
            <button
              onClick={() => setViewType('table')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded ${viewType === 'table' ? 'bg-white shadow-2xs font-medium text-[#202020]' : 'text-[#777777]'}`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span>Table</span>
            </button>
            <button
              onClick={() => setViewType('board')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded ${viewType === 'board' ? 'bg-white shadow-2xs font-medium text-[#202020]' : 'text-[#777777]'}`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Board</span>
            </button>
            <button
              onClick={() => setViewType('gallery')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded ${viewType === 'gallery' ? 'bg-white shadow-2xs font-medium text-[#202020]' : 'text-[#777777]'}`}
            >
              <GalleryIcon className="w-3.5 h-3.5" />
              <span>Cards</span>
            </button>
          </div>

          <button
            onClick={handleExportCSV}
            className="p-1.5 rounded border border-[#EAEAEA] bg-white text-[#777777] hover:text-[#202020]"
            title="Export CSV"
          >
            <Download className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => createDatabaseRow({ name: 'Untitled Record' })}
            className="flex items-center gap-1 px-3 py-1.5 bg-[#202020] hover:bg-[#333333] text-white rounded text-xs font-medium"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Record</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search records..."
              className="bg-[#FAFAFA] border border-[#EAEAEA] rounded pl-8 pr-3 py-1.5 text-xs text-[#202020] focus:outline-none"
            />
            <Search className="w-3.5 h-3.5 text-[#999999] absolute left-2.5 top-2" />
          </div>

          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="bg-[#FAFAFA] border border-[#EAEAEA] rounded px-2.5 py-1.5 text-xs text-[#555555]"
          >
            <option value="all">All Priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
          </select>
        </div>

        <span className="text-[#888888] font-mono text-[11px]">
          {filteredRows.length} records
        </span>
      </div>

      {/* Table View */}
      {viewType === 'table' && (
        <div className="border border-[#EAEAEA] rounded-md overflow-hidden bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAFAFA] border-b border-[#EAEAEA] text-[#777777] font-semibold text-[11px]">
                <tr>
                  <th className="p-2.5 pl-4">Record Name</th>
                  <th className="p-2.5">Status</th>
                  <th className="p-2.5">Priority</th>
                  <th className="p-2.5">Due Date</th>
                  <th className="p-2.5">Assignee</th>
                  <th className="p-2.5">Progress</th>
                  <th className="p-2.5 pr-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA]">
                {filteredRows.map((row) => (
                  <tr key={row.id} className="hover:bg-[#F5F5F5] transition-colors">
                    <td className="p-2.5 pl-4 font-medium text-[#202020]">
                      <input
                        type="text"
                        value={row.name}
                        onChange={(e) => updateDatabaseRow(row.id, { name: e.target.value })}
                        className="bg-transparent border-none text-xs text-[#202020] focus:outline-none w-full"
                      />
                    </td>
                    <td className="p-2.5">
                      <select
                        value={row.status}
                        onChange={(e) => updateDatabaseRow(row.id, { status: e.target.value })}
                        className="bg-white rounded px-2 py-0.5 text-[11px] text-[#202020] border border-[#EAEAEA]"
                      >
                        <option value="To Do">To Do</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Done">Done</option>
                      </select>
                    </td>
                    <td className="p-2.5">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] uppercase font-mono ${
                          row.priority === 'Urgent'
                            ? 'bg-rose-50 text-rose-700'
                            : row.priority === 'High'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-[#FAFAFA] text-[#777777]'
                        }`}
                      >
                        {row.priority}
                      </span>
                    </td>
                    <td className="p-2.5 font-mono text-[#777777] text-[11px]">{row.dueDate}</td>
                    <td className="p-2.5 text-[#555555]">{row.assignee}</td>
                    <td className="p-2.5">
                      <div className="flex items-center gap-1.5">
                        <div className="w-16 bg-[#EAEAEA] h-1.5 rounded-full overflow-hidden">
                          <div
                            className="bg-indigo-600 h-full rounded-full"
                            style={{ width: `${row.progress}%` }}
                          />
                        </div>
                        <span className="font-mono text-[10px] text-[#888888]">{row.progress}%</span>
                      </div>
                    </td>
                    <td className="p-2.5 pr-4 text-right">
                      <button
                        onClick={() => deleteDatabaseRow(row.id)}
                        className="text-[#888888] hover:text-rose-600 p-0.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Board View */}
      {viewType === 'board' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {['To Do', 'In Progress', 'Done'].map((st) => {
            const list = filteredRows.filter((r) => r.status === st);
            return (
              <div key={st} className="p-3 rounded-md bg-[#FAFAFA] border border-[#EAEAEA] space-y-2">
                <div className="flex items-center justify-between pb-1 border-b border-[#EAEAEA] text-xs font-semibold text-[#777777]">
                  <span>{st}</span>
                  <span className="font-mono text-[10px] text-[#888888]">{list.length}</span>
                </div>
                <div className="space-y-1.5">
                  {list.map((row) => (
                    <div
                      key={row.id}
                      className="p-2.5 rounded bg-white border border-[#EAEAEA] space-y-1 text-xs"
                    >
                      <p className="font-medium text-[#202020]">{row.name}</p>
                      <div className="flex items-center justify-between text-[10px] text-[#777777]">
                        <span>{row.assignee}</span>
                        <span className="font-mono">{row.priority}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Gallery View */}
      {viewType === 'gallery' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {filteredRows.map((row) => (
            <div
              key={row.id}
              className="p-4 rounded-md bg-white border border-[#EAEAEA] space-y-2 text-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#FAFAFA] border border-[#EAEAEA] text-[#777777]">
                  {row.status}
                </span>
                <span className="text-[10px] font-mono text-[#888888]">{row.priority}</span>
              </div>
              <p className="font-medium text-[#202020]">{row.name}</p>
              <p className="text-[11px] text-[#777777]">Assignee: {row.assignee}</p>
            </div>
          ))}
        </div>
      )}
      </div>
    </div>
  );
};
