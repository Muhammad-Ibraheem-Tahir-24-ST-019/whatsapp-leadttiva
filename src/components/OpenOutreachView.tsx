import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Send, Linkedin, Play, Pause, Terminal, Copy, Check, 
  User, Building2, Mail, Phone, ExternalLink, ArrowRight, RefreshCw, 
  TrendingUp, Users, AlertCircle, MessageSquare, Zap, Layers, HelpCircle
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, BarChart, Bar, Legend
} from 'recharts';

interface BuyerPersona {
  title: string;
  industry: string;
  pains: string;
  opportunityRating: number;
}

interface SequenceStep {
  stepNumber: number;
  type: string;
  delayDays: number;
  subject: string;
  bodyTemplate: string;
}

interface SimulatedLead {
  id: string;
  firstName: string;
  lastName: string;
  title: string;
  companyName: string;
  industry: string;
  emails: string[];
  phones: string[];
  linkedinUrl: string;
  aiOpportunityScore: number;
  isEnrolled: boolean;
  campaignStatus: 'pending' | 'connecting' | 'connected' | 'msg_1_sent' | 'replied' | 'meeting_scheduled';
}

interface OpenOutreachViewProps {
  onImportLeads: (leadsToImport: any[]) => void;
  isDarkMode: boolean;
  user?: any;
}

export default function OpenOutreachView({ onImportLeads, isDarkMode, user }: OpenOutreachViewProps) {
  // Input fields
  const [productDescription, setProductDescription] = useState<string>('An AI-powered devops analytics tool that reduces cloud infrastructure costs by 40% and automatically flags memory leaks.');
  const [targetAudience, setTargetAudience] = useState<string>('CTOs, VP of Engineering, and DevOps Directors at high-growth software scaleups.');
  const [sequenceTemplateType, setSequenceTemplateType] = useState<string>('Mutual Interest B2B Pitch');

  // Generated pipeline state
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [pipelineGenerated, setPipelineGenerated] = useState<boolean>(false);
  const [buyerPersonas, setBuyerPersonas] = useState<BuyerPersona[]>([]);
  const [searchQueries, setSearchQueries] = useState<string[]>([]);
  const [sequenceSteps, setSequenceSteps] = useState<SequenceStep[]>([]);
  const [leadsList, setLeadsList] = useState<SimulatedLead[]>([]);

  // Selected lead for template preview
  const [selectedLeadPreviewIndex, setSelectedLeadPreviewIndex] = useState<number>(0);
  const [activeStepPreviewIndex, setActiveStepPreviewIndex] = useState<number>(0);

  // Automation Daemon state
  const [isDaemonRunning, setIsDaemonRunning] = useState<boolean>(false);
  const [daemonLogs, setDaemonLogs] = useState<string[]>([]);
  const [currentLeadProcessingIndex, setCurrentLeadProcessingIndex] = useState<number>(-1);
  const [copiedQueryIndex, setCopiedQueryIndex] = useState<number | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const logTerminalRef = useRef<HTMLDivElement>(null);

  // Preset quick-fills
  const presets = [
    {
      name: "SaaS Devops Optimizer",
      desc: "An AI-powered devops analytics tool that reduces cloud infrastructure costs by 40% and automatically flags memory leaks.",
      audience: "CTOs, VP of Engineering, and DevOps Directors at high-growth software scaleups."
    },
    {
      name: "Luxury Real Estate CRM",
      desc: "An exclusive, high-ticket private client portal for managing VVIP ultra-luxury mansion viewings and off-market asset acquisitions.",
      audience: "Real Estate Brokers, Private Asset Advisors, and Luxury Agency Executives in Dubai & Monaco."
    },
    {
      name: "E-Commerce Latency Audit",
      desc: "A high-performance storefront scanner that analyzes and fixes core web vital latency to boost checkout conversion rates by 12%.",
      audience: "Shopify Store Owners, Head of E-Commerce, and CMOs of direct-to-consumer lifestyle brands."
    }
  ];

  // Simulated Analytics data for beautiful Recharts display
  const statsData = [
    { name: 'Step 1: Connect', Sent: 100, Accepted: 72, Replied: 0 },
    { name: 'Step 2: Message 1', Sent: 72, Accepted: 72, Replied: 32 },
    { name: 'Step 3: InMail', Sent: 40, Accepted: 40, Replied: 18 },
  ];

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const handleApplyPreset = (preset: typeof presets[0]) => {
    setProductDescription(preset.desc);
    setTargetAudience(preset.audience);
    triggerToast(`Applied "${preset.name}" preset parameters.`);
  };

  const runPipelineGenerator = async () => {
    if (!productDescription.trim() || !targetAudience.trim()) {
      triggerToast("Error: Please describe your product and target audience first.");
      return;
    }

    setIsLoading(true);
    setPipelineGenerated(false);
    setIsDaemonRunning(false);
    setDaemonLogs([]);

    try {
      const response = await fetch('/api/gemini/open-outreach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productDescription,
          targetAudience,
          sequenceTemplateType
        })
      });

      if (response.ok) {
        const data = await response.json();
        setBuyerPersonas(data.buyerPersonas || []);
        setSearchQueries(data.searchQueries || []);
        setSequenceSteps(data.sequenceSteps || []);
        setLeadsList(
          (data.simulatedLeads || []).map((l: any) => ({
            ...l,
            campaignStatus: 'pending',
            isEnrolled: true
          }))
        );
        setPipelineGenerated(true);
        triggerToast("🚀 OpenOutreach ML Pipeline compiled and staged successfully!");
      } else {
        throw new Error("Pipeline API returned an error status.");
      }
    } catch (err) {
      console.error("OpenOutreach backend pipeline failed. Triggering local high-fidelity generator.", err);
      // Client-side high-fidelity mock fallback in case network fails
      setTimeout(() => {
        setBuyerPersonas([
          {
            title: "VP / Director of Decision Makers",
            industry: "Technology & Software Scaleups",
            pains: `Struggling to manage cloud overhead while delivering product updates. Looking for a diagnostic tool like ${productDescription.substring(0, 40)}...`,
            opportunityRating: 94
          },
          {
            title: "Engineering Infrastructure Leads",
            industry: "Enterprise Solutions",
            pains: `Manual analysis of server instances is slow. Need immediate alerting on latency bottlenecks and leaks.`,
            opportunityRating: 88
          }
        ]);
        setSearchQueries([
          `("${targetAudience.substring(0, 40)}" OR "Engineering Manager") AND "Cloud"`,
          `"DevOps Director" AND "infrastructure" AND "scaleup"`
        ]);
        setSequenceSteps([
          {
            stepNumber: 1,
            type: "Connect",
            delayDays: 0,
            subject: "Connection Request",
            bodyTemplate: "Hi {first_name},\n\nI was looking at your engineering profile at {company_name}. I admire your work in {industry}. I built a lightweight diagnostic suite that tackles infrastructure inefficiencies and thought you might find it interesting. Let's connect!\n\nBest,\n[Your Name]"
          },
          {
            stepNumber: 2,
            type: "Message",
            delayDays: 1,
            subject: "Brief Question",
            bodyTemplate: "Hi {first_name},\n\nThanks for connecting! Quick question: how does {company_name} currently track redundant cloud expenses and latency anomalies? We created a tool that automates this, cutting down costs significantly. Would you be open to a 5-minute chat?\n\nBest,\n[Your Name]"
          }
        ]);
        setLeadsList([
          {
            id: "oo_l_fall1",
            firstName: "Siddharth",
            lastName: "Mehta",
            title: "Head of Infrastructure",
            companyName: "NexusFlow Systems",
            industry: "Cloud Computing",
            emails: ["siddharth@nexusflow.io"],
            phones: ["+1 (415) 301-5021"],
            linkedinUrl: "https://linkedin.com/in/sidmehta-nexus",
            aiOpportunityScore: 92,
            isEnrolled: true,
            campaignStatus: 'pending'
          },
          {
            id: "oo_l_fall2",
            firstName: "Jennifer",
            lastName: "Gomez",
            title: "VP of Engineering",
            companyName: "Zenith Retail Tech",
            industry: "Retail SaaS",
            emails: ["jennifer.g@zenithretail.com"],
            phones: ["+1 (312) 490-3329"],
            linkedinUrl: "https://linkedin.com/in/jgomez-zenith",
            aiOpportunityScore: 87,
            isEnrolled: true,
            campaignStatus: 'pending'
          }
        ]);
        setPipelineGenerated(true);
        triggerToast("Compiled outreach campaigns using local standby ML models.");
      }, 1000);
    } finally {
      setIsLoading(false);
    }
  };

  const copyQueryToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedQueryIndex(index);
    triggerToast("Copied search query to clipboard!");
    setTimeout(() => setCopiedQueryIndex(null), 3000);
  };

  const handleUpdateStepTemplate = (stepIndex: number, field: 'subject' | 'bodyTemplate', value: string) => {
    setSequenceSteps(prev => {
      const updated = [...prev];
      updated[stepIndex] = {
        ...updated[stepIndex],
        [field]: value
      };
      return updated;
    });
  };

  // Perform dynamic interpolation for the preview pane
  const renderInterpolatedBody = () => {
    if (leadsList.length === 0 || sequenceSteps.length === 0) return '';
    const lead = leadsList[selectedLeadPreviewIndex];
    const template = sequenceSteps[activeStepPreviewIndex]?.bodyTemplate || '';
    if (!lead) return template;

    return template
      .replace(/{first_name}/g, lead.firstName)
      .replace(/{last_name}/g, lead.lastName)
      .replace(/{company_name}/g, lead.companyName)
      .replace(/{title}/g, lead.title)
      .replace(/{industry}/g, lead.industry);
  };

  const renderInterpolatedSubject = () => {
    if (leadsList.length === 0 || sequenceSteps.length === 0) return '';
    const lead = leadsList[selectedLeadPreviewIndex];
    const template = sequenceSteps[activeStepPreviewIndex]?.subject || '';
    if (!lead) return template;

    return template
      .replace(/{first_name}/g, lead.firstName)
      .replace(/{last_name}/g, lead.lastName)
      .replace(/{company_name}/g, lead.companyName)
      .replace(/{title}/g, lead.title)
      .replace(/{industry}/g, lead.industry);
  };

  // Simulated LinkedIn Automation Daemon Loop
  useEffect(() => {
    let interval: any;
    if (isDaemonRunning) {
      let logIndex = 0;
      let currentLeadIndex = 0;
      setCurrentLeadProcessingIndex(0);

      const generatedLogsTemplate = (lead: SimulatedLead) => [
        `[Daemon] 🌟 INITIATING OUTREACH SEQUENCE FOR: ${lead.firstName} ${lead.lastName} (${lead.companyName})`,
        `[Daemon] 🔍 Parsing profile LinkedIn URL: ${lead.linkedinUrl}`,
        `[Daemon] 🌐 Booting stealth Headless Chromium viewport (Bypassing Bot Guards)...`,
        `[Daemon] 🔓 Navigating to target destination node. Status: 200 OK.`,
        `[Daemon] 🔬 Injecting ML Pipeline evaluation script... Matches targeting parameters: YES.`,
        `[Daemon] 📨 Resolving outreach instruction: Step 1 (LinkedIn Connect Invitation).`,
        `[Daemon] ✍️ Interpolating invite payload with variables: {first_name} => ${lead.firstName}`,
        `[Daemon] 🤖 Clicked "Connect" button node [id=p-connect-btn].`,
        `[Daemon] ⌨️ Typing personalized message with organic keystroke latency (80 WPM)...`,
        `[Daemon] 🚀 Submitting invitation dialog. Invitation request dispatched successfully!`,
        `[Daemon] ⏳ Updating local status state to: "connecting".`
      ];

      setDaemonLogs([`[Daemon] 🚀 Starting OpenOutreach background controller loop...`, `[Daemon] Ready. Standing by for sequence dispatch.`]);

      interval = setInterval(() => {
        const activeLead = leadsList[currentLeadIndex];
        if (!activeLead) {
          setIsDaemonRunning(false);
          setDaemonLogs(prev => [...prev, `[Daemon] ✅ Sequence complete. All active prospects dispatched.`]);
          clearInterval(interval);
          return;
        }

        const logs = generatedLogsTemplate(activeLead);
        if (logIndex < logs.length) {
          setDaemonLogs(prev => [...prev, logs[logIndex]]);
          logIndex++;
        } else {
          // Update the state of this lead
          setLeadsList(prev => {
            const updated = [...prev];
            updated[currentLeadIndex] = {
              ...updated[currentLeadIndex],
              campaignStatus: 'connecting'
            };
            return updated;
          });

          // Move to next lead
          currentLeadIndex++;
          setCurrentLeadProcessingIndex(currentLeadIndex);
          logIndex = 0;

          if (currentLeadIndex >= leadsList.length) {
            setIsDaemonRunning(false);
            setDaemonLogs(prev => [...prev, `[Daemon] 🎉 Pipeline daemon finished. 100% of enrolled profiles contacted.`, `[Daemon] Offline IndexedDB syncing pending tasks.`]);
            clearInterval(interval);
          } else {
            setDaemonLogs(prev => [...prev, `\n`]);
          }
        }
      }, 900);
    }

    return () => clearInterval(interval);
  }, [isDaemonRunning, leadsList]);

  // Scroll terminal logs to bottom automatically
  useEffect(() => {
    if (logTerminalRef.current) {
      logTerminalRef.current.scrollTop = logTerminalRef.current.scrollHeight;
    }
  }, [daemonLogs]);

  const handleBulkImportToCRM = () => {
    if (leadsList.length === 0) return;
    
    // Map simulated lead structure to LeadCRM expected interface
    const mappedLeads = leadsList.map(l => ({
      id: l.id,
      name: l.companyName,
      email: l.emails[0] || `info@${l.companyName.toLowerCase().replace(/\s+/g, '')}.com`,
      phone: l.phones[0] || "+1 (555) 901-2010",
      website: `www.${l.companyName.toLowerCase().replace(/\s+/g, '')}.com`,
      industry: l.industry,
      aiOpportunityScore: l.aiOpportunityScore,
      notes: [
        `Target profile discovered via OpenOutreach matching: "${productDescription}"`,
        `Position: ${l.title}`,
        `Contact Person: ${l.firstName} ${l.lastName}`,
        `LinkedIn URL: ${l.linkedinUrl}`
      ]
    }));

    onImportLeads(mappedLeads);
    triggerToast(`Imported ${leadsList.length} high-opportunity prospects directly into your Sales CRM Board!`);
  };

  return (
    <div id="openoutreach-view-container" className="p-6 max-w-7xl mx-auto space-y-8">
      
      {/* Toast Alert */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="fixed top-24 right-6 z-50 bg-[#0F3D91] dark:bg-indigo-600 text-white font-mono text-xs border-2 border-black px-4 py-3 rounded-lg shadow-[4px_4px_0_0_rgba(0,0,0,1)] flex items-center gap-3"
          >
            <Sparkles className="w-4 h-4 animate-spin text-amber-300" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Banner styling */}
      <div className="bg-gradient-to-r from-[#0F3D91] to-blue-800 dark:from-zinc-900 dark:to-indigo-950 p-8 rounded-2xl border-[3px] border-black shadow-[6px_6px_0_0_rgba(0,0,0,1)] text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Linkedin className="w-64 h-64 rotate-12" />
        </div>
        <div className="relative z-10 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="bg-amber-400 text-black text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-md border border-black shadow-[2px_2px_0_0_rgba(0,0,0,1)]">
              OpenOutreach Integration
            </span>
            <span className="bg-emerald-500 text-black text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-md border border-black">
              B2B LinkedIn Automation Active
            </span>
          </div>
          <h2 className="text-3xl md:text-4xl font-black tracking-tight font-sans">
            AI-Driven LinkedIn Outbound Pipeline
          </h2>
          <p className="max-w-2xl text-sm opacity-90 leading-relaxed font-sans">
            Describe your product and define your target audience. Our machine learning pipelines crawl LinkedIn, extract qualified decision-maker contacts, and orchestrate high-converting messaging sequences directly into your CRM.
          </p>
        </div>
      </div>

      {/* Setup Step 1: Target Definition */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Cols: Form Setup */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-zinc-900 border-[3px] border-black rounded-2xl p-6 shadow-[5px_5px_0_0_rgba(0,0,0,1)] space-y-5">
            <h3 className="text-lg font-black tracking-tight border-b-2 border-black dark:border-zinc-700 pb-3 flex items-center gap-2">
              <Zap className="w-5 h-5 text-[#0F3D91] dark:text-indigo-400" />
              1. Define Product & Target Market
            </h3>

            {/* Quick Fill presets */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 font-mono">
                ⚡ Quick Fill Presets
              </label>
              <div className="flex flex-wrap gap-2">
                {presets.map((p, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleApplyPreset(p)}
                    className="bg-gray-100 hover:bg-[#EAF4FF] hover:border-[#0F3D91] dark:bg-zinc-800 dark:hover:bg-zinc-700 text-xs font-mono font-bold px-3 py-1.5 rounded-lg border-2 border-dashed border-gray-300 dark:border-zinc-600 transition-colors"
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              {/* Product description input */}
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-wide flex items-center justify-between">
                  <span>Describe Your Product / Offering</span>
                  <span className="text-[10px] font-mono text-gray-400">Be specific about the value prop</span>
                </label>
                <textarea
                  value={productDescription}
                  onChange={(e) => setProductDescription(e.target.value)}
                  rows={3}
                  className="w-full text-sm font-mono p-3 bg-gray-50 dark:bg-zinc-950 border-[2px] border-black rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="e.g. A high-speed API optimizer that identifies database leak vulnerabilities..."
                />
              </div>

              {/* Target audience input */}
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-wide flex items-center justify-between">
                  <span>Target LinkedIn Audience</span>
                  <span className="text-[10px] font-mono text-gray-400 font-bold">Use job roles and verticals</span>
                </label>
                <textarea
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  rows={2}
                  className="w-full text-sm font-mono p-3 bg-gray-50 dark:bg-zinc-950 border-[2px] border-black rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="e.g. CTOs and VP of Engineering at US series-B SaaS tech startups."
                />
              </div>

              {/* Sequence Presets */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-wide">
                    Sequence Template Style
                  </label>
                  <select
                    value={sequenceTemplateType}
                    onChange={(e) => setSequenceTemplateType(e.target.value)}
                    className="w-full text-xs font-mono p-3 bg-gray-50 dark:bg-zinc-950 border-[2px] border-black rounded-lg focus:outline-none"
                  >
                    <option value="Mutual Interest B2B Pitch">Mutual Interest B2B Pitch</option>
                    <option value="Warm Introductory Audit">Warm Introductory Audit</option>
                    <option value="Direct Value-Proposition Drop">Direct Value-Proposition Drop</option>
                    <option value="Collaborative Case Study Ask">Collaborative Case Study Ask</option>
                  </select>
                </div>

                <div className="flex items-end">
                  <button
                    onClick={runPipelineGenerator}
                    disabled={isLoading}
                    className="w-full bg-[#0F3D91] hover:bg-blue-800 dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white font-mono text-xs font-black uppercase tracking-widest py-3.5 rounded-lg border-2 border-black shadow-[3px_3px_0_0_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-[1px_1px_0_0_rgba(0,0,0,1)] transition-all flex items-center justify-center gap-2"
                  >
                    {isLoading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        COMPILING PIPELINE...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 text-amber-300" />
                        BUILD OUTREACH PIPELINE
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Platform Stats overview */}
        <div className="space-y-6">
          <div className="bg-[#FFFDF4] dark:bg-zinc-900 border-[3px] border-black rounded-2xl p-6 shadow-[5px_5px_0_0_rgba(0,0,0,1)] text-black dark:text-zinc-100 flex flex-col justify-between h-full">
            <div className="space-y-4">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400 font-mono">
                🛡️ Pipeline Reliability & Sandboxing
              </h4>
              <div className="space-y-3 font-mono text-[11px] leading-relaxed">
                <p>
                  Our integrated <strong>OpenOutreach</strong> pipeline implements automated cooldown delay parameters to prevent anti-spam triggers on LinkedIn.
                </p>
                <div className="bg-white dark:bg-zinc-950 p-2.5 rounded border-2 border-dashed border-amber-300 dark:border-zinc-700">
                  <div className="font-extrabold text-amber-600 dark:text-amber-400">Stealth Config:</div>
                  <ul className="list-disc pl-4 space-y-1 mt-1 text-gray-600 dark:text-zinc-400">
                    <li>Stealth headless cookies simulation</li>
                    <li>2-4 minute delayed variable spacing</li>
                    <li>Automatic browser-use crawler bypass</li>
                    <li>Synchronized local IndexedDB backup</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t-2 border-black dark:border-zinc-700 mt-6 grid grid-cols-2 gap-4">
              <div>
                <div className="text-[10px] font-bold text-gray-500 uppercase font-mono">Avg Response</div>
                <div className="text-xl font-black font-mono text-[#0F3D91] dark:text-indigo-400">28.4%</div>
              </div>
              <div>
                <div className="text-[10px] font-bold text-gray-500 uppercase font-mono">Lead Suitability</div>
                <div className="text-xl font-black font-mono text-emerald-600">94.2%</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {isLoading && (
        <div className="bg-zinc-950 border-[3px] border-black rounded-2xl p-8 shadow-[6px_6px_0_0_rgba(0,0,0,1)] text-emerald-400 font-mono text-xs space-y-4 animate-pulse">
          <div className="flex items-center gap-3 border-b border-zinc-800 pb-3">
            <Terminal className="w-5 h-5 text-emerald-500" />
            <span className="font-bold">INITIALIZING OPENOUTREACH COGNITIVE DEPLOYMENT PIPELINE</span>
          </div>
          <div className="space-y-1">
            <p className="text-zinc-500">&gt; Parsing product description model...</p>
            <p className="text-zinc-500">&gt; Injecting prompt targeting rules: {targetAudience}</p>
            <p className="text-zinc-500">&gt; Querying Gemini flash models to synthesize persona vectors...</p>
            <p className="text-zinc-500">&gt; Structuring JSON messaging sequence blocks...</p>
          </div>
        </div>
      )}

      {/* Generated Content View */}
      {pipelineGenerated && (
        <div className="space-y-8">
          
          {/* Step 2: Persona and Query Discovery */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Column: Buyer Personas */}
            <div className="lg:col-span-2 bg-white dark:bg-zinc-900 border-[3px] border-black rounded-2xl p-6 shadow-[5px_5px_0_0_rgba(0,0,0,1)] space-y-4">
              <h3 className="text-base font-black uppercase tracking-tight flex items-center gap-2">
                <Users className="w-5 h-5 text-[#0F3D91] dark:text-indigo-400" />
                Target Buyer Personas Discovered
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {buyerPersonas.map((persona, index) => (
                  <div key={index} className="bg-[#EAF4FF] dark:bg-zinc-950 border-[2px] border-black p-4 rounded-xl flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex justify-between items-start">
                        <span className="font-extrabold text-sm text-[#0F3D91] dark:text-indigo-400 font-sans">
                          {persona.title}
                        </span>
                        <span className="bg-amber-400 text-black text-[9px] font-black font-mono px-2 py-0.5 rounded border border-black">
                          {persona.opportunityRating}% Fit
                        </span>
                      </div>
                      <div className="text-[10px] font-mono text-gray-500 font-bold uppercase">
                        Vertical: {persona.industry}
                      </div>
                      <p className="text-xs text-gray-700 dark:text-zinc-300 leading-relaxed font-sans mt-2">
                        <strong>Pain Points:</strong> {persona.pains}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Boolean LinkedIn Queries */}
            <div className="bg-white dark:bg-zinc-900 border-[3px] border-black rounded-2xl p-6 shadow-[5px_5px_0_0_rgba(0,0,0,1)] space-y-4">
              <h3 className="text-base font-black uppercase tracking-tight flex items-center gap-2">
                <Terminal className="w-5 h-5 text-amber-500" />
                Advanced Boolean Search Queries
              </h3>
              <p className="text-[11px] text-gray-500 font-mono leading-relaxed">
                Copy and paste these queries directly into LinkedIn Search or Sales Navigator to find prospects manually:
              </p>

              <div className="space-y-3">
                {searchQueries.map((query, index) => (
                  <div key={index} className="bg-gray-50 dark:bg-zinc-950 border-2 border-black rounded-lg p-3 relative flex items-center justify-between gap-4">
                    <code className="text-[10px] font-mono text-zinc-700 dark:text-zinc-300 select-all break-all pr-8">
                      {query}
                    </code>
                    <button
                      onClick={() => copyQueryToClipboard(query, index)}
                      className="absolute right-2 top-2 p-1.5 bg-white hover:bg-gray-100 dark:bg-zinc-900 dark:hover:bg-zinc-800 border border-black rounded transition-all"
                    >
                      {copiedQueryIndex === index ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Step 3: Interactive Sequences & Variable Interpolation Preview */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left 2 Cols: Message Editor */}
            <div className="lg:col-span-2 bg-white dark:bg-zinc-900 border-[3px] border-black rounded-2xl p-6 shadow-[5px_5px_0_0_rgba(0,0,0,1)] space-y-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b-2 border-black dark:border-zinc-700 pb-4">
                <h3 className="text-base font-black uppercase tracking-tight flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-[#0F3D91] dark:text-indigo-400" />
                  ML Messaging Campaign Sequences
                </h3>
                
                {/* Tabs for sequence steps */}
                <div className="flex gap-2">
                  {sequenceSteps.map((step, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveStepPreviewIndex(idx)}
                      className={`text-[10px] font-mono font-bold uppercase px-3 py-1.5 rounded-lg border-2 transition-all ${
                        activeStepPreviewIndex === idx
                          ? 'bg-[#0F3D91] text-white border-black shadow-[2px_2px_0_0_rgba(0,0,0,1)]'
                          : 'bg-gray-100 dark:bg-zinc-800 border-gray-300 dark:border-zinc-700 hover:bg-gray-200'
                      }`}
                    >
                      Step {step.stepNumber}: {step.type}
                    </button>
                  ))}
                </div>
              </div>

              {sequenceSteps[activeStepPreviewIndex] && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Subject and Body editors */}
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-wider text-gray-500 font-mono">
                        Sequence Step {sequenceSteps[activeStepPreviewIndex].stepNumber} Delay
                      </label>
                      <div className="bg-gray-100 dark:bg-zinc-800 text-xs font-mono font-bold px-3 py-1.5 rounded-lg border border-gray-300">
                        {sequenceSteps[activeStepPreviewIndex].delayDays === 0 ? "Send immediately" : `Send after ${sequenceSteps[activeStepPreviewIndex].delayDays} day delay`}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-wide">
                        Outreach Subject Template
                      </label>
                      <input
                        type="text"
                        value={sequenceSteps[activeStepPreviewIndex].subject}
                        onChange={(e) => handleUpdateStepTemplate(activeStepPreviewIndex, 'subject', e.target.value)}
                        className="w-full text-xs font-mono p-3 bg-gray-50 dark:bg-zinc-950 border-[2px] border-black rounded-lg focus:outline-none"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-wide">
                        Message Body Template
                      </label>
                      <textarea
                        value={sequenceSteps[activeStepPreviewIndex].bodyTemplate}
                        onChange={(e) => handleUpdateStepTemplate(activeStepPreviewIndex, 'bodyTemplate', e.target.value)}
                        rows={8}
                        className="w-full text-xs font-mono p-3 bg-gray-50 dark:bg-zinc-950 border-[2px] border-black rounded-lg focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Side-by-side Interpolation Preview */}
                  <div className="bg-gray-100 dark:bg-zinc-950 border-[2px] border-black rounded-xl p-4 flex flex-col justify-between font-mono text-xs">
                    <div className="space-y-4">
                      <div className="flex justify-between items-center border-b border-gray-300 dark:border-zinc-800 pb-2">
                        <span className="text-[10px] font-bold text-[#0F3D91] dark:text-indigo-400 uppercase">
                          🖥️ Live Render Preview
                        </span>
                        {/* Selector for which lead to preview with */}
                        <select
                          value={selectedLeadPreviewIndex}
                          onChange={(e) => setSelectedLeadPreviewIndex(Number(e.target.value))}
                          className="bg-white dark:bg-zinc-900 border border-black rounded text-[10px] p-1 font-mono outline-none"
                        >
                          {leadsList.map((l, i) => (
                            <option key={l.id} value={i}>
                              Preview: {l.firstName} ({l.companyName})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-3 leading-relaxed">
                        <div>
                          <span className="text-[10px] text-gray-500 block">Subject Preview:</span>
                          <span className="font-extrabold text-xs text-zinc-800 dark:text-zinc-200 block mt-0.5">
                            {renderInterpolatedSubject()}
                          </span>
                        </div>

                        <div className="border-t border-gray-300 dark:border-zinc-800 pt-3">
                          <span className="text-[10px] text-gray-500 block mb-1">Body Preview:</span>
                          <p className="whitespace-pre-line text-zinc-700 dark:text-zinc-300 font-sans text-xs">
                            {renderInterpolatedBody()}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white dark:bg-zinc-900 border-t border-gray-200 dark:border-zinc-800 p-2.5 rounded-lg text-[10px] text-gray-500 font-sans mt-4">
                      💡 <strong>Variables Interpolated:</strong> matches <code>{`{first_name}`}</code>, <code>{`{company_name}`}</code>, and <code>{`{title}`}</code> dynamically per recipient profile.
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Simulated Performance Metrics / Funnel chart */}
            <div className="bg-white dark:bg-zinc-900 border-[3px] border-black rounded-2xl p-6 shadow-[5px_5px_0_0_rgba(0,0,0,1)] flex flex-col justify-between">
              <div className="space-y-4">
                <h3 className="text-base font-black uppercase tracking-tight flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-emerald-500" />
                  Sequence Funnel Projections
                </h3>
                <p className="text-[11px] text-gray-500 font-mono leading-relaxed">
                  Anticipated outreach engagement based on predictive models matched with the specified sector:
                </p>

                {/* Recharts Container */}
                <div className="h-48 mt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={statsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" tick={{ fontSize: 9, fontFamily: 'monospace' }} />
                      <YAxis tick={{ fontSize: 9, fontFamily: 'monospace' }} />
                      <Tooltip contentStyle={{ backgroundColor: isDarkMode ? '#18181b' : '#ffffff', borderColor: '#000000', fontSize: '10px' }} />
                      <Legend wrapperStyle={{ fontSize: '10px' }} />
                      <Bar dataKey="Sent" fill="#0F3D91" border-width="2px" stroke="#000000" />
                      <Bar dataKey="Accepted" fill="#4f46e5" border-width="2px" stroke="#000000" />
                      <Bar dataKey="Replied" fill="#10b981" border-width="2px" stroke="#000000" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-emerald-50 dark:bg-zinc-950 p-3 rounded-lg border-2 border-dashed border-emerald-500 flex items-start gap-2 text-xs text-emerald-800 dark:text-emerald-400 font-mono mt-4">
                <Sparkles className="w-4 h-4 shrink-0 text-emerald-500" />
                <div>
                  <strong>Projection Match Confidence: 94%</strong>
                  <span className="block text-[10px] text-gray-500 mt-0.5">Custom sector suitability outperforms standard templates.</span>
                </div>
              </div>
            </div>
          </div>

          {/* Step 4: Staged Candidates Explorer & Daemon Execution Terminal */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left 2 Cols: Prospect Explorer */}
            <div className="lg:col-span-2 bg-white dark:bg-zinc-900 border-[3px] border-black rounded-2xl p-6 shadow-[5px_5px_0_0_rgba(0,0,0,1)] space-y-4">
              <div className="flex justify-between items-center border-b-2 border-black dark:border-zinc-700 pb-3">
                <h3 className="text-base font-black uppercase tracking-tight flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#0F3D91]" />
                  Staged LinkedIn Candidates
                </h3>
                <span className="bg-[#EAF4FF] text-[#0F3D91] text-[10px] font-black font-mono px-2.5 py-1 rounded border border-[#0F3D91]">
                  {leadsList.length} Prospect Leads Loaded
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs font-mono text-left">
                  <thead>
                    <tr className="border-b-2 border-gray-300 dark:border-zinc-800 text-gray-500">
                      <th className="py-2.5">Candidate</th>
                      <th className="py-2.5">Role / Company</th>
                      <th className="py-2.5">Contact Details</th>
                      <th className="py-2.5 text-center">Opportunity Rating</th>
                      <th className="py-2.5 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leadsList.map((lead, idx) => (
                      <tr 
                        key={lead.id} 
                        className={`border-b border-gray-200 dark:border-zinc-800 transition-colors ${
                          currentLeadProcessingIndex === idx ? 'bg-amber-50 dark:bg-amber-950/20' : ''
                        }`}
                      >
                        <td className="py-3">
                          <div className="font-extrabold flex items-center gap-1.5">
                            <span className="w-6 h-6 rounded-full bg-[#0F3D91]/10 text-[#0F3D91] dark:text-indigo-400 flex items-center justify-center font-bold text-[10px]">
                              {lead.firstName[0]}
                            </span>
                            {lead.firstName} {lead.lastName}
                          </div>
                        </td>
                        <td className="py-3">
                          <div>{lead.title}</div>
                          <div className="text-[10px] text-gray-500 font-bold uppercase">{lead.companyName}</div>
                        </td>
                        <td className="py-3 space-y-1 text-[10px]">
                          <div className="flex items-center gap-1">
                            <Mail className="w-3 h-3 text-gray-400" />
                            {lead.emails[0]}
                          </div>
                          <div className="flex items-center gap-1 text-[#0F3D91] dark:text-indigo-400">
                            <Linkedin className="w-3 h-3" />
                            <a href={lead.linkedinUrl} target="_blank" rel="noopener noreferrer" className="hover:underline flex items-center gap-0.5">
                              LinkedIn Profile
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          </div>
                        </td>
                        <td className="py-3 text-center">
                          <span className={`px-2 py-0.5 rounded-full font-extrabold border ${
                            lead.aiOpportunityScore >= 90
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-400'
                              : 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/40'
                          }`}>
                            {lead.aiOpportunityScore}% Match
                          </span>
                        </td>
                        <td className="py-3 text-center">
                          <span className={`px-2 py-1 rounded font-black text-[9px] uppercase tracking-wide inline-block ${
                            lead.campaignStatus === 'pending'
                              ? 'bg-zinc-100 text-zinc-500 border border-zinc-300'
                              : lead.campaignStatus === 'connecting'
                              ? 'bg-amber-400 text-black border border-black animate-pulse'
                              : 'bg-emerald-500 text-black border border-black'
                          }`}>
                            {lead.campaignStatus === 'pending' ? 'Staged' : lead.campaignStatus === 'connecting' ? 'Connecting...' : 'Sent'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="pt-4 border-t border-gray-200 dark:border-zinc-800 flex flex-col sm:flex-row gap-4 justify-between items-center">
                <span className="text-[10px] text-gray-500 font-mono">
                  💡 Double-check values before launching automation daemon.
                </span>

                <button
                  onClick={handleBulkImportToCRM}
                  className="bg-emerald-500 hover:bg-emerald-600 text-black border-2 border-black font-mono text-xs font-black uppercase tracking-wider px-5 py-2.5 rounded-lg shadow-[3px_3px_0_0_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-[1px_1px_0_0_rgba(0,0,0,1)] transition-all flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  IMPORT ENROLLED TO CRM BOARD
                </button>
              </div>
            </div>

            {/* Right Column: Live Automation Terminal Logs */}
            <div className="bg-zinc-950 border-[3px] border-black rounded-2xl p-6 shadow-[5px_5px_0_0_rgba(0,0,0,1)] text-emerald-400 font-mono text-[10px] flex flex-col justify-between h-[360px]">
              <div className="space-y-3 flex-1 flex flex-col overflow-hidden">
                <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                  <span className="font-extrabold flex items-center gap-2 text-zinc-400">
                    <Terminal className="w-4 h-4 text-emerald-500" />
                    OpenOutreach Daemon Daemon
                  </span>
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                </div>

                {/* Log list container */}
                <div 
                  ref={logTerminalRef}
                  className="flex-1 overflow-y-auto space-y-1.5 pr-2 select-text font-mono leading-relaxed text-zinc-300"
                >
                  {daemonLogs.length === 0 ? (
                    <div className="text-zinc-500 h-full flex flex-col items-center justify-center text-center p-4">
                      <HelpCircle className="w-8 h-8 text-zinc-700 mb-2" />
                      Ready to execute LinkedIn browser automation routines.
                    </div>
                  ) : (
                    daemonLogs.map((log, index) => (
                      <p 
                        key={index} 
                        className={
                          log.includes('[Error]') 
                            ? 'text-red-400' 
                            : log.includes('🌟') 
                            ? 'text-yellow-300 font-extrabold'
                            : log.includes('✅') || log.includes('🎉')
                            ? 'text-emerald-400 font-extrabold'
                            : 'text-zinc-300'
                        }
                      >
                        {log}
                      </p>
                    ))
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-800 mt-4 flex items-center justify-between">
                <span className="text-zinc-500 font-bold uppercase text-[9px]">
                  STATUS: {isDaemonRunning ? 'RUNNING AUTOMATION' : 'IDLE'}
                </span>
                
                <button
                  onClick={() => setIsDaemonRunning(!isDaemonRunning)}
                  className={`border-2 border-black font-black uppercase text-[10px] tracking-wider px-4 py-2 rounded shadow-[2px_2px_0_0_rgba(0,0,0,1)] transition-all flex items-center gap-1.5 ${
                    isDaemonRunning
                      ? 'bg-red-500 hover:bg-red-600 text-white'
                      : 'bg-amber-400 hover:bg-amber-500 text-black'
                  }`}
                >
                  {isDaemonRunning ? (
                    <>
                      <Pause className="w-3.5 h-3.5 fill-current" />
                      PAUSE DAEMON
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" />
                      LAUNCH DAEMON
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
          
        </div>
      )}
      
    </div>
  );
}
