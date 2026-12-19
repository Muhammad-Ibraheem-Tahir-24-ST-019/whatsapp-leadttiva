import React, { useState, useMemo } from 'react';
import { 
  Bot, Sparkles, Check, ChevronRight, X, Mail, FileText, 
  AlertCircle, Calendar, ArrowRight, UserCheck, MessageSquare
} from 'lucide-react';
import { LeadCRM } from '../types';

interface ProactiveFollowUpProps {
  leads: LeadCRM[];
  onUpdateLead: (lead: LeadCRM) => void;
  onNavigate: (tab: string) => void;
  onSelectLead: (lead: LeadCRM | null) => void;
}

interface ActionCard {
  id: string;
  title: string;
  description: string;
  urgency: 'high' | 'medium' | 'low';
  type: 'email' | 'proposal' | 'crm' | 'task';
  leadReference: LeadCRM;
  suggestedAction: string;
  actionPayload: any;
}

export default function ProactiveFollowUp({ leads, onUpdateLead, onNavigate, onSelectLead }: ProactiveFollowUpProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [completedIds, setCompletedIds] = useState<string[]>([]);

  // Generate dynamic proactive cards by analyzing CRM leads state in real-time
  const proactiveCards = useMemo(() => {
    const cards: ActionCard[] = [];
    const todayStr = new Date().toISOString().split('T')[0];

    leads.forEach(lead => {
      // 1. Check for newly imported leads without any contact log
      const hasOutgoingContact = lead.activities?.some(a => a.type === 'Email' || a.type === 'Call') || false;
      if (lead.status === 'New' && !hasOutgoingContact) {
        cards.push({
          id: `pro_new_${lead.id}`,
          title: 'Uncontacted New Opportunity',
          description: `No outreach recorded for ${lead.company}. Mobile performance index shows a critical conversion gap of ${100 - (lead.aiScore || 70)}%.`,
          urgency: 'high',
          type: 'email',
          leadReference: lead,
          suggestedAction: 'Draft AI Introductory Pitch',
          actionPayload: { action: 'draft_intro' }
        });
      }

      // 2. Check for overdue tasks
      lead.tasks?.forEach(task => {
        if (!task.completed && task.dueDate < todayStr) {
          cards.push({
            id: `pro_task_${lead.id}_${task.id}`,
            title: 'Overdue Operational Milestone',
            description: `Task "${task.title}" was due on ${task.dueDate} for ${lead.company}. David Vance is currently assigned.`,
            urgency: 'high',
            type: 'task',
            leadReference: lead,
            suggestedAction: 'Mark Task Completed',
            actionPayload: { action: 'complete_task', taskId: task.id }
          });
        }
      });

      // 3. Check for high-score leads that haven't transitioned
      if (lead.aiScore && lead.aiScore >= 85 && lead.status === 'New') {
        cards.push({
          id: `pro_score_${lead.id}`,
          title: 'Accelerate High-Yield Opportunity',
          description: `${lead.company} is scored at ${lead.aiScore}% priority but remains in "New" bucket. Let's escalate to negotiation.`,
          urgency: 'medium',
          type: 'crm',
          leadReference: lead,
          suggestedAction: 'Escalate to Contacted',
          actionPayload: { action: 'change_status', status: 'Contacted' }
        });
      }

      // 4. Offer follow-up proposals
      if (lead.status === 'Contacted' && (!lead.tasks || lead.tasks.length === 0)) {
        cards.push({
          id: `pro_proposal_${lead.id}`,
          title: 'Deploy Technical Agency Proposal',
          description: `${lead.company} has engaged with initial introduction. Proactively submit a detailed diagnostic value retainer.`,
          urgency: 'medium',
          type: 'proposal',
          leadReference: lead,
          suggestedAction: 'Forge B2B Proposal document',
          actionPayload: { action: 'draft_proposal' }
        });
      }
    });

    return cards.filter(c => !dismissedIds.includes(c.id) && !completedIds.includes(c.id));
  }, [leads, dismissedIds, completedIds]);

  const handleExecuteAction = (card: ActionCard) => {
    const payload = card.actionPayload;
    const lead = card.leadReference;

    if (payload.action === 'draft_intro') {
      // Focus lead and route to outreach tab
      onSelectLead(lead);
      onNavigate('outreach');
    } else if (payload.action === 'draft_proposal') {
      // Focus lead and route to outreach tab
      onSelectLead(lead);
      onNavigate('outreach');
    } else if (payload.action === 'change_status') {
      // Update CRM Lead Status
      const updated: LeadCRM = {
        ...lead,
        status: payload.status,
        activities: [
          ...(lead.activities || []),
          {
            id: `act_${Date.now()}`,
            type: 'System',
            description: `Escalated status to ${payload.status} via Proactive AI Sales recommendation.`,
            date: new Date().toISOString().split('T')[0]
          }
        ]
      };
      onUpdateLead(updated);
      setCompletedIds([...completedIds, card.id]);
    } else if (payload.action === 'complete_task') {
      // Mark selected task complete
      const updatedTasks = lead.tasks.map(t => t.id === payload.taskId ? { ...t, completed: true } : t);
      const updated: LeadCRM = {
        ...lead,
        tasks: updatedTasks,
        activities: [
          ...(lead.activities || []),
          {
            id: `act_${Date.now()}`,
            type: 'System',
            description: `Completed task via Proactive AI Follow-up action.`,
            date: new Date().toISOString().split('T')[0]
          }
        ]
      };
      onUpdateLead(updated);
      setCompletedIds([...completedIds, card.id]);
    }
  };

  const handleDismiss = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDismissedIds([...dismissedIds, id]);
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-24 right-6 border-[3px] border-black bg-yellow-400 hover:bg-yellow-500 text-black p-4 rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] z-40 cursor-pointer flex items-center gap-2 font-black text-xs transition-transform hover:-translate-y-0.5"
      >
        <Bot className="w-5 h-5 animate-bounce" />
        <span>AI Sales Manager ({proactiveCards.length})</span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-24 right-6 w-80 md:w-96 border-[3px] border-black bg-white dark:bg-zinc-900 rounded-2xl shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] dark:shadow-[6px_6px_0px_0px_rgba(255,255,255,1)] z-[90] overflow-hidden flex flex-col max-h-[480px]">
      
      {/* Title Header */}
      <div className="border-b-[3px] border-black bg-[#0F3D91] dark:bg-indigo-950 p-4 text-white flex justify-between items-center shrink-0">
        <div className="flex items-center gap-2">
          <Bot className="w-5 h-5 text-green-400 animate-pulse" />
          <div>
            <h3 className="font-extrabold text-xs tracking-tight">Leadttiva Sales Copilot</h3>
            <p className="text-[8px] font-mono uppercase text-gray-300">Active Sales Manager Bot</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="bg-green-500 text-black text-[9px] font-mono font-black px-1.5 py-0.5 rounded-full animate-pulse">
            {proactiveCards.length} Alert{proactiveCards.length !== 1 ? 's' : ''}
          </span>
          <button 
            onClick={() => setIsOpen(false)}
            className="p-1 hover:bg-white/10 rounded cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Alert List */}
      <div className="p-4 overflow-y-auto space-y-3 flex-1 scrollbar-thin max-h-[380px]">
        {proactiveCards.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <Bot className="w-8 h-8 text-zinc-300 dark:text-zinc-700 mx-auto" />
            <p className="text-xs text-zinc-500 font-bold">Pipeline optimization clear!</p>
            <p className="text-[10px] text-gray-400 leading-relaxed">
              AI manager scanned all leads, tasks, and proposal dates. No pending follow-up bottlenecks identified.
            </p>
          </div>
        ) : (
          proactiveCards.map(card => {
            const urgencyClass = 
              card.urgency === 'high' 
                ? 'border-red-500 bg-red-100/5 dark:bg-red-950/10' 
                : 'border-amber-500 bg-amber-100/5 dark:bg-amber-950/10';

            return (
              <div 
                key={card.id}
                className={`border-2 border-black rounded-xl p-3.5 space-y-2.5 transition-all relative ${urgencyClass}`}
              >
                {/* Dismiss button */}
                <button
                  onClick={(e) => handleDismiss(card.id, e)}
                  className="absolute top-2.5 right-2.5 p-0.5 hover:bg-gray-150 rounded text-gray-400 hover:text-black dark:hover:text-white cursor-pointer"
                  title="Dismiss recommendation"
                >
                  <X className="w-3.5 h-3.5" />
                </button>

                {/* Card Title & Icon */}
                <div className="flex items-center gap-1.5 pr-6">
                  {card.type === 'email' && <Mail className="w-3.5 h-3.5 text-indigo-500 shrink-0" />}
                  {card.type === 'proposal' && <FileText className="w-3.5 h-3.5 text-amber-500 shrink-0" />}
                  {card.type === 'crm' && <UserCheck className="w-3.5 h-3.5 text-green-500 shrink-0" />}
                  {card.type === 'task' && <Calendar className="w-3.5 h-3.5 text-purple-500 shrink-0" />}
                  <h4 className="text-[11px] font-black text-gray-900 dark:text-white uppercase truncate">
                    {card.title}
                  </h4>
                </div>

                <p className="text-[10px] text-gray-600 dark:text-zinc-300 leading-normal font-medium">
                  {card.description}
                </p>

                {/* Quick Action Button */}
                <div className="pt-1">
                  <button
                    onClick={() => handleExecuteAction(card)}
                    className="w-full border-2 border-black bg-yellow-400 hover:bg-yellow-500 text-black py-1.5 px-3 rounded-lg font-black text-[9px] uppercase cursor-pointer flex items-center justify-between shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] active:translate-x-[0.5px] active:translate-y-[0.5px] active:shadow-none transition-all"
                  >
                    <span>{card.suggestedAction}</span>
                    <ChevronRight className="w-3 h-3 text-black" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

    </div>
  );
}
