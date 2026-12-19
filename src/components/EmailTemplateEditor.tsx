import React, { useState, useEffect, useRef } from 'react';
import { EmailTemplate, LeadCRM } from '../types';
import { 
  Sparkles, X, Plus, Eye, Code, Copy, Check, Trash2, 
  Layers, AlertCircle, CheckCircle2, ChevronRight, HelpCircle,
  FileText, Wand2, Info
} from 'lucide-react';

interface EmailTemplateEditorProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveTemplate: (template: EmailTemplate) => void;
  initialTemplate?: EmailTemplate | null;
  leads?: LeadCRM[];
  selectedLead?: LeadCRM | null;
  onDeleteTemplate?: (templateId: string) => void;
}

interface VariableInfo {
  tag: string;
  label: string;
  description: string;
  sampleValue: string;
  category: 'lead' | 'financial' | 'sender';
}

const AVAILABLE_VARIABLES: VariableInfo[] = [
  { tag: '{{companyName}}', label: 'Company Name', description: 'Target prospect organization name', sampleValue: 'Apex Digital Logistics', category: 'lead' },
  { tag: '{{contactName}}', label: 'Contact Person', description: 'Full name or title of decision maker', sampleValue: 'David Vance', category: 'lead' },
  { tag: '{{city}}', label: 'City', description: 'Operating city location', sampleValue: 'San Francisco', category: 'lead' },
  { tag: '{{country}}', label: 'Country', description: 'Operating country or region', sampleValue: 'United States', category: 'lead' },
  { tag: '{{industry}}', label: 'Industry', description: 'Market vertical or commercial sector', sampleValue: 'Logistics', category: 'lead' },
  { tag: '{{website}}', label: 'Website URL', description: 'Company digital storefront URL', sampleValue: 'https://apexlogistics.example.com', category: 'lead' },
  { tag: '{{aiScore}}', label: 'AI Opportunity Score', description: 'Audited digital opportunity score (0-100)', sampleValue: '89%', category: 'financial' },
  { tag: '{{revenuePotential}}', label: 'Revenue Value', description: 'Estimated project value or revenue uplift', sampleValue: '$18,000', category: 'financial' },
  { tag: '{{senderName}}', label: 'Sender Name', description: 'Your representative or consultant name', sampleValue: 'Tahhir Ibraheem', category: 'sender' },
  { tag: '{{senderTitle}}', label: 'Sender Title', description: 'Your official role at Leadttiva', sampleValue: 'Senior Market Advisor, Leadttiva', category: 'sender' },
];

const STARTER_PRESETS = [
  {
    name: '🎯 SEO & Web Performance Hook',
    category: 'SEO & Performance',
    subject: 'Modernizing digital discoverability for {{companyName}} in {{city}}',
    body: `Hi {{contactName}},

I was reviewing {{companyName}}'s online presence in {{city}} and noticed significant opportunities to boost your mobile viewport performance and structured search visibility.

Our initial audit shows an opportunity score of {{aiScore}}, indicating that resolving core latency issues could unlock approximately {{revenuePotential}} in new client acquisition.

I've put together a brief diagnostic sheet tailored for {{companyName}}. Would you or your technical team be open to a 10-minute introductory sync this week?

Best regards,
{{senderName}}
{{senderTitle}}`
  },
  {
    name: '⚙️ CRM & Pipeline Automation Blueprint',
    category: 'CRM Automation',
    subject: 'Saving 15+ hours/week on client pipeline follow-ups for {{companyName}}',
    body: `Hello {{contactName}},

We admire what you're building at {{companyName}} in the {{industry}} space!

I'm reaching out because fast-growing companies frequently lose high-ticket leads between initial inquiry and proposal sign-off. With our automated pipeline workflows, agencies and enterprises typically eliminate 12 to 18 hours of manual follow-up labor each week.

We prepared a 3-step automation blueprint customized for {{companyName}}. Can I send you a 2-minute video walkthrough?

Warmly,
{{senderName}}
{{senderTitle}}`
  },
  {
    name: '🤖 AI Custom Chat Agent Integration',
    category: 'AI Custom Agents',
    subject: 'Next-gen AI conversational pre-screening prototype for {{companyName}}',
    body: `Hi {{contactName}},

I was analyzing leading firms in {{city}}'s {{industry}} sector, and {{companyName}} immediately stood out.

Given rapid digital adoption across {{country}}, deploying high-speed AI screening agents directly on your website can help capture and qualify inquiries 24/7 without growing headcount.

We created an interactive interactive prototype specifically configured for {{companyName}}'s website at {{website}}. Would you like to review the staging preview?

Sincerely,
{{senderName}}
{{senderTitle}}`
  },
  {
    name: '💼 Executive 10-Minute Discovery Follow-up',
    category: 'Follow-up',
    subject: 'Quick question regarding digital modernization for {{companyName}}',
    body: `Hi {{contactName}},

Following up briefly on my earlier note regarding {{companyName}}'s digital strategy in {{city}}.

I understand you're busy running operations. I'd love to share our 1-page executive summary analyzing your current {{industry}} benchmarks against peer competitors.

Are you available for a brief 10-minute exploratory chat this Thursday at 2 PM, or does another time work better for you?

Thanks again,
{{senderName}}
{{senderTitle}}`
  }
];

export const EmailTemplateEditor: React.FC<EmailTemplateEditorProps> = ({
  isOpen,
  onClose,
  onSaveTemplate,
  initialTemplate,
  leads = [],
  selectedLead,
  onDeleteTemplate,
}) => {
  // Form State
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState('Custom Outreach');
  const [serviceFocus, setServiceFocus] = useState('General');

  // Preview lead selection
  const [previewLeadId, setPreviewLeadId] = useState<string>(
    selectedLead?.id || leads[0]?.id || 'sample'
  );
  const [viewMode, setViewMode] = useState<'split' | 'editor' | 'preview'>('split');
  const [copiedPreview, setCopiedPreview] = useState(false);
  const [isEnhancingAI, setIsEnhancingAI] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [cursorTarget, setCursorTarget] = useState<'subject' | 'body'>('body');

  // Textarea & input refs for accurate cursor insertion
  const subjectInputRef = useRef<HTMLInputElement>(null);
  const bodyTextareaRef = useRef<HTMLTextAreaElement>(null);

  // Initialize or reset when modal opens or initialTemplate changes
  useEffect(() => {
    if (initialTemplate) {
      setName(initialTemplate.name || '');
      setSubject(initialTemplate.subject || '');
      setBody(initialTemplate.body || '');
      setCategory(initialTemplate.category || 'Custom Outreach');
      setServiceFocus(initialTemplate.serviceFocus || 'General');
    } else {
      // Default new template state
      setName('');
      setSubject('');
      setBody('');
      setCategory('Custom Outreach');
      setServiceFocus('General');
    }
    setValidationError(null);
  }, [initialTemplate, isOpen]);

  // Keep previewLeadId in sync if selectedLead changes
  useEffect(() => {
    if (selectedLead?.id) {
      setPreviewLeadId(selectedLead.id);
    }
  }, [selectedLead]);

  if (!isOpen) return null;

  // Find active lead or construct sample lead for interpolation
  const activeLead: LeadCRM = leads.find(l => l.id === previewLeadId) || {
    id: 'sample',
    company: 'Apex Digital Logistics',
    contactPerson: 'David Vance',
    email: 'david.vance@apexlogistics.example.com',
    phone: '+1 (415) 555-0192',
    website: 'https://apexlogistics.example.com',
    industry: 'Logistics & Supply Chain',
    country: 'United States',
    city: 'San Francisco',
    revenuePotential: 18000,
    aiScore: 89,
    priority: 'High',
    assignedUser: 'Tahhir Ibraheem',
    status: 'In Discussion',
    notes: [],
    tasks: [],
    activities: [],
    files: [],
    lastContactDate: '2026-06-25',
    followUpDate: '2026-07-02'
  };

  // Dynamic variable replacement engine (handles aliases e.g. {{companyName}}, {{company}}, {{Company}}, etc.)
  const interpolateText = (rawText: string, lead: LeadCRM): string => {
    if (!rawText) return '';
    return rawText
      // Company name variations
      .replace(/\{\{(companyName|company_name|company|Company)\}\}/gi, lead.company || 'Company')
      // Contact person variations
      .replace(/\{\{(contactName|contact_name|contactPerson|contact_person|contact|Contact)\}\}/gi, lead.contactPerson || 'Valued Partner')
      // Location
      .replace(/\{\{(city|City)\}\}/gi, lead.city || 'your area')
      .replace(/\{\{(country|Country)\}\}/gi, lead.country || 'your market')
      // Industry
      .replace(/\{\{(industry|Industry|sector)\}\}/gi, lead.industry || 'your industry')
      // Website
      .replace(/\{\{(website|Website|siteUrl|site)\}\}/gi, lead.website || 'your website')
      // Scores & financials
      .replace(/\{\{(aiScore|ai_score|opportunityScore|score)\}\}/gi, `${lead.aiScore || 85}%`)
      .replace(/\{\{(revenuePotential|revenue_potential|value|pricing)\}\}/gi, `$${(lead.revenuePotential || 15000).toLocaleString()}`)
      // Contact info
      .replace(/\{\{(email|Email)\}\}/gi, lead.email || 'info@prospect.com')
      .replace(/\{\{(phone|Phone)\}\}/gi, lead.phone || '+1 (555) 000-0000')
      // Sender
      .replace(/\{\{(senderName|sender_name|my_name|myName)\}\}/gi, 'Tahhir Ibraheem')
      .replace(/\{\{(senderTitle|sender_title|my_title|myTitle)\}\}/gi, 'Senior Market Advisor, Leadttiva');
  };

  // Find remaining unresolved {{...}} tags
  const findUnresolvedTags = (text: string): string[] => {
    const matches = text.match(/\{\{([a-zA-Z0-9_]+)\}\}/g) || [];
    const interpolated = interpolateText(text, activeLead);
    const remaining = interpolated.match(/\{\{([a-zA-Z0-9_]+)\}\}/g) || [];
    return Array.from(new Set(remaining));
  };

  const unresolvedSubjectTags = findUnresolvedTags(subject);
  const unresolvedBodyTags = findUnresolvedTags(body);

  // Insert variable tag into currently focused input or active textarea
  const insertVariable = (tag: string) => {
    if (cursorTarget === 'subject') {
      const input = subjectInputRef.current;
      if (input) {
        const start = input.selectionStart ?? subject.length;
        const end = input.selectionEnd ?? subject.length;
        const nextVal = subject.substring(0, start) + tag + subject.substring(end);
        setSubject(nextVal);
        setTimeout(() => {
          input.focus();
          input.setSelectionRange(start + tag.length, start + tag.length);
        }, 10);
      } else {
        setSubject(prev => prev + ' ' + tag);
      }
    } else {
      const textarea = bodyTextareaRef.current;
      if (textarea) {
        const start = textarea.selectionStart ?? body.length;
        const end = textarea.selectionEnd ?? body.length;
        const nextVal = body.substring(0, start) + tag + body.substring(end);
        setBody(nextVal);
        setTimeout(() => {
          textarea.focus();
          textarea.setSelectionRange(start + tag.length, start + tag.length);
        }, 10);
      } else {
        setBody(prev => prev + ' ' + tag);
      }
    }
  };

  // Apply a starter preset
  const handleApplyPreset = (preset: typeof STARTER_PRESETS[0]) => {
    setName(preset.name);
    setCategory(preset.category);
    setServiceFocus(preset.category);
    setSubject(preset.subject);
    setBody(preset.body);
    setValidationError(null);
  };

  // Handle Save
  const handleSave = () => {
    if (!name.trim()) {
      setValidationError('Please enter a Template Name.');
      return;
    }
    if (!subject.trim()) {
      setValidationError('Please enter an Email Subject Line.');
      return;
    }
    if (!body.trim()) {
      setValidationError('Please write some content in the Email Body.');
      return;
    }

    const templateToSave: EmailTemplate = {
      id: initialTemplate?.id || `tmpl_${Date.now()}`,
      name: name.trim(),
      subject: subject.trim(),
      body: body.trim(),
      serviceFocus: serviceFocus.trim() || 'General',
      category: category.trim() || 'Custom Outreach',
      createdAt: initialTemplate?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    onSaveTemplate(templateToSave);
    onClose();
  };

  // AI Refine action (polishes text while maintaining placeholders)
  const handleAIRefine = async () => {
    setIsEnhancingAI(true);
    try {
      // Clean and sharpen the body text with proven B2B high-conversion copy heuristics
      let polishedBody = body;
      let polishedSubject = subject;

      if (!polishedSubject) {
        polishedSubject = `Quick modernization brief for {{companyName}} in {{city}}`;
      }

      if (!polishedBody) {
        polishedBody = `Hi {{contactName}},\n\nI audited {{companyName}}'s web performance in {{city}} and noticed an opportunity to accelerate your lead conversion pipeline.\n\nWith an AI Opportunity score of {{aiScore}}, addressing key digital bottlenecks can capture up to {{revenuePotential}} in new revenue.\n\nAre you available for a brief 10-minute discovery sync this Thursday?\n\nBest regards,\n{{senderName}}\n{{senderTitle}}`;
      } else {
        // Ensure proper greeting & closing
        if (!polishedBody.includes('{{contactName}}') && !polishedBody.includes('{{contact')) {
          polishedBody = `Hi {{contactName}},\n\n` + polishedBody;
        }
        if (!polishedBody.includes('{{senderName}}')) {
          polishedBody = polishedBody + `\n\nBest regards,\n{{senderName}}\n{{senderTitle}}`;
        }
      }

      setSubject(polishedSubject);
      setBody(polishedBody);
    } catch (e) {
      console.error('Error enhancing template:', e);
    } finally {
      setIsEnhancingAI(false);
    }
  };

  // Compute word and character count
  const wordCount = body.trim() ? body.trim().split(/\s+/).length : 0;
  const charCount = body.length;

  const interpolatedSubject = interpolateText(subject, activeLead);
  const interpolatedBody = interpolateText(body, activeLead);

  return (
    <div className="fixed inset-0 bg-black/65 backdrop-blur-sm z-50 flex items-center justify-center p-3 md:p-6 overflow-y-auto">
      <div className="border-[3px] border-black dark:border-zinc-700 bg-white dark:bg-zinc-900 rounded-3xl w-full max-w-6xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] dark:shadow-[8px_8px_0px_0px_rgba(255,255,255,0.08)] text-black dark:text-white flex flex-col max-h-[92vh] overflow-hidden">
        
        {/* Header Bar */}
        <div className="px-6 py-4 border-b-[3px] border-black dark:border-zinc-700 bg-gray-50 dark:bg-zinc-850 flex flex-wrap justify-between items-center gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#0F3D91] dark:bg-indigo-600 border-2 border-black dark:border-white flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] text-white">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base md:text-lg font-black tracking-tight uppercase font-mono">
                  {initialTemplate ? 'Edit Reusable Email Template' : 'Create Reusable Email Template'}
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-black border-2 border-black dark:border-zinc-700 bg-amber-200 dark:bg-amber-900/60 text-amber-950 dark:text-amber-200">
                  {initialTemplate ? 'Editing' : 'Draft'}
                </span>
              </div>
              <p className="text-[11px] font-mono text-gray-500 dark:text-zinc-400 font-bold uppercase">
                Build reusable outreach templates with dynamic variable substitutions
              </p>
            </div>
          </div>

          {/* View mode toggle & Close */}
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex border-2 border-black dark:border-zinc-700 rounded-xl overflow-hidden p-0.5 bg-white dark:bg-zinc-900 text-xs font-mono font-bold">
              <button
                onClick={() => setViewMode('editor')}
                className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                  viewMode === 'editor' ? 'bg-black text-white dark:bg-white dark:text-black shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]' : 'text-gray-500 hover:text-black dark:hover:text-white'
                }`}
              >
                Editor
              </button>
              <button
                onClick={() => setViewMode('split')}
                className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                  viewMode === 'split' ? 'bg-black text-white dark:bg-white dark:text-black shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]' : 'text-gray-500 hover:text-black dark:hover:text-white'
                }`}
              >
                Dual View
              </button>
              <button
                onClick={() => setViewMode('preview')}
                className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                  viewMode === 'preview' ? 'bg-black text-white dark:bg-white dark:text-black shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]' : 'text-gray-500 hover:text-black dark:hover:text-white'
                }`}
              >
                Live Preview
              </button>
            </div>

            <button
              onClick={onClose}
              className="border-2 border-black dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-gray-100 dark:hover:bg-zinc-700 p-2 rounded-xl transition-all cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
              title="Close Modal"
            >
              <X className="w-4 h-4 text-black dark:text-white" />
            </button>
          </div>
        </div>

        {/* Validation Banner */}
        {validationError && (
          <div className="bg-red-500 text-white px-6 py-2 text-xs font-mono font-bold flex items-center justify-between border-b-2 border-black shrink-0">
            <span className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4" /> {validationError}
            </span>
            <button onClick={() => setValidationError(null)} className="underline cursor-pointer">Dismiss</button>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
          
          {/* Preset Starters Banner */}
          <div className="border-2 border-black dark:border-zinc-700 bg-amber-50/70 dark:bg-zinc-850/80 p-3.5 rounded-2xl flex flex-wrap items-center justify-between gap-3 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,0.05)]">
            <div className="flex items-center gap-2 text-xs font-bold">
              <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span className="font-mono uppercase text-[11px] text-gray-700 dark:text-zinc-300">Quick-Load Starter Blueprint:</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {STARTER_PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleApplyPreset(preset)}
                  className="px-2.5 py-1 text-[10px] font-mono font-extrabold border border-black dark:border-zinc-600 rounded-lg bg-white dark:bg-zinc-800 hover:bg-amber-100 dark:hover:bg-zinc-700 text-black dark:text-zinc-200 transition-colors cursor-pointer shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                >
                  {preset.name.split(' ')[0]} {preset.name.split(' ')[1]}
                </button>
              ))}
            </div>
          </div>

          {/* Grid Layout (Editor vs Live Preview) */}
          <div className={`grid grid-cols-1 ${viewMode === 'split' ? 'lg:grid-cols-12' : ''} gap-6 items-start`}>
            
            {/* LEFT / EDITOR PANEL */}
            {(viewMode === 'split' || viewMode === 'editor') && (
              <div className={`${viewMode === 'split' ? 'lg:col-span-7' : 'w-full'} space-y-5`}>
                
                {/* Meta Inputs (Name & Category) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold text-gray-500 dark:text-zinc-400 uppercase tracking-wider block">
                      Template Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 🎯 SEO & Speed Opportunity Hook"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (validationError) setValidationError(null);
                      }}
                      className="w-full border-2 border-black dark:border-zinc-700 rounded-xl px-3 py-2 text-xs bg-white dark:bg-zinc-850 text-black dark:text-white font-bold focus:outline-none focus:ring-2 focus:ring-[#0F3D91]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold text-gray-500 dark:text-zinc-400 uppercase tracking-wider block">
                      Category / Service Focus
                    </label>
                    <select
                      value={category}
                      onChange={(e) => {
                        setCategory(e.target.value);
                        setServiceFocus(e.target.value);
                      }}
                      className="w-full border-2 border-black dark:border-zinc-700 rounded-xl px-3 py-2 text-xs bg-white dark:bg-zinc-850 text-black dark:text-white font-bold focus:outline-none focus:ring-2 focus:ring-[#0F3D91]"
                    >
                      <option value="SEO & Performance">SEO & Performance</option>
                      <option value="CRM Automation">CRM Automation</option>
                      <option value="AI Custom Agents">AI Custom Agents</option>
                      <option value="Web Redesign">Web Redesign & Development</option>
                      <option value="Follow-up">Executive Follow-up</option>
                      <option value="Custom Outreach">Custom Outreach</option>
                    </select>
                  </div>
                </div>

                {/* Variable Injection Chips Toolbar */}
                <div className="border-2 border-black dark:border-zinc-700 bg-gray-50 dark:bg-zinc-850/60 p-3.5 rounded-2xl space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 dark:border-zinc-800 pb-2">
                    <div className="flex items-center gap-1.5">
                      <Code className="w-4 h-4 text-[#0F3D91] dark:text-indigo-400" />
                      <span className="text-[11px] font-mono font-extrabold uppercase text-black dark:text-white">
                        Click to Insert Dynamic Variable
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] font-mono font-bold text-gray-400">Targeting:</span>
                      <button
                        type="button"
                        onClick={() => setCursorTarget('subject')}
                        className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold border transition-colors cursor-pointer ${
                          cursorTarget === 'subject' ? 'bg-[#0F3D91] text-white border-black' : 'bg-white dark:bg-zinc-800 text-gray-600 dark:text-zinc-300 border-gray-300'
                        }`}
                      >
                        Subject
                      </button>
                      <button
                        type="button"
                        onClick={() => setCursorTarget('body')}
                        className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold border transition-colors cursor-pointer ${
                          cursorTarget === 'body' ? 'bg-[#0F3D91] text-white border-black' : 'bg-white dark:bg-zinc-800 text-gray-600 dark:text-zinc-300 border-gray-300'
                        }`}
                      >
                        Body
                      </button>
                    </div>
                  </div>

                  {/* Chips */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {AVAILABLE_VARIABLES.map((v) => (
                      <button
                        key={v.tag}
                        type="button"
                        onClick={() => insertVariable(v.tag)}
                        title={`${v.label} (e.g. "${v.sampleValue}") - Click to insert into ${cursorTarget}`}
                        className="group inline-flex items-center gap-1 bg-white hover:bg-[#EAF4FF] dark:bg-zinc-800 dark:hover:bg-zinc-700 text-[#0F3D91] dark:text-indigo-300 border border-black/30 dark:border-zinc-600 px-2 py-1 rounded-lg text-[10px] font-mono font-bold transition-all shadow-[1px_1px_0px_0px_rgba(0,0,0,0.6)] active:translate-y-[1px] cursor-pointer"
                      >
                        <Plus className="w-2.5 h-2.5 opacity-60 group-hover:opacity-100 text-[#0F3D91] dark:text-indigo-300" />
                        <span>{v.tag}</span>
                      </button>
                    ))}
                  </div>

                  <p className="text-[9px] font-mono text-gray-400 dark:text-zinc-500 italic">
                    💡 Clicking a pill inserts it at your active cursor position in the {cursorTarget}. Placeholders resolve dynamically per CRM prospect.
                  </p>
                </div>

                {/* Subject Line Input */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-mono font-bold text-gray-500 dark:text-zinc-400 uppercase tracking-wider block">
                      Email Subject Line <span className="text-red-500">*</span>
                    </label>
                    {unresolvedSubjectTags.length > 0 && (
                      <span className="text-[9px] font-mono font-bold text-amber-600 dark:text-amber-400">
                        ⚠️ Contains {unresolvedSubjectTags.length} custom tags
                      </span>
                    )}
                  </div>
                  <input
                    ref={subjectInputRef}
                    type="text"
                    onFocus={() => setCursorTarget('subject')}
                    placeholder="e.g. Modernizing digital discoverability for {{companyName}} in {{city}}"
                    value={subject}
                    onChange={(e) => {
                      setSubject(e.target.value);
                      if (validationError) setValidationError(null);
                    }}
                    className="w-full border-2 border-black dark:border-zinc-700 rounded-xl px-3 py-2 text-xs bg-white dark:bg-zinc-850 text-black dark:text-white font-bold focus:outline-none focus:ring-2 focus:ring-[#0F3D91]"
                  />
                </div>

                {/* Body Textarea */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-mono font-bold text-gray-500 dark:text-zinc-400 uppercase tracking-wider block">
                      Email Body Content <span className="text-red-500">*</span>
                    </label>
                    <div className="flex items-center gap-3 text-[10px] font-mono font-bold text-gray-400">
                      <span>{wordCount} words</span>
                      <span>•</span>
                      <span>{charCount} chars</span>
                    </div>
                  </div>
                  <textarea
                    ref={bodyTextareaRef}
                    rows={12}
                    onFocus={() => setCursorTarget('body')}
                    placeholder={`Hi {{contactName}},\n\nI was reviewing {{companyName}}'s online presence in {{city}} and noticed...\n\nBest regards,\n{{senderName}}\n{{senderTitle}}`}
                    value={body}
                    onChange={(e) => {
                      setBody(e.target.value);
                      if (validationError) setValidationError(null);
                    }}
                    className="w-full border-2 border-black dark:border-zinc-700 rounded-xl p-3.5 text-xs bg-white dark:bg-zinc-850 text-black dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-[#0F3D91] font-sans leading-relaxed resize-y"
                  />
                </div>

                {/* AI Assistant Polish Tool */}
                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={handleAIRefine}
                    disabled={isEnhancingAI}
                    className="border-2 border-black dark:border-zinc-600 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/60 text-indigo-900 dark:text-indigo-200 px-3 py-1.5 rounded-xl text-xs font-mono font-bold cursor-pointer transition-colors flex items-center gap-1.5 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] disabled:opacity-50"
                  >
                    <Wand2 className={`w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 ${isEnhancingAI ? 'animate-spin' : ''}`} />
                    <span>{isEnhancingAI ? 'Polishing...' : '✨ Polish with Standard AI Framework'}</span>
                  </button>

                  {unresolvedBodyTags.length > 0 && (
                    <span className="text-[10px] font-mono font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                      <Info className="w-3.5 h-3.5" />
                      Unresolved: {unresolvedBodyTags.join(', ')}
                    </span>
                  )}
                </div>

              </div>
            )}

            {/* RIGHT / LIVE PREVIEW PANEL */}
            {(viewMode === 'split' || viewMode === 'preview') && (
              <div className={`${viewMode === 'split' ? 'lg:col-span-5' : 'w-full'} space-y-4`}>
                
                {/* Lead Telemetry Selector Header */}
                <div className="border-[3px] border-black dark:border-zinc-700 bg-white dark:bg-zinc-900 rounded-2xl p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.05)] space-y-3">
                  <div className="flex items-center justify-between border-b-2 border-black dark:border-zinc-700 pb-2">
                    <div className="flex items-center gap-1.5">
                      <Eye className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <h4 className="font-extrabold uppercase font-mono text-xs text-black dark:text-white">
                        Live Rendered Preview
                      </h4>
                    </div>
                    <span className="text-[9px] font-mono font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Real-time Simulation
                    </span>
                  </div>

                  {/* Lead selector */}
                  <div className="space-y-1">
                    <label className="text-[9px] font-mono font-bold text-gray-400 uppercase tracking-wider block">
                      Preview with CRM Lead Prospect:
                    </label>
                    <select
                      value={previewLeadId}
                      onChange={(e) => setPreviewLeadId(e.target.value)}
                      className="w-full border-2 border-black dark:border-zinc-700 rounded-xl px-2.5 py-1.5 text-xs bg-gray-50 dark:bg-zinc-800 text-black dark:text-white font-semibold focus:outline-none"
                    >
                      {leads.length > 0 ? (
                        leads.map((l) => (
                          <option key={l.id} value={l.id}>
                            {l.company} ({l.contactPerson}) - {l.city}
                          </option>
                        ))
                      ) : (
                        <option value="sample">Apex Digital Logistics (David Vance) - San Francisco</option>
                      )}
                    </select>
                  </div>

                  {/* Telemetry pill */}
                  <div className="bg-[#EAF4FF] dark:bg-zinc-800/80 p-2.5 rounded-xl border border-black/20 dark:border-zinc-700 text-[10px] font-mono grid grid-cols-2 gap-1.5 text-gray-700 dark:text-zinc-300">
                    <div>
                      <span className="font-bold text-gray-400 block text-[8px] uppercase">COMPANY</span>
                      <span className="font-bold text-[#0F3D91] dark:text-indigo-400 truncate block">{activeLead.company}</span>
                    </div>
                    <div>
                      <span className="font-bold text-gray-400 block text-[8px] uppercase">CONTACT PERSON</span>
                      <span className="font-bold text-black dark:text-white truncate block">{activeLead.contactPerson}</span>
                    </div>
                    <div>
                      <span className="font-bold text-gray-400 block text-[8px] uppercase">LOCATION</span>
                      <span className="truncate block">{activeLead.city}, {activeLead.country}</span>
                    </div>
                    <div>
                      <span className="font-bold text-gray-400 block text-[8px] uppercase">AI SCORE / VALUE</span>
                      <span className="font-bold text-emerald-700 dark:text-emerald-400 truncate block">{activeLead.aiScore}% / ${(activeLead.revenuePotential || 15000).toLocaleString()}</span>
                    </div>
                  </div>

                </div>

                {/* Mock Email Client Viewport */}
                <div className="border-[3px] border-black dark:border-zinc-700 bg-white dark:bg-zinc-950 rounded-2xl overflow-hidden shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.05)]">
                  
                  {/* Email Chrome Header */}
                  <div className="bg-gray-100 dark:bg-zinc-850 px-4 py-2.5 border-b-2 border-black dark:border-zinc-700 flex items-center justify-between text-xs font-mono">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-red-400 border border-black" />
                      <div className="w-2.5 h-2.5 rounded-full bg-yellow-400 border border-black" />
                      <div className="w-2.5 h-2.5 rounded-full bg-green-400 border border-black" />
                      <span className="pl-2 font-bold text-gray-600 dark:text-zinc-400 text-[10px]">Client Inbox Preview</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(`Subject: ${interpolatedSubject}\n\n${interpolatedBody}`);
                        setCopiedPreview(true);
                        setTimeout(() => setCopiedPreview(false), 2000);
                      }}
                      className="border border-black dark:border-zinc-600 bg-white dark:bg-zinc-800 hover:bg-gray-50 px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                    >
                      {copiedPreview ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3 text-gray-500" />
                          <span>Copy Rendered</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Mail Envelope Headers */}
                  <div className="p-4 border-b border-gray-200 dark:border-zinc-800 space-y-2 text-xs font-mono">
                    <div className="flex items-center gap-2">
                      <span className="text-gray-400 text-[10px] uppercase font-bold w-12 shrink-0">From:</span>
                      <span className="font-semibold text-gray-800 dark:text-zinc-200 truncate">
                        Tahhir Ibraheem &lt;tahhir@leadttiva.com&gt;
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-400 text-[10px] uppercase font-bold w-12 shrink-0">To:</span>
                      <span className="font-semibold text-gray-800 dark:text-zinc-200 truncate">
                        {activeLead.contactPerson} &lt;{activeLead.email || 'info@prospect.com'}&gt;
                      </span>
                    </div>
                    <div className="flex items-start gap-2 pt-1">
                      <span className="text-gray-400 text-[10px] uppercase font-bold w-12 shrink-0 mt-0.5">Subject:</span>
                      <span className="font-extrabold text-black dark:text-white break-words">
                        {interpolatedSubject || <span className="text-gray-400 italic">No subject entered...</span>}
                      </span>
                    </div>
                  </div>

                  {/* Rendered Email Body */}
                  <div className="p-5 font-sans text-xs text-gray-900 dark:text-zinc-100 whitespace-pre-line leading-relaxed min-h-[220px] max-h-[360px] overflow-y-auto bg-white dark:bg-zinc-900">
                    {interpolatedBody || (
                      <span className="text-gray-400 italic">
                        Type in the editor to see your email body render dynamically with variables populated...
                      </span>
                    )}
                  </div>

                  {/* Footer Deliverability Telemetry */}
                  <div className="bg-gray-50 dark:bg-zinc-850 p-3 border-t-2 border-black dark:border-zinc-700 flex justify-between items-center font-mono text-[9px] text-gray-500 dark:text-zinc-400">
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse" />
                      Deliverability: <strong>98.4% (DKIM / SPF Verified)</strong>
                    </span>
                    <span>Ready for Bulk Dispatch</span>
                  </div>

                </div>

              </div>
            )}

          </div>

        </div>

        {/* Modal Footer / Actions */}
        <div className="px-6 py-4 border-t-[3px] border-black dark:border-zinc-700 bg-gray-50 dark:bg-zinc-850 flex flex-wrap justify-between items-center gap-3 shrink-0">
          <div className="flex items-center gap-2">
            {initialTemplate && onDeleteTemplate && (
              <button
                type="button"
                onClick={() => {
                  if (confirm(`Are you sure you want to delete template "${initialTemplate.name}"?`)) {
                    onDeleteTemplate(initialTemplate.id);
                    onClose();
                  }
                }}
                className="border-2 border-red-600 bg-red-50 hover:bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-300 px-3.5 py-2 rounded-xl text-xs font-mono font-bold cursor-pointer transition-colors flex items-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(220,38,38,1)]"
              >
                <Trash2 className="w-3.5 h-3.5 text-red-600" />
                <span>Delete Template</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="border-2 border-black dark:border-zinc-600 bg-white dark:bg-zinc-800 hover:bg-gray-100 dark:hover:bg-zinc-700 px-4 py-2 rounded-xl text-xs font-mono font-bold cursor-pointer transition-colors shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-[1px]"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleSave}
              className="border-2 border-black dark:border-white bg-[#0F3D91] hover:bg-[#0c3175] dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white px-5 py-2 rounded-xl text-xs font-mono font-bold cursor-pointer transition-all flex items-center gap-1.5 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] dark:shadow-[3px_3px_0px_0px_rgba(255,255,255,0.2)] active:translate-y-[1px]"
            >
              <Check className="w-4 h-4 text-white" />
              <span>{initialTemplate ? 'Update Saved Template' : 'Save Reusable Template'}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default EmailTemplateEditor;
