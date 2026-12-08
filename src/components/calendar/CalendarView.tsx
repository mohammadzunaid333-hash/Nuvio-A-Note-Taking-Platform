import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  CheckSquare
} from 'lucide-react';

export const CalendarView: React.FC = () => {
  const { tasks, createTask, toggleTaskStatus } = useApp();

  const [currentDate, setCurrentDate] = useState(new Date(2026, 2, 1)); // March 2026
  const [selectedDayTasks, setSelectedDayTasks] = useState<string | null>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 w-full overflow-y-auto bg-white text-[#202020]">
      <div className="max-w-5xl mx-auto w-full px-4 sm:px-8 md:px-12 py-6 space-y-6">
        {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-[#EAEAEA]">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#202020]">
            Calendar & Deadlines
          </h1>
          <p className="text-xs text-[#777777] mt-0.5">
            Overview of scheduled workspace deliverables and task milestones.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 border border-[#EAEAEA] rounded p-0.5">
            <button
              onClick={handlePrevMonth}
              className="p-1 rounded hover:bg-[#F5F5F5] text-[#777777]"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs font-medium px-2 text-[#202020]">
              {monthNames[month]} {year}
            </span>
            <button
              onClick={handleNextMonth}
              className="p-1 rounded hover:bg-[#F5F5F5] text-[#777777]"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="border border-[#EAEAEA] rounded-md overflow-hidden bg-white">
        {/* Days Header */}
        <div className="grid grid-cols-7 border-b border-[#EAEAEA] bg-[#FAFAFA] text-[11px] font-semibold text-[#777777] text-center py-2">
          <span>Sun</span>
          <span>Mon</span>
          <span>Tue</span>
          <span>Wed</span>
          <span>Thu</span>
          <span>Fri</span>
          <span>Sat</span>
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 divide-x divide-y divide-[#EAEAEA]">
          {/* Empty cells before first day */}
          {Array.from({ length: firstDayIndex }).map((_, i) => (
            <div key={`empty-${i}`} className="min-h-24 p-1.5 bg-[#FAFAFA]/50" />
          ))}

          {/* Day cells */}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const dayNum = i + 1;
            const dayStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
            const dayTasks = tasks.filter((t) => t.dueDate === dayStr);

            return (
              <div
                key={dayNum}
                onClick={() => setSelectedDayTasks(dayStr)}
                className="min-h-24 p-2 bg-white hover:bg-[#FBFBFB] transition-colors flex flex-col justify-between cursor-pointer group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-[#555555] group-hover:text-[#202020]">
                    {dayNum}
                  </span>
                  {dayTasks.length > 0 && (
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
                  )}
                </div>

                <div className="space-y-1 mt-1 flex-1 overflow-hidden">
                  {dayTasks.slice(0, 2).map((t) => (
                    <div
                      key={t.id}
                      className={`text-[10px] px-1 py-0.5 rounded truncate ${
                        t.status === 'done'
                          ? 'bg-[#FAFAFA] line-through text-[#888888]'
                          : 'bg-indigo-50 text-indigo-700 font-medium'
                      }`}
                    >
                      {t.title}
                    </div>
                  ))}
                  {dayTasks.length > 2 && (
                    <span className="text-[9px] text-[#888888]">
                      +{dayTasks.length - 2} more
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Day Tasks Modal / Drawer */}
      {selectedDayTasks && (
        <div className="p-4 rounded-md border border-[#EAEAEA] bg-[#FAFAFA] space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-[#202020]">
              Tasks for {selectedDayTasks}
            </span>
            <button
              onClick={() => setSelectedDayTasks(null)}
              className="text-[#777777] hover:text-[#202020]"
            >
              Close
            </button>
          </div>

          <div className="space-y-1.5">
            {tasks.filter((t) => t.dueDate === selectedDayTasks).length > 0 ? (
              tasks
                .filter((t) => t.dueDate === selectedDayTasks)
                .map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center gap-2 p-2 bg-white rounded border border-[#EAEAEA]"
                  >
                    <input
                      type="checkbox"
                      checked={t.status === 'done'}
                      onChange={() => toggleTaskStatus(t.id)}
                      className="rounded text-[#202020]"
                    />
                    <span className={t.status === 'done' ? 'line-through text-[#888888]' : 'text-[#202020]'}>
                      {t.title}
                    </span>
                  </div>
                ))
            ) : (
              <p className="text-[#777777]">No tasks scheduled for this day.</p>
            )}
          </div>
        </div>
      )}
      </div>
    </div>
  );
};
