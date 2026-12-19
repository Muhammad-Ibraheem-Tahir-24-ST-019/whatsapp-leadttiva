import React, { useState } from 'react';
import { 
  ChevronLeft, ChevronRight, Calendar, CheckSquare, Square, 
  Clock, ShieldAlert, CheckCircle2, User, Search
} from 'lucide-react';
import { LeadCRM, CRMTask } from '../types';

interface TaskCalendarViewProps {
  leads: LeadCRM[];
  onSelectLead: (lead: LeadCRM) => void;
  onUpdateLead: (updatedLead: LeadCRM) => void;
}

export default function TaskCalendarView({ 
  leads, 
  onSelectLead, 
  onUpdateLead 
}: TaskCalendarViewProps) {
  // We initialize the calendar to July 2026 to align with the database's mock leads data
  const [currentDate, setCurrentDate] = useState<Date>(new Date(2026, 6, 1));
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | 'High' | 'Medium' | 'Low'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Year and Month
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleGoToToday = () => {
    // Standard system today or default to July 2026 to see tasks
    setCurrentDate(new Date(2026, 6, 1));
  };

  // Generate days in the monthly grid
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0 is Sunday, 6 is Saturday
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  // Generate grid days (42 cells: 6 rows * 7 columns)
  const calendarCells: {
    day: number;
    dateString: string;
    isCurrentMonth: boolean;
  }[] = [];

  // Padding from previous month
  for (let i = firstDayOfMonth - 1; i >= 0; i--) {
    const prevDay = daysInPrevMonth - i;
    const prevMonthDate = new Date(year, month - 1, prevDay);
    const dateStr = prevMonthDate.toISOString().split('T')[0];
    calendarCells.push({
      day: prevDay,
      dateString: dateStr,
      isCurrentMonth: false
    });
  }

  // Days in current month
  for (let d = 1; d <= daysInMonth; d++) {
    const currentMonthDate = new Date(year, month, d);
    // Offset for local timezone string formatting
    const yyyy = currentMonthDate.getFullYear();
    const mm = String(currentMonthDate.getMonth() + 1).padStart(2, '0');
    const dd = String(currentMonthDate.getDate()).padStart(2, '0');
    const dateStr = `${yyyy}-${mm}-${dd}`;
    calendarCells.push({
      day: d,
      dateString: dateStr,
      isCurrentMonth: true
    });
  }

  // Padding for next month to complete 42 cells
  const totalCellsNeeded = 42;
  const nextMonthPadding = totalCellsNeeded - calendarCells.length;
  for (let d = 1; d <= nextMonthPadding; d++) {
    const nextMonthDate = new Date(year, month + 1, d);
    const dateStr = nextMonthDate.toISOString().split('T')[0];
    calendarCells.push({
      day: d,
      dateString: dateStr,
      isCurrentMonth: false
    });
  }

  // Extract all tasks with their associated Lead parent details
  const allTasksWithLeads = leads.flatMap(lead => 
    lead.tasks.map(task => ({
      ...task,
      lead
    }))
  );

  // Filter tasks based on query and headers
  const filteredTasks = allTasksWithLeads.filter(item => {
    // Status Filter
    if (statusFilter === 'pending' && item.completed) return false;
    if (statusFilter === 'completed' && !item.completed) return false;

    // Priority Filter
    if (priorityFilter !== 'all' && item.priority !== priorityFilter) return false;

    // Search Query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      const matchTitle = item.title.toLowerCase().includes(query);
      const matchCompany = item.lead.company.toLowerCase().includes(query);
      return matchTitle || matchCompany;
    }

    return true;
  });

  // Toggle task checkbox
  const handleToggleTask = (lead: LeadCRM, taskId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid selecting the lead
    const updatedTasks = lead.tasks.map(t => 
      t.id === taskId ? { ...t, completed: !t.completed } : t
    );
    const updatedLead: LeadCRM = {
      ...lead,
      tasks: updatedTasks,
      activities: [
        {
          id: `act_cal_${Date.now()}`,
          type: 'System',
          description: `Task status changed in Calendar view: "${lead.tasks.find(t => t.id === taskId)?.title}"`,
          date: new Date().toISOString().split('T')[0]
        },
        ...lead.activities
      ]
    };
    onUpdateLead(updatedLead);
  };

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const weekdayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className="border-[3px] border-black dark:border-white bg-white dark:bg-zinc-900 rounded-2xl p-5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.05)] transition-colors">
      
      {/* Calendar Header Control Toolbar */}
      <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 border-b-2 border-black dark:border-zinc-700 pb-4 mb-4">
        
        {/* Left: Navigator */}
        <div className="flex items-center gap-3">
          <div className="border-2 border-black dark:border-zinc-700 bg-[#EAF4FF] dark:bg-zinc-800 p-2.5 rounded-xl">
            <Calendar className="w-5 h-5 text-[#0F3D91] dark:text-indigo-400" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-black dark:text-white flex items-center gap-2">
              {monthNames[month]} {year}
            </h2>
            <p className="text-[10px] font-mono font-bold text-gray-400 dark:text-zinc-500 uppercase">
              Monthly Task Grid Router
            </p>
          </div>
        </div>

        {/* Center: Month Switcher */}
        <div className="flex items-center gap-1 border-2 border-black dark:border-zinc-700 p-1 rounded-xl bg-white dark:bg-zinc-950 font-mono text-xs">
          <button
            onClick={handlePrevMonth}
            className="p-1.5 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-lg cursor-pointer text-black dark:text-white transition-colors"
            title="Previous Month"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          
          <button
            onClick={handleGoToToday}
            className="px-3 py-1 bg-gray-100 hover:bg-black hover:text-white dark:bg-zinc-800 dark:hover:bg-white dark:hover:text-black rounded-lg font-bold text-xs cursor-pointer text-black dark:text-white transition-colors"
          >
            Go to July '26
          </button>

          <button
            onClick={handleNextMonth}
            className="p-1.5 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-lg cursor-pointer text-black dark:text-white transition-colors"
            title="Next Month"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Right: Search / Filters bar */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Search */}
          <div className="relative flex-1 md:flex-initial">
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full md:w-44 border-2 border-black dark:border-zinc-700 rounded-xl pl-8 pr-2.5 py-1.5 text-xs bg-white dark:bg-zinc-900 text-black dark:text-white font-bold focus:outline-none"
            />
            <Search className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="border-2 border-black dark:border-zinc-700 bg-white dark:bg-zinc-900 text-black dark:text-white rounded-xl px-2 py-1.5 text-xs font-mono font-bold cursor-pointer focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending Only</option>
            <option value="completed">Completed Only</option>
          </select>

          {/* Priority Filter */}
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as any)}
            className="border-2 border-black dark:border-zinc-700 bg-white dark:bg-zinc-900 text-black dark:text-white rounded-xl px-2 py-1.5 text-xs font-mono font-bold cursor-pointer focus:outline-none"
          >
            <option value="all">All Priorities</option>
            <option value="High">High Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="Low">Low Priority</option>
          </select>
        </div>

      </div>

      {/* Week Days Row */}
      <div className="grid grid-cols-7 gap-2 text-center font-mono font-black text-xs uppercase text-gray-500 dark:text-zinc-400 mb-2">
        {weekdayNames.map(dayName => (
          <div key={dayName} className="py-1">{dayName}</div>
        ))}
      </div>

      {/* Monthly Days Calendar Matrix (6 rows * 7 columns = 42 cells) */}
      <div className="grid grid-cols-7 gap-2 bg-gray-100 dark:bg-zinc-950 p-2 rounded-2xl border-2 border-black dark:border-zinc-800">
        {calendarCells.map((cell, idx) => {
          // Find filtered tasks for this cell date
          const tasksForDay = filteredTasks.filter(t => t.dueDate === cell.dateString);

          return (
            <div
              key={`${cell.dateString}-${idx}`}
              className={`min-h-[105px] border-2 border-black/10 dark:border-zinc-800 rounded-xl p-1.5 flex flex-col justify-between transition-colors ${
                cell.isCurrentMonth 
                  ? 'bg-white dark:bg-zinc-900 text-black dark:text-white' 
                  : 'bg-gray-50/70 dark:bg-zinc-900/30 text-gray-400 dark:text-zinc-600'
              }`}
            >
              {/* Day Number Row */}
              <div className="flex justify-between items-center mb-1 font-mono">
                <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-md ${
                  cell.dateString === '2026-07-01' // Current simulated workspace target date
                    ? 'bg-[#0F3D91] text-white'
                    : ''
                }`}>
                  {cell.day}
                </span>
                {tasksForDay.length > 0 && (
                  <span className="bg-amber-100 dark:bg-amber-950/40 text-amber-800 dark:text-amber-400 font-extrabold text-[9px] px-1 rounded-md">
                    {tasksForDay.length} {tasksForDay.length === 1 ? 'task' : 'tasks'}
                  </span>
                )}
              </div>

              {/* Day Tasks Stack */}
              <div className="flex-1 space-y-1 overflow-y-auto max-h-[75px] scrollbar-thin">
                {tasksForDay.map(task => (
                  <div
                    key={task.id}
                    onClick={() => onSelectLead(task.lead)}
                    className={`group text-left border rounded-md p-1 leading-tight hover:border-black dark:hover:border-white transition-all cursor-pointer ${
                      task.completed 
                        ? 'bg-gray-50 dark:bg-zinc-800/40 opacity-60 border-gray-200 dark:border-zinc-800 line-through' 
                        : task.priority === 'High'
                          ? 'bg-red-50 dark:bg-red-950/20 text-red-900 dark:text-red-300 border-red-200 dark:border-red-900/60'
                          : task.priority === 'Medium'
                            ? 'bg-amber-50 dark:bg-amber-950/20 text-amber-900 dark:text-amber-300 border-amber-200 dark:border-amber-900/60'
                            : 'bg-blue-50 dark:bg-blue-950/20 text-blue-900 dark:text-blue-300 border-blue-200 dark:border-blue-900/60'
                    }`}
                  >
                    {/* Task Title & Checkbox */}
                    <div className="flex items-start gap-1 justify-between">
                      <p className="text-[9px] font-extrabold leading-tight break-words flex-1 pr-1">
                        {task.title}
                      </p>
                      <button
                        onClick={(e) => handleToggleTask(task.lead, task.id, e)}
                        className="text-gray-500 hover:text-black dark:hover:text-white focus:outline-none transition-colors"
                        title={task.completed ? "Mark as Pending" : "Mark as Completed"}
                      >
                        {task.completed ? (
                          <CheckSquare className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Square className="w-3 h-3" />
                        )}
                      </button>
                    </div>

                    {/* Company Tag */}
                    <div className="flex justify-between items-center mt-0.5 text-[7.5px] font-mono uppercase text-gray-500 dark:text-zinc-400 font-bold">
                      <span className="truncate max-w-[55px]">{task.lead.company}</span>
                      <span className="opacity-0 group-hover:opacity-100 text-[#0F3D91] dark:text-indigo-400 font-black transition-opacity">
                        VIEW ➔
                      </span>
                    </div>

                  </div>
                ))}
              </div>

            </div>
          );
        })}
      </div>

      {/* Calendar Legend Info Panel */}
      <div className="flex flex-wrap items-center justify-between border-2 border-black dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800/40 p-3 rounded-xl mt-4 font-mono text-[9px] font-bold text-gray-500 gap-2">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 text-black dark:text-white">
            <span className="w-2.5 h-2.5 rounded-md bg-red-100 border border-red-300 dark:bg-red-950/20 dark:border-red-900/60 inline-block"></span> High Priority
          </span>
          <span className="flex items-center gap-1 text-black dark:text-white">
            <span className="w-2.5 h-2.5 rounded-md bg-amber-100 border border-amber-300 dark:bg-amber-950/20 dark:border-amber-900/60 inline-block"></span> Medium Priority
          </span>
          <span className="flex items-center gap-1 text-black dark:text-white">
            <span className="w-2.5 h-2.5 rounded-md bg-blue-100 border border-blue-300 dark:bg-blue-950/20 dark:border-blue-900/60 inline-block"></span> Low Priority
          </span>
        </div>
        <span className="uppercase text-[#0F3D91] dark:text-indigo-400">
          💡 Click calendar tasks to instantly inspect outbound logs & details
        </span>
      </div>

    </div>
  );
}
