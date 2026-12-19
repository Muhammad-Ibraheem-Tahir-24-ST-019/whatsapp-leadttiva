import React, { useState } from 'react';
import { LeadCRM, LeadStatus, CRMNote, CRMTask, CRMActivity, CRMFile } from '../types';
import { 
  Users, Plus, Calendar, Clock, Sparkles, CheckSquare, Square, 
  Trash2, Mail, Phone, Globe, DollarSign, NotebookPen, FileText, 
  User, CheckCircle2, AlertCircle, ArrowRight, Kanban, ArrowUpRight, Download
} from 'lucide-react';
import TaskCalendarView from './TaskCalendarView';
import EmailVerificationSystem from './EmailVerificationSystem';
import { auth } from '../lib/firebase';

interface CRMViewProps {
  leads: LeadCRM[];
  onUpdateLead: (lead: LeadCRM) => void;
  onDeleteLead: (id: string) => void;
  selectedLead: LeadCRM | null;
  onSelectLead: (lead: LeadCRM | null) => void;
}

function RelationshipGraphPanel({ lead }: { lead: LeadCRM }) {
  const [selectedNode, setSelectedNode] = useState<string>('company');

  // Define position mappings
  const nodes = {
    company: { x: 200, y: 110, label: lead.company, role: 'Company Master', color: 'fill-indigo-600 dark:fill-indigo-500 text-white', icon: '🏢' },
    contact: { x: 85, y: 65, label: lead.contactPerson, role: 'Key Contact', color: 'fill-emerald-500 text-white', icon: '👤' },
    website: { x: 315, y: 65, label: lead.website.replace('https://', ''), role: 'Tech Domain', color: 'fill-sky-500 text-white', icon: '🌐' },
    assigned: { x: 75, y: 170, label: lead.assignedUser || 'Advisor', role: 'Assigned Representative', color: 'fill-amber-500 text-white', icon: '💼' },
    geography: { x: 325, y: 170, label: `${lead.city}, ${lead.country}`, role: 'Market Region', color: 'fill-rose-500 text-white', icon: '📍' },
    pipeline: { x: 200, y: 35, label: `$${lead.revenuePotential.toLocaleString()}`, role: 'Pipeline Value', color: 'fill-yellow-500 text-black', icon: '💰' }
  };

  const getDetails = (nodeId: string) => {
    switch (nodeId) {
      case 'company':
        return {
          title: lead.company,
          subtitle: 'Enterprise master ledger record',
          description: `The single source of truth for all interactions, audits, and sales sequences for ${lead.company}. Highly responsive sales pipelines and diagnostic history logs are attached to this node.`,
          metrics: [
            { label: 'AI Score Fit', value: `${lead.aiScore}% Fit` },
            { label: 'Current Pipeline Stage', value: lead.status }
          ]
        };
      case 'contact':
        return {
          title: lead.contactPerson,
          subtitle: 'Verified point of contact',
          description: `Primary decision maker for contract sign-offs and digital overhaul pitches. All communications, draft briefs, and proposals are routed to their designated address.`,
          metrics: [
            { label: 'Email Channel', value: lead.email },
            { label: 'Phone Line', value: lead.phone || 'None listed' }
          ]
        };
      case 'website':
        return {
          title: lead.website,
          subtitle: 'Technical Audit Target URL',
          description: `The active target viewport crawled by the Leadttiva platform. Web performance scores, mobile responsiveness checklists, and digital speed opportunities are calculated against this endpoint.`,
          metrics: [
            { label: 'SSL check', value: lead.aiScore > 88 ? 'Verified SECURE' : 'STANDARD PORT 443' },
            { label: 'Platform Fit Index', value: `${lead.aiScore}% Opportunity` }
          ]
        };
      case 'assigned':
        return {
          title: lead.assignedUser || 'Tahhir Ibraheem',
          subtitle: 'Active Sales Development Representative (SDR)',
          description: `The dedicated market specialist assigned to manage the client relationship, schedule introductory zoom calls, and conduct interactive technical audits.`,
          metrics: [
            { label: 'Rep Role', value: 'Lead Automation Architect' },
            { label: 'SDR Workspace', value: 'Direct Hub' }
          ]
        };
      case 'geography':
        return {
          title: `${lead.city}, ${lead.country}`,
          subtitle: 'Geographic market segment',
          description: `Target regional segment classified under international market intelligence metrics. Economic indexes, local timezone offsets, and localized ease of doing business variables apply to this scope.`,
          metrics: [
            { label: 'Industry Sector', value: lead.industry || 'Logistics' },
            { label: 'Region Context', value: lead.country }
          ]
        };
      case 'pipeline':
        return {
          title: `$${lead.revenuePotential.toLocaleString()}`,
          subtitle: 'Contract value estimation',
          description: `Projected agency service revenue potential based on custom platform setup, modern design overhauls, SEO maps optimization, and full-stack API integration fees.`,
          metrics: [
            { label: 'Lead Priority', value: lead.priority },
            { label: 'Estimated ROI Ratio', value: '4.8x annualized value' }
          ]
        };
      default:
        return null;
    }
  };

  const details = getDetails(selectedNode);

  return (
    <div className="p-6 space-y-5 max-h-[620px] overflow-y-auto scrollbar-thin text-black dark:text-white">
      <div>
        <h4 className="font-extrabold text-xs text-black dark:text-white uppercase font-mono tracking-wider flex items-center gap-1.5 mb-1">
          🕸 Enterprise Relationship Graph Node
        </h4>
        <p className="text-[10px] text-gray-500 dark:text-zinc-400 font-mono font-bold uppercase">
          Master Record Graph linking CRM telemetry nodes. Click nodes to drill-down details.
        </p>
      </div>

      {/* SVG Canvas Container */}
      <div className="border-[2px] border-black dark:border-zinc-700 bg-[#EAF4FF]/40 dark:bg-zinc-850 p-4 rounded-xl flex items-center justify-center relative">
        <svg viewBox="0 0 400 220" className="w-full max-w-sm h-auto select-none">
          {/* Connection Lines with interactive styles */}
          {Object.keys(nodes).map((key) => {
            if (key === 'company') return null;
            const n = nodes[key as keyof typeof nodes];
            const isSelected = selectedNode === key;
            return (
              <line
                key={key}
                x1={nodes.company.x}
                y1={nodes.company.y}
                x2={n.x}
                y2={n.y}
                stroke={isSelected ? '#0F3D91' : '#A1A1AA'}
                strokeWidth={isSelected ? '2.5' : '1.5'}
                strokeDasharray={isSelected ? 'none' : '4 4'}
                className="transition-all duration-300"
              />
            );
          })}

          {/* Render Circles */}
          {Object.keys(nodes).map((key) => {
            const n = nodes[key as keyof typeof nodes];
            const isCenter = key === 'company';
            const isSelected = selectedNode === key;
            const radius = isCenter ? 24 : 16;

            return (
              <g 
                key={key} 
                className="cursor-pointer group"
                onClick={() => setSelectedNode(key)}
              >
                {/* Node outer outline */}
                <circle
                  cx={n.x}
                  cy={n.y}
                  r={radius + 4}
                  fill="transparent"
                  stroke={isSelected ? '#000000' : 'transparent'}
                  strokeWidth="2"
                  className="transition-all duration-200"
                />
                
                {/* Node fill circle */}
                <circle
                  cx={n.x}
                  cy={n.y}
                  r={radius}
                  className={`${n.color} stroke-black dark:stroke-zinc-700 stroke-[2px] group-hover:scale-110 transition-transform duration-200`}
                />

                {/* Icon Text center */}
                <text
                  x={n.x}
                  y={n.y + 4}
                  textAnchor="middle"
                  className="text-sm font-bold pointer-events-none"
                >
                  {n.icon}
                </text>

                {/* Simple Label tag below/above circles */}
                <text
                  x={n.x}
                  y={n.y + (isCenter ? 36 : 26)}
                  textAnchor="middle"
                  className="text-[9px] font-mono font-extrabold fill-black dark:fill-zinc-200"
                >
                  {n.role}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Legend float */}
        <div className="absolute bottom-2 right-2 border border-black dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2 py-1 rounded text-[8px] font-mono font-bold uppercase flex gap-2">
          <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span> Master</span>
          <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Attributes</span>
        </div>
      </div>

      {/* Selected Node Details Card */}
      {details && (
        <div className="border-[2px] border-black dark:border-zinc-700 bg-[#EAF4FF]/20 dark:bg-zinc-800/40 p-4 rounded-xl space-y-3 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,0.05)] text-left">
          <div className="flex justify-between items-start gap-2 border-b border-black/10 dark:border-white/10 pb-2">
            <div>
              <p className="text-[10px] font-mono font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">{details.subtitle}</p>
              <h5 className="font-extrabold text-sm text-black dark:text-white">{details.title}</h5>
            </div>
            <span className="px-2 py-0.5 border border-black dark:border-zinc-600 bg-white dark:bg-zinc-900 rounded font-mono text-[9px] font-black uppercase">
              {selectedNode}
            </span>
          </div>

          <p className="text-xs font-medium text-gray-700 dark:text-zinc-300 leading-relaxed font-sans">
            {details.description}
          </p>

          <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[10px]">
            {details.metrics.map((m, idx) => (
              <div key={idx} className="bg-white dark:bg-zinc-900 p-2 border border-black dark:border-zinc-700 rounded">
                <p className="text-gray-400 dark:text-zinc-500 font-bold uppercase">{m.label}</p>
                <p className="text-black dark:text-zinc-100 font-extrabold truncate" title={m.value}>{m.value}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function CRMView({
  leads,
  onUpdateLead,
  onDeleteLead,
  selectedLead,
  onSelectLead
}: CRMViewProps) {
  
  const [newNote, setNewNote] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');
  
  // Kanban board per-column pagination visible limit
  const [visibleCounts, setVisibleCounts] = useState<Record<LeadStatus, number>>({
    'New': 6,
    'Contacted': 6,
    'In Discussion': 6,
    'Qualified': 6,
    'Meeting Scheduled': 6,
    'Proposal Sent': 6,
    'Negotiation': 6,
    'Follow-up Required': 6,
    'Won': 6,
    'Lost': 6
  });

  // Deterministic custom colored label styling for Kanban CRM cards and detail view
  const getLabelStyles = (label: string) => {
    let hash = 0;
    for (let i = 0; i < label.length; i++) {
      hash = label.charCodeAt(i) + ((hash << 5) - hash);
    }
    const colors = [
      { bg: 'bg-emerald-50 dark:bg-emerald-950/30', text: 'text-emerald-700 dark:text-emerald-300', border: 'border-emerald-200 dark:border-emerald-800' },
      { bg: 'bg-indigo-50 dark:bg-indigo-950/30', text: 'text-indigo-700 dark:text-indigo-300', border: 'border-indigo-200 dark:border-indigo-800' },
      { bg: 'bg-sky-50 dark:bg-sky-950/30', text: 'text-sky-700 dark:text-sky-300', border: 'border-sky-200 dark:border-sky-800' },
      { bg: 'bg-amber-50 dark:bg-amber-950/30', text: 'text-amber-700 dark:text-amber-300', border: 'border-amber-200 dark:border-amber-800' },
      { bg: 'bg-rose-50 dark:bg-rose-950/30', text: 'text-rose-700 dark:text-rose-300', border: 'border-rose-200 dark:border-rose-800' },
      { bg: 'bg-purple-50 dark:bg-purple-950/30', text: 'text-purple-700 dark:text-purple-300', border: 'border-purple-200 dark:border-purple-800' },
      { bg: 'bg-teal-50 dark:bg-teal-950/30', text: 'text-teal-700 dark:text-teal-300', border: 'border-teal-200 dark:border-teal-800' }
    ];
    const index = Math.abs(hash) % colors.length;
    return colors[index];
  };

  // View mode switcher: 'board' or 'calendar'
  const [crmViewMode, setCrmViewMode] = useState<'board' | 'calendar'>('board');
  
  // Quick Filters state
  const [priorityFilter, setPriorityFilter] = useState<'All' | 'High' | 'Medium' | 'Low'>('All');
  const [revenueFilter, setRevenueFilter] = useState<'All' | '>10k' | '>25k' | '<10k'>('All');

  // Detail panel subtab
  const [detailTab, setDetailTab] = useState<'profile' | 'timeline' | 'graph'>('profile');

  // Filtered leads
  const filteredLeads = leads.filter(l => {
    const matchesPriority = priorityFilter === 'All' || l.priority === priorityFilter;
    
    let matchesRevenue = true;
    if (revenueFilter === '>10k') {
      matchesRevenue = l.revenuePotential >= 10000;
    } else if (revenueFilter === '>25k') {
      matchesRevenue = l.revenuePotential >= 25000;
    } else if (revenueFilter === '<10k') {
      matchesRevenue = l.revenuePotential < 10000;
    }
    
    return matchesPriority && matchesRevenue;
  });

  // Chronological timeline generator
  const getChronologicalTimeline = (lead: LeadCRM) => {
    const timelineItems: {
      id: string;
      type: string;
      title: string;
      description: string;
      date: string;
    }[] = [];

    // Add activities
    lead.activities.forEach(act => {
      timelineItems.push({
        id: act.id,
        type: act.type,
        title: act.type === 'System' ? 'System Event' : `${act.type} Touchpoint`,
        description: act.description,
        date: act.date
      });
    });

    // Add notes
    lead.notes.forEach(note => {
      timelineItems.push({
        id: note.id,
        type: 'Note',
        title: `Interaction Note by ${note.author}`,
        description: note.content,
        date: note.date
      });
    });

    // Sort by date descending
    return timelineItems.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  };
  
  // Bulk Selection States and handlers
  const [selectedLeadIds, setSelectedLeadIds] = useState<string[]>([]);
  const [bulkConfirmModal, setBulkConfirmModal] = useState<{
    type: 'status' | 'archive';
    statusValue?: LeadStatus;
    count: number;
  } | null>(null);

  const handleBulkChangeStatus = (newStatus: LeadStatus) => {
    if (selectedLeadIds.length === 0) return;
    setBulkConfirmModal({
      type: 'status',
      statusValue: newStatus,
      count: selectedLeadIds.length
    });
  };

  const handleBulkArchive = () => {
    if (selectedLeadIds.length === 0) return;
    setBulkConfirmModal({
      type: 'archive',
      count: selectedLeadIds.length
    });
  };

  const executeBulkStatusChange = (status: LeadStatus) => {
    selectedLeadIds.forEach(id => {
      const lead = leads.find(l => l.id === id);
      if (lead) {
        const updatedLead: LeadCRM = {
          ...lead,
          status,
          activities: [
            {
              id: `act_bulk_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
              type: 'System',
              description: `Lead status updated via bulk status change to: "${status}"`,
              date: new Date().toISOString().split('T')[0]
            },
            ...lead.activities
          ]
        };
        onUpdateLead(updatedLead);
      }
    });
    setSelectedLeadIds([]);
    setBulkConfirmModal(null);
  };

  const executeBulkArchive = () => {
    selectedLeadIds.forEach(id => {
      onDeleteLead(id);
    });
    setSelectedLeadIds([]);
    setBulkConfirmModal(null);
  };

  const exportSelectedLeadsToCSV = () => {
    const selectedLeads = leads.filter(l => selectedLeadIds.includes(l.id));
    if (selectedLeads.length === 0) return;
    
    const headers = ['Company', 'Contact Person', 'Email', 'Phone', 'Website', 'Industry', 'Country', 'City', 'Revenue Potential ($)', 'AI Fit Score (%)', 'Status', 'Priority'];
    const rows = selectedLeads.map(l => [
      `"${l.company.replace(/"/g, '""')}"`,
      `"${l.contactPerson.replace(/"/g, '""')}"`,
      `"${l.email.replace(/"/g, '""')}"`,
      `"${l.phone.replace(/"/g, '""')}"`,
      `"${l.website.replace(/"/g, '""')}"`,
      `"${l.industry.replace(/"/g, '""')}"`,
      `"${l.country.replace(/"/g, '""')}"`,
      `"${l.city.replace(/"/g, '""')}"`,
      l.revenuePotential,
      l.aiScore,
      `"${l.status}"`,
      `"${l.priority}"`
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Leadttiva_Selected_Leads_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // HTML5 Drag and Drop helper states
  const [draggedLeadId, setDraggedLeadId] = useState<string | null>(null);
  const [draggingOverColumn, setDraggingOverColumn] = useState<LeadStatus | null>(null);

  // Define 10 robust Kanban columns matching all LeadStatus stages
  const kanbanColumns: { id: LeadStatus; label: string; colorTheme: string; bgHover: string; badgeBg: string }[] = [
    { id: 'New', label: 'New Lead', colorTheme: 'border-blue-600 text-blue-800 dark:text-blue-400 bg-blue-50/40 dark:bg-blue-950/10', bgHover: 'bg-blue-100/30 dark:bg-blue-950/20', badgeBg: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300' },
    { id: 'Contacted', label: 'Contacted', colorTheme: 'border-amber-500 text-amber-800 dark:text-amber-400 bg-amber-50/40 dark:bg-amber-950/10', bgHover: 'bg-amber-100/30 dark:bg-amber-950/20', badgeBg: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300' },
    { id: 'In Discussion', label: 'In Discussion', colorTheme: 'border-sky-500 text-sky-800 dark:text-sky-400 bg-sky-50/40 dark:bg-sky-950/10', bgHover: 'bg-sky-100/30 dark:bg-sky-950/20', badgeBg: 'bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-300' },
    { id: 'Qualified', label: 'Qualified Pipeline', colorTheme: 'border-purple-500 text-purple-800 dark:text-purple-400 bg-purple-50/40 dark:bg-purple-950/10', bgHover: 'bg-purple-100/30 dark:bg-purple-950/20', badgeBg: 'bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300' },
    { id: 'Meeting Scheduled', label: 'Meeting Scheduled', colorTheme: 'border-pink-500 text-pink-800 dark:text-pink-400 bg-pink-50/40 dark:bg-pink-950/10', bgHover: 'bg-pink-100/30 dark:bg-pink-950/20', badgeBg: 'bg-pink-100 text-pink-800 dark:bg-pink-900/50 dark:text-pink-300' },
    { id: 'Proposal Sent', label: 'Proposal Sent', colorTheme: 'border-orange-500 text-orange-800 dark:text-orange-400 bg-orange-50/40 dark:bg-orange-950/10', bgHover: 'bg-orange-100/30 dark:bg-orange-950/20', badgeBg: 'bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-300' },
    { id: 'Negotiation', label: 'Negotiation', colorTheme: 'border-yellow-600 text-yellow-800 dark:text-yellow-400 bg-yellow-50/40 dark:bg-yellow-950/10', bgHover: 'bg-yellow-100/30 dark:bg-yellow-950/20', badgeBg: 'bg-yellow-100 text-yellow-850 dark:bg-yellow-900/50 dark:text-yellow-300' },
    { id: 'Follow-up Required', label: 'Follow-up Due', colorTheme: 'border-rose-500 text-rose-800 dark:text-rose-400 bg-rose-50/40 dark:bg-rose-950/10', bgHover: 'bg-rose-100/30 dark:bg-rose-950/20', badgeBg: 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-300' },
    { id: 'Won', label: 'Closed Won', colorTheme: 'border-emerald-500 text-emerald-800 dark:text-emerald-400 bg-emerald-50/40 dark:bg-emerald-950/10', bgHover: 'bg-emerald-100/30 dark:bg-emerald-950/20', badgeBg: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300' },
    { id: 'Lost', label: 'Closed Lost', colorTheme: 'border-zinc-500 text-zinc-800 dark:text-zinc-400 bg-zinc-50/40 dark:bg-zinc-950/10', bgHover: 'bg-zinc-100/30 dark:bg-zinc-950/20', badgeBg: 'bg-zinc-100 text-zinc-850 dark:bg-zinc-900/50 dark:text-zinc-300' }
  ];

  // Group Leads dynamically for Kanban view
  const getLeadsInKanbanColumn = (columnId: LeadStatus) => {
    return filteredLeads.filter(l => l.status === columnId);
  };

  // Drag and Drop implementation
  const handleDragStart = (e: React.DragEvent, leadId: string) => {
    setDraggedLeadId(leadId);
    e.dataTransfer.setData('text/plain', leadId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, columnId: LeadStatus) => {
    e.preventDefault();
  };

  const handleDragEnter = (e: React.DragEvent, columnId: LeadStatus) => {
    e.preventDefault();
    setDraggingOverColumn(columnId);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDraggingOverColumn(null);
  };

  const handleDrop = (e: React.DragEvent, targetColumn: LeadStatus) => {
    e.preventDefault();
    setDraggingOverColumn(null);
    const leadId = e.dataTransfer.getData('text/plain') || draggedLeadId;
    if (!leadId) return;

    const leadToMove = leads.find(l => l.id === leadId);
    if (leadToMove) {
      if (leadToMove.status !== targetColumn) {
        // Drop on column assigns the direct matching status value
        moveLeadStage(leadToMove, targetColumn);
      }
    }
    setDraggedLeadId(null);
  };

  // Update Lead Status Stage
  const moveLeadStage = (lead: LeadCRM, newStatus: LeadStatus) => {
    const updatedLead: LeadCRM = {
      ...lead,
      status: newStatus,
      activities: [
        {
          id: `act_${Date.now()}`,
          type: 'System',
          description: `Lead moved to stage: "${newStatus}"`,
          date: new Date().toISOString().split('T')[0]
        },
        ...lead.activities
      ]
    };
    onUpdateLead(updatedLead);
    if (selectedLead?.id === lead.id) {
      onSelectLead(updatedLead);
    }
  };

  // Add Note
  const handleAddNote = () => {
    if (!newNote.trim() || !selectedLead) return;
    
    const note: CRMNote = {
      id: `note_${Date.now()}`,
      content: newNote,
      date: new Date().toISOString().split('T')[0],
      author: auth.currentUser?.displayName || 'Tahhir Ibraheem'
    };

    const updatedLead: LeadCRM = {
      ...selectedLead,
      notes: [note, ...selectedLead.notes],
      activities: [
        {
          id: `act_${Date.now()}`,
          type: 'System',
          description: `New note added: "${newNote.slice(0, 30)}..."`,
          date: new Date().toISOString().split('T')[0]
        },
        ...selectedLead.activities
      ]
    };

    onUpdateLead(updatedLead);
    onSelectLead(updatedLead);
    setNewNote('');
  };

  // Add Task
  const handleAddTask = () => {
    if (!newTaskTitle.trim() || !selectedLead) return;

    const task: CRMTask = {
      id: `task_${Date.now()}`,
      title: newTaskTitle,
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 3 days from now
      completed: false,
      priority: newTaskPriority
    };

    const updatedLead: LeadCRM = {
      ...selectedLead,
      tasks: [...selectedLead.tasks, task],
      activities: [
        {
          id: `act_${Date.now()}`,
          type: 'System',
          description: `Task created: "${newTaskTitle}"`,
          date: new Date().toISOString().split('T')[0]
        },
        ...selectedLead.activities
      ]
    };

    onUpdateLead(updatedLead);
    onSelectLead(updatedLead);
    setNewTaskTitle('');
  };

  // Toggle Task Completion
  const toggleTaskCompletion = (taskId: string) => {
    if (!selectedLead) return;

    const taskToToggle = selectedLead.tasks.find(t => t.id === taskId);
    const updatedTasks = selectedLead.tasks.map(t => 
      t.id === taskId ? { ...t, completed: !t.completed } : t
    );

    const updatedLead: LeadCRM = {
      ...selectedLead,
      tasks: updatedTasks,
      activities: taskToToggle ? [
        {
          id: `act_task_${Date.now()}`,
          type: 'System',
          description: `Task "${taskToToggle.title}" marked as ${!taskToToggle.completed ? 'Completed' : 'Pending'}`,
          date: new Date().toISOString().split('T')[0]
        },
        ...selectedLead.activities
      ] : selectedLead.activities
    };

    onUpdateLead(updatedLead);
    onSelectLead(updatedLead);
  };

  // Delete Task
  const deleteTask = (taskId: string) => {
    if (!selectedLead) return;

    const updatedTasks = selectedLead.tasks.filter(t => t.id !== taskId);
    const updatedLead: LeadCRM = {
      ...selectedLead,
      tasks: updatedTasks
    };

    onUpdateLead(updatedLead);
    onSelectLead(updatedLead);
  };

  return (
    <div className="space-y-6">
      
      {/* Header Pipeline Summary */}
      <div className="border-[3px] border-black dark:border-white bg-white dark:bg-zinc-900 p-5 rounded-2xl flex flex-wrap justify-between items-center gap-4 transition-colors shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] dark:shadow-[3px_3px_0px_0px_rgba(255,255,255,1)]">
        <div>
          <h2 className="text-xl font-extrabold text-black dark:text-white flex items-center gap-2">
            <Users className="text-[#0F3D91] dark:text-indigo-400 w-5 h-5" /> Sales Opportunities CRM Board
          </h2>
          <p className="text-xs text-gray-500 dark:text-zinc-400 font-mono font-bold uppercase pt-1 flex items-center gap-1">
            <span>Total Value pipeline: </span>
            <span className="text-[#0F3D91] dark:text-indigo-400 font-black">${leads.reduce((s, l) => s + l.revenuePotential, 0).toLocaleString()}</span>
          </p>
        </div>
        
        {/* Rapid summary blocks & View Toggle */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap gap-2 text-xs font-mono font-bold">
            <div className="border-[2px] border-black dark:border-zinc-700 bg-[#EAF4FF] dark:bg-zinc-800 text-black dark:text-white px-3 py-1.5 rounded-xl">
              Won: {leads.filter(l => l.status === 'Won').length}
            </div>
            <div className="border-[2px] border-black dark:border-zinc-700 bg-red-100 dark:bg-red-950/40 px-3 py-1.5 rounded-xl text-red-800 dark:text-red-300">
              Lost: {leads.filter(l => l.status === 'Lost').length}
            </div>
            <div className="border-[2px] border-black dark:border-zinc-700 bg-white dark:bg-zinc-850 px-3 py-1.5 rounded-xl text-black dark:text-white">
              Active: {leads.filter(l => !['Won', 'Lost'].includes(l.status)).length}
            </div>
          </div>

          {/* Neobrutalist View Mode Switcher */}
          <div className="flex items-center gap-1 border-2 border-black dark:border-zinc-700 p-1 rounded-xl bg-gray-50 dark:bg-zinc-950 font-mono text-xs font-black">
            <button
              onClick={() => setCrmViewMode('board')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition-all ${
                crmViewMode === 'board'
                  ? 'bg-black text-white dark:bg-white dark:text-black'
                  : 'text-gray-700 dark:text-zinc-300 hover:bg-gray-100 dark:hover:bg-zinc-800'
              }`}
            >
              <Kanban className="w-3.5 h-3.5" /> Board
            </button>
            <button
              onClick={() => setCrmViewMode('calendar')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition-all ${
                crmViewMode === 'calendar'
                  ? 'bg-black text-white dark:bg-white dark:text-black'
                  : 'text-gray-700 dark:text-zinc-300 hover:bg-gray-100 dark:hover:bg-zinc-800'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" /> Tasks Calendar
            </button>
          </div>
        </div>
      </div>

      {/* Bulk Action Controls */}
      <div className="border-[3px] border-black dark:border-white bg-amber-50 dark:bg-zinc-850 p-4 rounded-2xl flex flex-wrap justify-between items-center gap-4 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] dark:shadow-[3px_3px_0px_0px_rgba(255,255,255,1)] transition-all">
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse"></div>
          <div>
            <h3 className="font-extrabold text-xs text-black dark:text-white uppercase font-mono tracking-wider">★ Bulk Operations Portal</h3>
            <p className="text-[10px] text-gray-600 dark:text-zinc-400 font-bold font-mono">
              Selected Leads: <span className="text-amber-600 dark:text-amber-400 font-black">{selectedLeadIds.length}</span> of <span className="font-black">{filteredLeads.length}</span> (filtered)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Toggle Select All */}
          <button
            onClick={() => {
              if (selectedLeadIds.length === filteredLeads.length) {
                setSelectedLeadIds([]);
              } else {
                setSelectedLeadIds(filteredLeads.map(l => l.id));
              }
            }}
            className="border-2 border-black dark:border-zinc-600 bg-white dark:bg-zinc-800 hover:bg-gray-100 dark:hover:bg-zinc-700 text-black dark:text-white px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] dark:shadow-[1px_1px_0px_0px_rgba(255,255,255,0.15)] active:translate-y-[1px]"
          >
            {selectedLeadIds.length === filteredLeads.length ? 'Deselect All' : 'Select All Filtered'}
          </button>

          {/* Bulk Change Status Dropdown */}
          <select 
            disabled={selectedLeadIds.length === 0}
            onChange={(e) => {
              if(e.target.value) {
                handleBulkChangeStatus(e.target.value as LeadStatus);
                e.target.value = '';
              }
            }}
            className="border-2 border-black dark:border-zinc-600 bg-white dark:bg-zinc-800 text-black dark:text-white rounded-xl px-3 py-1.5 text-xs font-bold font-mono focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] dark:shadow-[1px_1px_0px_0px_rgba(255,255,255,0.15)]"
          >
            <option value="">-- Change Status --</option>
            <option value="New">Move to New</option>
            <option value="Contacted">Move to Contacted</option>
            <option value="Qualified">Move to Qualified Pipeline</option>
            <option value="Won">Move to Closed Won</option>
          </select>

          {/* Export Selected to CSV */}
          <button
            disabled={selectedLeadIds.length === 0}
            onClick={exportSelectedLeadsToCSV}
            className="border-2 border-black dark:border-zinc-600 bg-emerald-100 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 rounded-xl px-3.5 py-1.5 text-xs font-bold hover:bg-emerald-200 dark:hover:bg-emerald-900/60 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 cursor-pointer shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] dark:shadow-[1px_1px_0px_0px_rgba(255,255,255,0.15)]"
            title="Download selected leads as a real CSV format file"
          >
            <Download className="w-3.5 h-3.5" /> Export Selected to CSV
          </button>

          {/* Bulk Archive / Delete */}
          <button
            disabled={selectedLeadIds.length === 0}
            onClick={handleBulkArchive}
            className="border-2 border-black dark:border-zinc-600 bg-red-100 dark:bg-red-950/40 text-red-800 dark:text-red-300 rounded-xl px-3.5 py-1.5 text-xs font-bold hover:bg-red-200 dark:hover:bg-red-900/60 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] dark:shadow-[1px_1px_0px_0px_rgba(255,255,255,0.15)]"
          >
            Bulk Archive
          </button>
        </div>
      </div>

      {/* Quick Filter Toolbar */}
      <div className="border-[3px] border-black dark:border-white bg-blue-50/50 dark:bg-zinc-800/55 p-4 rounded-2xl flex flex-wrap justify-between items-center gap-4 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] dark:shadow-[3px_3px_0px_0px_rgba(255,255,255,1)] transition-all">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#0F3D91] dark:text-indigo-400" />
          <div>
            <h3 className="font-extrabold text-xs text-black dark:text-white uppercase font-mono tracking-wider">⚡ Quick Filters</h3>
            <p className="text-[10px] text-gray-500 dark:text-zinc-400 font-bold font-mono">
              Showing <span className="text-[#0F3D91] dark:text-indigo-400 font-black">{filteredLeads.length}</span> of <span className="font-black">{leads.length}</span> leads
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Priority Filters */}
          <div className="flex items-center gap-1.5 border-2 border-black dark:border-zinc-700 bg-white dark:bg-zinc-900 p-1 rounded-xl">
            <span className="text-[9px] font-mono font-bold uppercase px-2 text-gray-400 dark:text-zinc-500">Priority:</span>
            {(['All', 'High', 'Medium', 'Low'] as const).map((p) => (
              <button
                key={p}
                onClick={() => setPriorityFilter(p)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-black font-mono transition-all cursor-pointer ${
                  priorityFilter === p
                    ? 'bg-black text-white dark:bg-white dark:text-black'
                    : 'text-gray-700 dark:text-zinc-300 hover:bg-gray-100 dark:hover:bg-zinc-800'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          {/* Revenue Filters */}
          <div className="flex items-center gap-1.5 border-2 border-black dark:border-zinc-700 bg-white dark:bg-zinc-900 p-1 rounded-xl">
            <span className="text-[9px] font-mono font-bold uppercase px-2 text-gray-400 dark:text-zinc-500">Revenue:</span>
            {[
              { id: 'All', label: 'All' },
              { id: '>10k', label: '>$10k' },
              { id: '>25k', label: '>$25k' },
              { id: '<10k', label: '<$10k' }
            ].map((r) => (
              <button
                key={r.id}
                onClick={() => setRevenueFilter(r.id as any)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-black font-mono transition-all cursor-pointer ${
                  revenueFilter === r.id
                    ? 'bg-black text-white dark:bg-white dark:text-black'
                    : 'text-gray-700 dark:text-zinc-300 hover:bg-gray-100 dark:hover:bg-zinc-800'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          {/* Reset Filters button */}
          {(priorityFilter !== 'All' || revenueFilter !== 'All') && (
            <button
              onClick={() => {
                setPriorityFilter('All');
                setRevenueFilter('All');
              }}
              className="text-[10px] text-red-600 dark:text-red-400 font-bold font-mono hover:underline cursor-pointer"
            >
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Main CRM Grid (Kanban Columns / Calendar view and Selected Lead detail) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {crmViewMode === 'calendar' ? (
          /* Calendar view (Left Spans 7 if lead is selected, else Spans 12) */
          <div className={`${selectedLead ? 'lg:col-span-7' : 'lg:col-span-12'} transition-all duration-300`}>
            <TaskCalendarView 
              leads={leads}
              onSelectLead={onSelectLead}
              onUpdateLead={onUpdateLead}
            />
          </div>
        ) : (
          /* Kanban Board Columns */
          <div className={`${selectedLead ? 'lg:col-span-7' : 'lg:col-span-12'} flex gap-4 overflow-x-auto pb-4 transition-all duration-300 scrollbar-thin`} style={{ minHeight: '580px' }}>
            {kanbanColumns.map((col) => {
              const leadsInColumn = getLeadsInKanbanColumn(col.id);
              const limit = visibleCounts[col.id] || 25;
              const visibleLeads = leadsInColumn.slice(0, limit);
              const isTargeted = draggingOverColumn === col.id;

              return (
                <div 
                  key={col.id}
                  onDragOver={(e) => handleDragOver(e, col.id)}
                  onDragEnter={(e) => handleDragEnter(e, col.id)}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, col.id)}
                  className={`border-[3px] border-black dark:border-zinc-700 rounded-2xl flex flex-col min-h-[500px] w-72 flex-shrink-0 transition-all duration-200 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] dark:shadow-[3px_3px_0px_0px_rgba(255,255,255,0.05)] ${
                    isTargeted 
                      ? 'border-indigo-600 dark:border-indigo-400 bg-indigo-50/50 dark:bg-zinc-800/80 scale-[1.02]' 
                      : 'bg-white dark:bg-zinc-900/60'
                  }`}
                >
                  {/* Column header */}
                  <div className={`border-b-[3px] border-black dark:border-zinc-700 p-3.5 font-extrabold text-xs flex justify-between items-center rounded-t-xl bg-[#EAF4FF] dark:bg-zinc-800 text-black dark:text-white`}>
                    <span className="uppercase font-mono tracking-wider flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-indigo-600 dark:bg-indigo-400"></span>
                      {col.label}
                    </span>
                    <span className="border-[2px] border-black dark:border-zinc-600 bg-white dark:bg-zinc-900 px-2.5 py-0.5 rounded-xl text-[10px] font-mono font-black">
                      {leadsInColumn.length}
                    </span>
                  </div>

                  {/* Lead cards scroll area */}
                  <div className="p-3.5 flex-1 space-y-3.5 max-h-[620px] overflow-y-auto scrollbar-thin">
                    {visibleLeads.map(lead => (
                      <div
                        key={lead.id}
                        draggable={true}
                        onDragStart={(e) => handleDragStart(e, lead.id)}
                        onClick={() => onSelectLead(lead)}
                        className={`border-[2px] border-black dark:border-zinc-700 p-4 rounded-xl text-left hover:translate-y-[-1px] transition-all cursor-pointer bg-white dark:bg-zinc-850 space-y-3 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,0.05)] active:cursor-grabbing ${
                          selectedLead?.id === lead.id ? 'ring-2 ring-[#0F3D91] dark:ring-indigo-400' : ''
                        }`}
                      >
                        <div className="flex justify-between items-start gap-1.5">
                          <div className="flex items-center gap-2 max-w-[70%]">
                            <input 
                              type="checkbox"
                              checked={selectedLeadIds.includes(lead.id)}
                              onChange={(e) => {
                                e.stopPropagation();
                                setSelectedLeadIds(prev => 
                                  prev.includes(lead.id) ? prev.filter(item => item !== lead.id) : [...prev, lead.id]
                                );
                              }}
                              onClick={(e) => e.stopPropagation()}
                              className="w-4 h-4 border-2 border-black dark:border-zinc-600 rounded cursor-pointer accent-[#0F3D91] dark:accent-indigo-500 shrink-0"
                            />
                            <h4 className="font-extrabold text-black dark:text-zinc-100 text-sm truncate">{lead.company}</h4>
                          </div>
                          
                          {/* Hover Tooltip for AI Score Fit */}
                          <div className="relative group/tooltip inline-block shrink-0">
                            <span className="border border-black dark:border-zinc-600 bg-white dark:bg-zinc-900 px-1.5 py-0.5 rounded-xl text-[9px] font-mono font-black text-[#0F3D91] dark:text-indigo-400 cursor-help flex items-center gap-0.5">
                              {lead.aiScore}% Fit
                            </span>
                            
                            <div className="absolute right-0 bottom-full mb-2 w-56 p-3 border-2 border-black bg-white dark:bg-zinc-850 dark:border-zinc-700 text-black dark:text-white rounded-xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] dark:shadow-[3px_3px_0px_0px_rgba(255,255,255,0.15)] text-[11px] leading-relaxed hidden group-hover/tooltip:block z-50 pointer-events-none">
                              <p className="font-extrabold text-xs text-[#0F3D91] dark:text-indigo-300 border-b border-gray-100 dark:border-zinc-700 pb-1.5 mb-1.5 font-mono uppercase">Score Diagnostic</p>
                              <div className="space-y-1 text-gray-700 dark:text-zinc-300 font-medium">
                                <p><span className="font-mono font-bold">Traffic:</span> {lead.aiScore > 90 ? 'High (8.5k+/mo)' : lead.aiScore > 80 ? 'Moderate (3.2k/mo)' : 'Low (800/mo)'}</p>
                                <p><span className="font-mono font-bold">Growth:</span> {lead.aiScore > 90 ? 'Strong expansion' : lead.aiScore > 80 ? 'Steady growth' : 'Emerging'}</p>
                                <p><span className="font-mono font-bold">Industry Fit:</span> {lead.aiScore > 85 ? 'Highly Recommended' : 'Standard Alignment'}</p>
                                <p><span className="font-mono font-bold">Security Gap:</span> {lead.aiScore > 88 ? 'High (No CSP / SSL flaws)' : 'Moderate'}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        <p className="text-xs text-gray-500 dark:text-zinc-400 font-mono font-semibold flex items-center gap-1">
                          <User className="w-3 h-3 text-[#0F3D91] dark:text-indigo-400" />
                          <span>{lead.contactPerson}</span>
                        </p>

                        {/* Render Labels/Tags with Custom Deterministic Colored Styles */}
                        {lead.labels && lead.labels.length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-1">
                            {lead.labels.map(lbl => {
                              const labelStyle = getLabelStyles(lbl);
                              return (
                                <span 
                                  key={lbl} 
                                  className={`px-2 py-0.5 rounded text-[8px] font-mono font-extrabold border ${labelStyle.bg} ${labelStyle.text} ${labelStyle.border}`}
                                >
                                  {lbl}
                                </span>
                              );
                            })}
                          </div>
                        )}

                        {/* Expanded properties row */}
                        <div className="flex flex-wrap items-center gap-2 text-[9px] font-mono text-gray-500 dark:text-zinc-400 font-bold pt-1">
                          {lead.emailVerificationStatus && (
                            <span className={`px-1.5 py-0.5 rounded-full flex items-center gap-0.5 border ${
                              lead.emailVerificationStatus === 'Valid' ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-950/20 dark:text-green-300 dark:border-green-900' :
                              lead.emailVerificationStatus === 'Invalid' ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/20 dark:text-red-300 dark:border-red-900' :
                              'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:text-amber-300 dark:border-amber-900'
                            }`}>
                              ✉ {lead.emailVerificationStatus}
                            </span>
                          )}
                          {lead.checklist && lead.checklist.length > 0 && (
                            <span className="flex items-center gap-0.5 bg-gray-50 dark:bg-zinc-800 px-1 py-0.5 rounded border dark:border-zinc-700">
                              ☑ {lead.checklist.filter(item => item.completed).length}/{lead.checklist.length}
                            </span>
                          )}
                          {lead.isRecurring && (
                            <span className="text-indigo-600 dark:text-indigo-400 flex items-center gap-0.5 bg-indigo-50 dark:bg-indigo-950/20 px-1 py-0.5 rounded border dark:border-indigo-900" title={`Recurring ${lead.recurringFrequency}`}>
                              🔁 {lead.recurringFrequency}
                            </span>
                          )}
                          {lead.comments && lead.comments.length > 0 && (
                            <span className="flex items-center gap-0.5 bg-gray-50 dark:bg-zinc-800 px-1 py-0.5 rounded border dark:border-zinc-700">
                              💬 {lead.comments.length}
                            </span>
                          )}
                        </div>

                        {/* Mini AI Opportunity Progress Bar */}
                        <div className="space-y-1 py-1">
                          <div className="flex justify-between text-[8px] font-mono font-bold text-gray-400 dark:text-zinc-500 uppercase">
                            <span>Opportunity Score</span>
                            <span>{lead.aiScore}%</span>
                          </div>
                          <div className="w-full bg-gray-100 dark:bg-zinc-800 rounded-full h-1.5 border border-black dark:border-zinc-700 overflow-hidden">
                            <div 
                              className={`h-full transition-all duration-300 rounded-full ${
                                lead.aiScore >= 80 ? 'bg-emerald-500' :
                                lead.aiScore >= 50 ? 'bg-amber-500' :
                                'bg-rose-500'
                              }`}
                              style={{ width: `${lead.aiScore}%` }}
                            />
                          </div>
                        </div>

                        <div className="flex justify-between items-center pt-2.5 border-t border-gray-100 dark:border-zinc-700 text-[10px] font-mono font-bold">
                          <span className="text-black dark:text-white font-extrabold text-sm">${lead.revenuePotential.toLocaleString()}</span>
                          <span className={`px-2 py-0.5 border rounded-xl text-[9px] font-black ${
                            lead.priority === 'High' ? 'bg-red-50 text-red-800 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-900' :
                            lead.priority === 'Medium' ? 'bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-900' :
                            'bg-gray-50 text-gray-800 border-gray-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700'
                          }`}>
                            {lead.priority}
                          </span>
                        </div>
                        
                        {/* Drag handles indicator */}
                        <div className="text-[9px] text-gray-400 dark:text-zinc-500 text-right font-mono font-bold select-none pt-1">
                          ⠿ Drag to move stage
                        </div>
                      </div>
                    ))}

                    {/* Pagination Load More control per column */}
                    {leadsInColumn.length > limit && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setVisibleCounts(prev => ({ ...prev, [col.id]: (prev[col.id] || 25) + 25 }));
                        }}
                        className="w-full border-2 border-black dark:border-zinc-700 bg-gray-50 hover:bg-gray-100 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-black dark:text-white py-2 rounded-xl text-xs font-mono font-black transition-all cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,0.05)] active:translate-y-[1.5px] text-center"
                      >
                        ⚡ Load More Leads ({leadsInColumn.length - limit} left)
                      </button>
                    )}

                    {leadsInColumn.length === 0 && (
                      <div className="border-[2px] border-dashed border-gray-300 dark:border-zinc-700 rounded-xl py-12 flex flex-col items-center justify-center text-center">
                        <p className="text-[10px] text-gray-400 dark:text-zinc-500 italic font-mono uppercase">Drag leads here</p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Lead Detailed Profile Audit Workspace Panel (Spans remaining columns when active) */}
        {selectedLead && (
          <div className="lg:col-span-5 border-[3px] border-black dark:border-white bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden sticky top-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]">
            {/* Lead detail Header bar */}
            <div className="border-b-[3px] border-black dark:border-zinc-700 bg-[#0F3D91] dark:bg-zinc-800 text-white p-4.5 flex justify-between items-center">
              <div>
                <span className="text-[10px] font-mono tracking-widest text-gray-200 dark:text-zinc-300 uppercase font-bold block">CRM Opportunity Record</span>
                <h3 className="text-base font-extrabold tracking-tight">{selectedLead.company}</h3>
              </div>
              <button 
                onClick={() => onSelectLead(null)}
                className="text-xs border-[2px] border-white px-3.5 py-1 rounded-xl hover:bg-white hover:text-black dark:hover:bg-zinc-700 font-mono font-bold transition-colors cursor-pointer"
              >
                Close Profile
              </button>
            </div>

            {/* Tabs for Profile vs Timeline vs Node Graph */}
            <div className="flex border-b-2 border-black dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800/40 p-1 gap-1">
              <button
                onClick={() => setDetailTab('profile')}
                className={`flex-1 py-2 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${
                  detailTab === 'profile'
                    ? 'bg-black text-white dark:bg-white dark:text-black'
                    : 'bg-transparent text-gray-600 dark:text-zinc-400 hover:bg-gray-100 dark:hover:bg-zinc-800'
                }`}
              >
                📋 Audit
              </button>
              <button
                onClick={() => setDetailTab('timeline')}
                className={`flex-1 py-2 text-[10px] font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1 ${
                  detailTab === 'timeline'
                    ? 'bg-black text-white dark:bg-white dark:text-black'
                    : 'bg-transparent text-gray-600 dark:text-zinc-400 hover:bg-gray-100 dark:hover:bg-zinc-800'
                }`}
              >
                ⏱ Timeline
                <span className="px-1 py-0.5 bg-[#0F3D91] dark:bg-indigo-500 text-white rounded-full text-[8px] font-mono font-black">
                  {getChronologicalTimeline(selectedLead).length}
                </span>
              </button>
              <button
                onClick={() => setDetailTab('graph')}
                className={`flex-1 py-2 text-[10px] font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1 ${
                  detailTab === 'graph'
                    ? 'bg-black text-white dark:bg-white dark:text-black'
                    : 'bg-transparent text-gray-600 dark:text-zinc-400 hover:bg-gray-100 dark:hover:bg-zinc-800'
                }`}
              >
                🕸 Node Graph
                <span className="px-1 py-0.5 bg-indigo-600 dark:bg-indigo-400 text-white rounded-full text-[8px] font-mono font-black">
                  6
                </span>
              </button>
            </div>

            {detailTab === 'timeline' ? (
              /* Activity Timeline view */
              <div className="p-6 space-y-6 max-h-[620px] overflow-y-auto scrollbar-thin text-black dark:text-white relative">
                <div className="space-y-4">
                  <div>
                    <h4 className="font-extrabold text-xs text-black dark:text-white uppercase font-mono tracking-wider flex items-center gap-1.5 mb-1">
                      ★ Chronological Touchpoints
                    </h4>
                    <p className="text-[10px] text-gray-500 dark:text-zinc-400 font-mono font-bold uppercase">
                      Timeline history of interactions, notes, and lifecycle events
                    </p>
                  </div>

                  <div className="relative pl-6 border-l-2 border-black dark:border-zinc-700 ml-3 space-y-6 pt-2">
                    {getChronologicalTimeline(selectedLead).map((item, idx) => {
                      let iconColor = 'bg-[#EAF4FF] text-[#0F3D91] border-blue-500';
                      let label = item.type;

                      if (item.type === 'Note') {
                        iconColor = 'bg-amber-100 text-amber-800 border-amber-500';
                        label = 'Interaction Note';
                      } else if (item.type === 'TaskCompleted' || item.description.toLowerCase().includes('completed')) {
                        iconColor = 'bg-emerald-100 text-emerald-800 border-emerald-500';
                        label = 'Task Solved';
                      } else if (item.type === 'TaskPending') {
                        iconColor = 'bg-gray-100 text-gray-800 border-gray-400 dark:bg-zinc-850 dark:text-zinc-300';
                        label = 'Task Scheduled';
                      }

                      return (
                        <div key={item.id} className="relative group/timeline text-left">
                          <div className={`absolute -left-[31px] top-1.5 w-3 h-3 rounded-full border-2 bg-white dark:bg-zinc-900 ${iconColor.split(' ')[2] || 'border-black'}`}></div>

                          <div className="border-[2px] border-black dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800/40 p-3.5 rounded-xl space-y-2 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,0.05)] text-left">
                            <div className="flex justify-between items-center flex-wrap gap-2">
                              <span className={`text-[9px] font-black font-mono px-2 py-0.5 border rounded-md uppercase ${iconColor}`}>
                                {label}
                              </span>
                              <span className="text-[9px] font-mono font-bold text-gray-400 dark:text-zinc-500 flex items-center gap-1">
                                <Clock className="w-3 h-3" /> {item.date}
                              </span>
                            </div>

                            <p className="text-xs font-bold text-black dark:text-zinc-100 leading-relaxed font-sans">
                              {item.description}
                            </p>

                            {item.title.includes('Note by') && (
                              <p className="text-[9px] font-mono font-bold text-gray-400 dark:text-zinc-500 text-right">
                                — Recorded by {item.title.replace('Interaction Note by ', '')}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}

                    {getChronologicalTimeline(selectedLead).length === 0 && (
                      <p className="text-xs text-gray-400 dark:text-zinc-500 italic py-4 text-center">No events logged for this lead yet.</p>
                    )}
                  </div>
                </div>
              </div>
            ) : detailTab === 'graph' ? (
              /* Interactive Relationship Graph Canvas */
              <RelationshipGraphPanel lead={selectedLead} />
            ) : (
              /* Profile Information Body */
              <div className="p-6 space-y-6 max-h-[620px] overflow-y-auto scrollbar-thin text-black dark:text-white">
              
              {/* Contact Grid and details */}
              <div className="space-y-3">
                <div className="flex justify-between items-center bg-[#EAF4FF] dark:bg-zinc-800/80 border-2 border-black dark:border-zinc-700 p-4 rounded-xl">
                  <div className="space-y-1">
                    <p className="text-xs font-mono text-[#0F3D91] dark:text-indigo-400 font-bold uppercase">Estimated Value</p>
                    <p className="text-2xl font-extrabold text-[#0F3D91] dark:text-indigo-300 font-mono">${selectedLead.revenuePotential.toLocaleString()}</p>
                  </div>
                  {/* Hover Tooltip for Fit Score in Detail Panel */}
                  <div className="relative group/tooltip inline-block shrink-0">
                    <span className="border-2 border-black dark:border-zinc-600 bg-white dark:bg-zinc-900 text-black dark:text-white px-2.5 py-1 rounded-xl text-xs font-mono font-extrabold shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] cursor-help">
                      Fit Score: {selectedLead.aiScore}%
                    </span>
                    
                    <div className="absolute right-0 top-full mt-2 w-56 p-3 border-2 border-black bg-white dark:bg-zinc-850 dark:border-zinc-700 text-black dark:text-white rounded-xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] dark:shadow-[3px_3px_0px_0px_rgba(255,255,255,0.15)] text-[11px] leading-relaxed hidden group-hover/tooltip:block z-50 pointer-events-none">
                      <p className="font-extrabold text-xs text-[#0F3D91] dark:text-indigo-300 border-b border-gray-100 dark:border-zinc-700 pb-1.5 mb-1.5 font-mono uppercase">Score Diagnostic</p>
                      <div className="space-y-1 text-gray-700 dark:text-zinc-300 font-medium">
                        <p><span className="font-mono font-bold">Traffic:</span> {selectedLead.aiScore > 90 ? 'High (8.5k+/mo)' : selectedLead.aiScore > 80 ? 'Moderate (3.2k/mo)' : 'Low (800/mo)'}</p>
                        <p><span className="font-mono font-bold">Growth:</span> {selectedLead.aiScore > 90 ? 'Strong expansion' : selectedLead.aiScore > 80 ? 'Steady growth' : 'Emerging'}</p>
                        <p><span className="font-mono font-bold">Industry Fit:</span> {selectedLead.aiScore > 85 ? 'Highly Recommended' : 'Standard Alignment'}</p>
                        <p><span className="font-mono font-bold">Security Gap:</span> {selectedLead.aiScore > 88 ? 'High (No CSP / SSL flaws)' : 'Moderate'}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* AI Opportunity Score Progress Bar */}
                <div className="border-2 border-black dark:border-zinc-700 bg-amber-50/45 dark:bg-zinc-800/40 p-4 rounded-xl space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-mono text-amber-800 dark:text-amber-300 font-extrabold uppercase flex items-center gap-1">
                      ⚡ AI Opportunity Score
                    </span>
                    <span className="font-mono font-black text-amber-800 dark:text-amber-300">
                      {selectedLead.aiOpportunityScore ?? selectedLead.aiScore}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-zinc-850 rounded-full h-3 border-2 border-black dark:border-zinc-600 overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-500 rounded-full ${
                        (selectedLead.aiOpportunityScore ?? selectedLead.aiScore) >= 80 ? 'bg-emerald-500' :
                        (selectedLead.aiOpportunityScore ?? selectedLead.aiScore) >= 50 ? 'bg-amber-500' :
                        'bg-rose-500'
                      }`}
                      style={{ width: `${selectedLead.aiOpportunityScore ?? selectedLead.aiScore}%` }}
                    />
                  </div>
                  <p className="text-[9px] font-mono text-gray-500 dark:text-zinc-400 font-bold leading-tight">
                    Opportunity analysis based on public footprint audit indicators (websites, socials, and listings).
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-semibold text-gray-700 dark:text-zinc-300">
                  <p className="flex items-center gap-1.5"><User className="w-4 h-4 text-[#0F3D91] dark:text-indigo-400 shrink-0" /> <strong>Person: </strong> {selectedLead.contactPerson}</p>
                  
                  <p className="flex items-center gap-1.5 flex-wrap">
                    <Mail className="w-4 h-4 text-[#0F3D91] dark:text-indigo-400 shrink-0" />
                    <strong>Email: </strong>
                    <span className="truncate max-w-[150px]" title={selectedLead.email}>{selectedLead.email}</span>
                    {selectedLead.emailVerificationStatus && (
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-black border uppercase shrink-0 ${
                        selectedLead.emailVerificationStatus === 'Valid' ? 'bg-green-100 text-green-800 border-green-300 dark:bg-green-950/50 dark:text-green-300 dark:border-green-800' :
                        selectedLead.emailVerificationStatus === 'Invalid' ? 'bg-red-100 text-red-800 border-red-300 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800' :
                        'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800'
                      }`}>
                        {selectedLead.emailVerificationStatus}
                      </span>
                    )}
                  </p>

                  <p className="flex items-center gap-1.5"><Phone className="w-4 h-4 text-[#0F3D91] dark:text-indigo-400 shrink-0" /> <strong>Phone: </strong> {selectedLead.phone}</p>
                  <p className="flex items-center gap-1.5 truncate"><Globe className="w-4 h-4 text-[#0F3D91] dark:text-indigo-400 shrink-0" /> <strong>Web: </strong> <a href={selectedLead.website} target="_blank" rel="noreferrer" className="underline text-indigo-600 dark:text-indigo-400">{selectedLead.website.replace('https://', '')}</a></p>
                </div>
              </div>

              {/* CRM Stage Transition Action Grid */}
              <div className="space-y-2 border-t-2 border-black dark:border-zinc-700 pt-4">
                <p className="text-xs font-mono text-gray-400 dark:text-zinc-500 font-bold uppercase">Transition Status Stage</p>
                <div className="flex flex-wrap gap-1.5">
                  {kanbanColumns.map((col) => (
                    <button
                      key={col.id}
                      onClick={() => moveLeadStage(selectedLead, col.id)}
                      className={`text-[10px] font-mono font-bold px-3 py-1.5 rounded-xl border-2 transition-all cursor-pointer ${
                        selectedLead.status === col.id 
                          ? 'bg-black text-white dark:bg-white dark:text-black border-black dark:border-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' 
                          : 'bg-white dark:bg-zinc-800 text-black dark:text-zinc-200 border-gray-300 dark:border-zinc-700 hover:border-black dark:hover:border-white'
                      }`}
                    >
                      {col.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Email Verification System Component */}
              <EmailVerificationSystem 
                lead={selectedLead} 
                onUpdateLead={onUpdateLead} 
                onSelectLead={onSelectLead} 
              />

              {/* Outreach Tracking & Sequence */}
              <div className="space-y-3 border-t-2 border-black dark:border-zinc-700 pt-4">
                <h4 className="font-extrabold text-black dark:text-white text-xs flex items-center gap-1.5 uppercase tracking-wider font-mono">
                  📣 Outreach Campaign & Track
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-gray-400 dark:text-zinc-500 font-bold uppercase block">Communication Status</label>
                    <select
                      value={selectedLead.outreachStatus || 'Not Contacted'}
                      onChange={(e) => {
                        const val = e.target.value as any;
                        const updatedLead: LeadCRM = {
                          ...selectedLead,
                          outreachStatus: val,
                          activities: [
                            {
                              id: `act_outreach_${Date.now()}`,
                              type: 'System',
                              description: `Outreach track stage updated to: "${val}"`,
                              date: new Date().toISOString().split('T')[0]
                            },
                            ...selectedLead.activities
                          ]
                        };
                        onUpdateLead(updatedLead);
                        onSelectLead(updatedLead);
                      }}
                      className="w-full border-2 border-black dark:border-zinc-700 bg-white dark:bg-zinc-800 rounded-lg p-2 text-xs font-bold font-mono focus:outline-none cursor-pointer text-black dark:text-white"
                    >
                      <option value="Not Contacted">Not Contacted</option>
                      <option value="Email Sent">Email Sent</option>
                      <option value="Opened">Opened (Read)</option>
                      <option value="Clicked">Clicked (Link)</option>
                      <option value="Replied">Replied (Answered)</option>
                      <option value="Meeting Scheduled">Meeting Scheduled</option>
                      <option value="Interested">Interested</option>
                      <option value="Proposal Sent">Proposal Sent</option>
                      <option value="Negotiation">In Negotiation</option>
                      <option value="Won">Won (Closed)</option>
                      <option value="Lost">Lost (Dismissed)</option>
                      <option value="Follow-up Required">Follow-up Required</option>
                    </select>
                  </div>

                  <div className="border border-black dark:border-zinc-700 bg-[#EAF4FF]/40 dark:bg-zinc-800/20 p-2.5 rounded-xl flex items-center justify-between text-xs font-mono font-bold">
                    <div className="space-y-1 text-left">
                      <span className="text-[9px] text-gray-400 dark:text-zinc-500 uppercase font-bold">Last outreach touch</span>
                      <p className="text-black dark:text-white text-[11px]">{selectedLead.outreachStatus || 'Not Contacted'}</p>
                    </div>
                    <span className="text-lg">📈</span>
                  </div>
                </div>
              </div>

              {/* Color Labels & Tags Editor */}
              <div className="space-y-3 border-t-2 border-black dark:border-zinc-700 pt-4">
                <h4 className="font-extrabold text-black dark:text-white text-xs flex items-center gap-1.5 uppercase tracking-wider font-mono">
                  🏷 Labels & Color Tags
                </h4>

                <div className="flex flex-wrap gap-1.5 text-left">
                  {(selectedLead.labels || []).map(lbl => (
                    <button
                      key={lbl}
                      onClick={() => {
                        const updatedLabels = (selectedLead.labels || []).filter(l => l !== lbl);
                        const updatedLead: LeadCRM = {
                          ...selectedLead,
                          labels: updatedLabels
                        };
                        onUpdateLead(updatedLead);
                        onSelectLead(updatedLead);
                      }}
                      className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#EAF4FF] text-[#0F3D91] border-2 border-black hover:bg-red-50 hover:text-red-700 dark:bg-zinc-800 dark:text-indigo-300 dark:border-zinc-700 transition-all flex items-center gap-1 cursor-pointer"
                      title="Click to remove tag"
                    >
                      {lbl} <span>×</span>
                    </button>
                  ))}

                  {(selectedLead.labels || []).length === 0 && (
                    <p className="text-[10px] text-gray-400 dark:text-zinc-500 italic">No custom tags created for lead. Add some below.</p>
                  )}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    id="new-tag-input"
                    placeholder="e.g. SEO Audit, Real Estate, High Value"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        const target = e.currentTarget;
                        const val = target.value.trim();
                        if (val) {
                          const existingLabels = selectedLead.labels || [];
                          if (!existingLabels.includes(val)) {
                            const updatedLead: LeadCRM = {
                              ...selectedLead,
                              labels: [...existingLabels, val]
                            };
                            onUpdateLead(updatedLead);
                            onSelectLead(updatedLead);
                          }
                          target.value = '';
                        }
                      }
                    }}
                    className="flex-1 border-2 border-black dark:border-zinc-700 rounded px-2.5 py-1 text-xs bg-white dark:bg-zinc-800 text-black dark:text-white focus:outline-none font-medium"
                  />
                  <button
                    onClick={() => {
                      const input = document.getElementById('new-tag-input') as HTMLInputElement;
                      if (input) {
                        const val = input.value.trim();
                        if (val) {
                          const existingLabels = selectedLead.labels || [];
                          if (!existingLabels.includes(val)) {
                            const updatedLead: LeadCRM = {
                              ...selectedLead,
                              labels: [...existingLabels, val]
                            };
                            onUpdateLead(updatedLead);
                            onSelectLead(updatedLead);
                          }
                          input.value = '';
                        }
                      }
                    }}
                    className="border-2 border-black dark:border-white bg-black dark:bg-zinc-800 text-white px-3.5 rounded font-bold text-xs cursor-pointer hover:bg-neutral-800"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Tasks Checklist */}
              <div className="space-y-3 border-t-2 border-black dark:border-zinc-700 pt-4">
                <div className="flex justify-between items-center">
                  <h4 className="font-extrabold text-black dark:text-white text-xs flex items-center gap-1.5 uppercase tracking-wider">
                    <CheckCircle2 className="w-4 h-4 text-[#0F3D91] dark:text-indigo-400" /> Pipeline Tasks Checklist
                  </h4>
                  <span className="text-[10px] font-mono text-gray-400 dark:text-zinc-500 font-bold">
                    {selectedLead.tasks.filter(t => t.completed).length}/{selectedLead.tasks.length} Completed
                  </span>
                </div>

                <div className="space-y-2">
                  {selectedLead.tasks.map(task => (
                    <div 
                      key={task.id}
                      className="flex items-center justify-between border border-black dark:border-zinc-700 p-2.5 rounded-lg bg-gray-50 dark:bg-zinc-800 text-xs font-semibold"
                    >
                      <button 
                        onClick={() => toggleTaskCompletion(task.id)}
                        className="flex items-center gap-2 text-left text-black dark:text-white"
                      >
                        {task.completed ? (
                          <CheckCircle2 className="w-4 h-4 text-green-600 fill-current" />
                        ) : (
                          <Square className="w-4 h-4 text-gray-400 dark:text-zinc-500" />
                        )}
                        <span className={task.completed ? 'line-through text-gray-400 dark:text-zinc-500 font-medium' : 'font-bold'}>
                          {task.title}
                        </span>
                      </button>
                      
                      <div className="flex items-center gap-2">
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 border rounded ${
                          task.priority === 'High' ? 'bg-red-50 text-red-800 border-red-200 dark:bg-red-950/30 dark:text-red-300' : 'bg-gray-50 text-gray-600 dark:bg-zinc-900 dark:text-zinc-400'
                        }`}>
                          {task.priority}
                        </span>
                        <button 
                          onClick={() => deleteTask(task.id)}
                          className="text-gray-400 hover:text-red-600 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}

                  {/* Add Task input */}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Add high priority task..."
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      className="flex-1 border-2 border-black dark:border-zinc-700 rounded px-2.5 py-1 text-xs bg-white dark:bg-zinc-800 text-black dark:text-white focus:outline-none"
                    />
                    <select
                      value={newTaskPriority}
                      onChange={(e) => setNewTaskPriority(e.target.value as any)}
                      className="border-2 border-black dark:border-zinc-700 rounded text-[10px] font-bold px-1.5 bg-white dark:bg-zinc-800 text-black dark:text-white focus:outline-none"
                    >
                      <option value="High">High</option>
                      <option value="Medium">Med</option>
                      <option value="Low">Low</option>
                    </select>
                    <button
                      onClick={handleAddTask}
                      className="border-2 border-black dark:border-white bg-black dark:bg-zinc-800 text-white px-3.5 rounded font-bold text-xs cursor-pointer hover:bg-neutral-800"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>

              {/* Recurring Follow-up Automation */}
              <div className="space-y-3 border-t-2 border-black dark:border-zinc-700 pt-4">
                <div className="flex justify-between items-center">
                  <h4 className="font-extrabold text-black dark:text-white text-xs flex items-center gap-1.5 uppercase tracking-wider font-mono">
                    ⏰ Recurring Follow-up Sequence
                  </h4>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedLead.isRecurring || false}
                      onChange={(e) => {
                        const isChecked = e.target.checked;
                        const updatedLead: LeadCRM = {
                          ...selectedLead,
                          isRecurring: isChecked,
                          recurringFrequency: isChecked ? 'weekly' : 'none',
                          activities: [
                            {
                              id: `act_recur_${Date.now()}`,
                              type: 'System',
                              description: isChecked ? `Recurring follow-up reminders enabled (Weekly)` : `Recurring reminders disabled`,
                              date: new Date().toISOString().split('T')[0]
                            },
                            ...selectedLead.activities
                          ]
                        };
                        onUpdateLead(updatedLead);
                        onSelectLead(updatedLead);
                      }}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-zinc-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-zinc-600 peer-checked:bg-indigo-600"></div>
                  </label>
                </div>

                {selectedLead.isRecurring && (
                  <div className="border border-black dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800/40 p-3 rounded-xl space-y-2.5 text-xs font-semibold">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-500 font-mono uppercase text-[9px]">Remind Frequency:</span>
                      <div className="flex gap-2">
                        {(['weekly', 'monthly'] as const).map(freq => (
                          <button
                            key={freq}
                            onClick={() => {
                              const updatedLead: LeadCRM = {
                                ...selectedLead,
                                recurringFrequency: freq
                              };
                              onUpdateLead(updatedLead);
                              onSelectLead(updatedLead);
                            }}
                            className={`px-2.5 py-1 rounded text-[10px] font-mono font-bold capitalize border transition-all cursor-pointer ${
                              selectedLead.recurringFrequency === freq
                                ? 'bg-indigo-600 text-white border-indigo-600'
                                : 'bg-white dark:bg-zinc-900 text-black dark:text-white border-black dark:border-zinc-700'
                            }`}
                          >
                            {freq}
                          </button>
                        ))}
                      </div>
                    </div>
                    <p className="text-[10px] text-gray-400 dark:text-zinc-500 font-bold uppercase leading-relaxed font-mono text-left">
                      🔁 Automated Follow-up Trigger active. Reminder notifications will be spawned dynamically every {selectedLead.recurringFrequency}.
                    </p>
                  </div>
                )}
              </div>

              {/* Collaborative Team Comments */}
              <div className="space-y-3 border-t-2 border-black dark:border-zinc-700 pt-4">
                <h4 className="font-extrabold text-black dark:text-white text-xs flex items-center gap-1.5 uppercase tracking-wider font-mono">
                  💬 Collaborative Team Comments
                </h4>

                <div className="space-y-2.5 max-h-[180px] overflow-y-auto scrollbar-thin text-left">
                  {(selectedLead.comments || []).map(comment => (
                    <div key={comment.id} className="border border-black dark:border-zinc-700 p-3 rounded-lg bg-gray-50 dark:bg-zinc-800/40 space-y-1">
                      <div className="flex justify-between items-center text-[9px] font-mono text-gray-400 dark:text-zinc-500 font-bold">
                        <span className="text-[#0F3D91] dark:text-indigo-400 font-black">👤 {comment.author}</span>
                        <span>{comment.date}</span>
                      </div>
                      <p className="text-xs text-gray-700 dark:text-zinc-300 font-medium">{comment.content}</p>
                    </div>
                  ))}

                  {(selectedLead.comments || []).length === 0 && (
                    <p className="text-[10px] text-gray-400 dark:text-zinc-500 italic">No comments shared yet. Drop a feedback message below.</p>
                  )}
                </div>

                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    id="new-comment-input"
                    placeholder="Type collaborative note..."
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        const target = e.currentTarget;
                        const val = target.value.trim();
                        if (val) {
                          const updatedComments = [
                            ...(selectedLead.comments || []),
                            {
                              id: `comment_${Date.now()}`,
                              author: auth.currentUser?.displayName || 'Tahhir Ibraheem',
                              content: val,
                              date: new Date().toISOString().split('T')[0]
                            }
                          ];
                          const updatedLead: LeadCRM = {
                            ...selectedLead,
                            comments: updatedComments
                          };
                          onUpdateLead(updatedLead);
                          onSelectLead(updatedLead);
                          target.value = '';
                        }
                      }
                    }}
                    className="flex-1 border-2 border-black dark:border-zinc-700 rounded px-2.5 py-1 text-xs bg-white dark:bg-zinc-800 text-black dark:text-white focus:outline-none font-medium"
                  />
                  <button
                    onClick={() => {
                      const input = document.getElementById('new-comment-input') as HTMLInputElement;
                      if (input) {
                        const val = input.value.trim();
                        if (val) {
                          const updatedComments = [
                            ...(selectedLead.comments || []),
                            {
                              id: `comment_${Date.now()}`,
                              author: auth.currentUser?.displayName || 'Tahhir Ibraheem',
                              content: val,
                              date: new Date().toISOString().split('T')[0]
                            }
                          ];
                          const updatedLead: LeadCRM = {
                            ...selectedLead,
                            comments: updatedComments
                          };
                          onUpdateLead(updatedLead);
                          onSelectLead(updatedLead);
                          input.value = '';
                        }
                      }
                    }}
                    className="border-2 border-black dark:border-white bg-black dark:bg-zinc-800 text-white px-3.5 rounded font-bold text-xs cursor-pointer hover:bg-neutral-800"
                  >
                    Send
                  </button>
                </div>
              </div>

              {/* Notes Log */}
              <div className="space-y-3 border-t-2 border-black dark:border-zinc-700 pt-4">
                <h4 className="font-extrabold text-black dark:text-white text-xs flex items-center gap-1.5 uppercase tracking-wider">
                  <NotebookPen className="w-4 h-4 text-[#0F3D91] dark:text-indigo-400" /> Interaction Diary Logs
                </h4>

                <div className="space-y-2">
                  {selectedLead.notes.map(note => (
                    <div key={note.id} className="border border-black dark:border-zinc-700 p-3 rounded-lg bg-gray-50 dark:bg-zinc-800/40 space-y-1 text-left">
                      <p className="text-xs text-gray-700 dark:text-zinc-300 font-medium">{note.content}</p>
                      <div className="flex justify-between text-[10px] font-mono text-gray-400 dark:text-zinc-500 font-bold">
                        <span>By {note.author}</span>
                        <span>{note.date}</span>
                      </div>
                    </div>
                  ))}

                  {/* Add note input */}
                  <div className="space-y-2 pt-1">
                    <textarea
                      rows={2}
                      placeholder="Add CRM interaction updates..."
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      className="w-full border-2 border-black dark:border-zinc-700 rounded-lg p-2.5 text-xs bg-white dark:bg-zinc-800 text-black dark:text-white focus:outline-none font-medium"
                    />
                    <button
                      onClick={handleAddNote}
                      className="border-[2px] border-black dark:border-white bg-[#EAF4FF] dark:bg-zinc-800 hover:bg-[#EAF4FF]/70 dark:hover:bg-zinc-700 text-black dark:text-white px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                    >
                      Save Log Entry <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Attached Files List */}
              <div className="space-y-3 border-t-2 border-black dark:border-zinc-700 pt-4 pb-2">
                <h4 className="font-extrabold text-black dark:text-white text-xs flex items-center gap-1.5 uppercase tracking-wider">
                  <FileText className="w-4 h-4 text-[#0F3D91] dark:text-indigo-400" /> Technical Briefs & Files
                </h4>

                <div className="space-y-2">
                  {selectedLead.files.map(file => (
                    <div 
                      key={file.id}
                      className="flex items-center justify-between border border-black dark:border-zinc-700 p-2.5 rounded-lg bg-gray-50 dark:bg-zinc-800/50 text-xs font-mono font-bold"
                    >
                      <span className="text-black dark:text-white">{file.name}</span>
                      <span className="text-gray-400 dark:text-zinc-500">{file.size}</span>
                    </div>
                  ))}

                  {selectedLead.files.length === 0 && (
                    <p className="text-[10px] text-gray-400 dark:text-zinc-500 italic">No files attached to profile.</p>
                  )}
                  
                  {/* Mock file drop interface */}
                  <div className="border-2 border-dashed border-gray-300 dark:border-zinc-700 p-4 rounded-lg text-center text-xs font-mono font-bold text-gray-400 dark:text-zinc-500 cursor-pointer hover:bg-gray-50 dark:hover:bg-zinc-800/45">
                    📂 Drop proposal briefs or PDFs to upload
                  </div>
                </div>
              </div>

              {/* Profile Delete Zone */}
              <div className="border-t-2 border-black dark:border-zinc-700 pt-4 flex justify-between items-center text-xs">
                <p className="text-gray-400 dark:text-zinc-500 font-mono font-bold uppercase">Danger Zone</p>
                <button
                  onClick={() => {
                    if (confirm(`Are you absolutely sure you want to delete lead ${selectedLead.company}?`)) {
                      onDeleteLead(selectedLead.id);
                      onSelectLead(null);
                    }
                  }}
                  className="border-2 border-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 text-red-500 px-3 py-1.5 rounded-lg font-bold text-xs font-mono cursor-pointer"
                >
                  Delete CRM Profile
                </button>
              </div>

            </div>
          )}
          </div>
        )}

      </div>

      {/* Bulk Action Confirmation Modal */}
      {bulkConfirmModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-zinc-900 border-[3px] border-black dark:border-white p-6 rounded-2xl max-w-md w-full shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] dark:shadow-[6px_6px_0px_0px_rgba(255,255,255,0.25)] space-y-4">
            <div className="flex items-start gap-3">
              <div className="bg-amber-100 dark:bg-amber-950/40 p-2.5 rounded-xl border-2 border-black dark:border-amber-700 text-amber-800 dark:text-amber-400">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-black dark:text-white uppercase tracking-wider font-mono">
                  Confirm Bulk Action
                </h3>
                <p className="text-xs text-gray-500 dark:text-zinc-400 font-mono font-bold uppercase pt-0.5">
                  GeoLeads Pipeline Safeguard
                </p>
              </div>
            </div>

            <div className="border-2 border-black dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800/50 p-4 rounded-xl space-y-2 text-xs font-mono">
              <p className="text-black dark:text-white font-bold">
                You are about to process <span className="text-red-600 dark:text-red-400 font-black text-sm underline">{bulkConfirmModal.count}</span> lead profile{bulkConfirmModal.count > 1 ? 's' : ''} simultaneously.
              </p>
              <p className="text-gray-500 dark:text-zinc-400 font-bold">
                Action: <span className="text-[#0F3D91] dark:text-indigo-400 uppercase font-black">
                  {bulkConfirmModal.type === 'status' 
                    ? `Move pipeline stage to "${bulkConfirmModal.statusValue}"` 
                    : 'Archive & Delete from CRM Board'
                  }
                </span>
              </p>
            </div>

            <p className="text-[10px] text-gray-400 dark:text-zinc-500 font-bold font-mono uppercase">
              Please confirm this pipeline edit is correct before applying changes. This action may modify multiple fields.
            </p>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setBulkConfirmModal(null)}
                className="border-2 border-black dark:border-zinc-600 bg-white dark:bg-zinc-800 text-black dark:text-white px-4 py-2 rounded-xl text-xs font-bold font-mono hover:bg-gray-100 dark:hover:bg-zinc-700 cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-[1px]"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (bulkConfirmModal.type === 'status' && bulkConfirmModal.statusValue) {
                    executeBulkStatusChange(bulkConfirmModal.statusValue);
                  } else if (bulkConfirmModal.type === 'archive') {
                    executeBulkArchive();
                  }
                }}
                className={`border-2 border-black px-4 py-2 rounded-xl text-xs font-black font-mono text-white cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-[1px] ${
                  bulkConfirmModal.type === 'status' 
                    ? 'bg-[#0F3D91] hover:bg-[#0F3D91]/90' 
                    : 'bg-red-600 hover:bg-red-700'
                }`}
              >
                Confirm changes
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
