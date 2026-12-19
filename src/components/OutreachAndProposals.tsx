import React, { useState, useEffect, useRef } from 'react';
import { LeadCRM, Campaign, Proposal, CampaignTemplate, UserMemory, EmailTemplate } from '../types';
import EmailTemplateEditor from './EmailTemplateEditor';
import { 
  Sparkles, Mail, Send, Calendar, Clock, BarChart3, FileSignature, 
  Trash2, Plus, Download, ChevronRight, PenTool, CheckSquare, Edit3,
  ShieldCheck, AlertCircle, Printer, FileText, CheckCircle2, TrendingUp, Eye,
  MessageSquare, Smartphone, Mic, Volume2, VolumeX, Play, Pause, Square, RotateCcw, AudioLines
} from 'lucide-react';

interface OutreachAndProposalsProps {
  leads: LeadCRM[];
  selectedLead: LeadCRM | null;
  onUpdateLead?: (lead: LeadCRM) => void;
  userMemory: UserMemory;
}

const templatesLibrary: EmailTemplate[] = [
  {
    id: 't_seo',
    name: '🎯 SEO & Performance Hook',
    subject: 'Modernizing digital discoverability for {{companyName}} in {{city}}',
    body: 'Hi {{contactName}},\n\nI was reviewing {{companyName}}\'s online presence in {{city}} and noticed some major SEO optimization opportunities that could help you attract more local high-value clients.\n\nSpecifically, by modernizing your site speed and structured metadata, you can expect a 30-45% bump in search traffic. I have compiled a diagnostic brief that details exactly how we can tackle this.\n\nAre you available for a brief 10-minute introductory sync this week?\n\nBest regards,\nTahhir Ibraheem\nSenior Market Advisor, Leadttiva',
    serviceFocus: 'SEO and Speed Optimization',
    category: 'SEO & Performance'
  },
  {
    id: 't_crm',
    name: '⚙️ CRM Automation Audit',
    subject: 'Operational efficiency & pipeline booking improvements for {{companyName}}',
    body: 'Hello {{contactName}},\n\nWe love what you are building at {{companyName}}! I am reaching out because we have identified potential workflows in your client onboarding pipelines that can be simplified.\n\nWith our intelligent automation and unified sales CRM setups, we typically help companies like yours save 12-15 hours of manual follow-up labor every single week.\n\nWould you be open to seeing a custom mockup we drafted for your customer funnel?\n\nSincerely,\nTahhir Ibraheem\nAutomation Architect, Leadttiva',
    serviceFocus: 'Sales CRM Setup',
    category: 'CRM Automation'
  },
  {
    id: 't_ai',
    name: '🤖 AI Agent Operations Expansion',
    subject: 'Next-gen AI Operator Integration for {{companyName}}',
    body: 'Hi {{contactName}},\n\nI hope this email finds you well. I was analyzing high-growth companies in the {{industry}} sector, and {{companyName}} immediately stood out.\n\nGiven the rapid digital changes in {{country}}, integrating server-side AI agents for customer query pre-screening can significantly improve your response times and conversion ratios.\n\nWe designed a prototype specifically tailored for {{companyName}}\'s website. Can we share a quick 2-minute video walkthrough of it with you?\n\nWarmly,\nTahhir Ibraheem\nChief Innovation Officer, Leadttiva',
    serviceFocus: 'AI Custom Agents',
    category: 'AI Custom Agents'
  }
];

function MultiChannelSequencerPanel({ 
  leads, 
  activeLead, 
  setActiveLead 
}: { 
  leads: LeadCRM[]; 
  activeLead: LeadCRM | null; 
  setActiveLead: (l: LeadCRM | null) => void;
}) {
  const [channel, setChannel] = useState<'whatsapp' | 'sms' | 'telegram'>('whatsapp');
  const [delay, setDelay] = useState<string>('15m');
  const [activeStep, setActiveStep] = useState<number>(1);
  const [simLogs, setSimLogs] = useState<string[]>([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const [isSentAnimation, setIsSentAnimation] = useState(false);

  // Dynamic template text
  const getTemplateText = (stepNum: number, currentLead: LeadCRM | null) => {
    const contact = currentLead ? currentLead.contactPerson : 'Client';
    const company = currentLead ? currentLead.company : 'Enterprise Corp';
    const score = currentLead ? currentLead.aiScore : '88';
    const valStr = currentLead ? `$${(currentLead.revenuePotential * 0.4).toLocaleString()}` : '$6,000';
    
    if (stepNum === 1) {
      return `Hey ${contact}! Tahhir here from Leadttiva. I audited ${company}'s speed scores and noticed mobile viewports are loading slow. We drafted a quick fix sheet for you. Open to seeing it?`;
    }
    if (stepNum === 2) {
      return `Thought I would drop this over: ${company}'s direct performance audit score index is ${score}%. By resolving SSL headers & Gzip issues, we can unlock around ${valStr} of extra sales. Check out the diagnostic workspace here: leadttiva.com/audit`;
    }
    return `Hey ${contact}! Quick follow-up on our overhaul brief. I'm slots-open for a 5-minute call this Thursday at 2 PM. Does that time work for your team?`;
  };

  const [customText, setCustomText] = useState('');

  // Update custom text whenever step, lead, or channel changes
  useEffect(() => {
    setCustomText(getTemplateText(activeStep, activeLead));
  }, [activeStep, activeLead]);

  const handleSimulateRun = () => {
    if (!activeLead) return;
    setIsSimulating(true);
    setSimLogs([]);
    
    const logs = [
      `[INFO] Initializing Enterprise Memory connection...`,
      `[PASS] Checked Master Record for duplicate contacts: No overlaps.`,
      `[INFO] Formulating personalized contextual parameters for ${activeLead.company}.`,
      `[SEND] Channel: ${channel.toUpperCase()} | Target: ${activeLead.contactPerson} (${activeLead.phone || '+1 (555) 0192'})`,
      `[OK] Step ${activeStep} Dispatched to mobile sandbox gateway.`,
      `[SUCCESS] Sequence scheduled: Step ${activeStep + 1} trigger set in ${delay === 'instant' ? '15 minutes' : delay === '15m' ? '15 minutes' : delay === '1d' ? '24 hours' : '72 hours'}.`
    ];

    let currentLogIndex = 0;
    const interval = setInterval(() => {
      if (currentLogIndex < logs.length) {
        setSimLogs(prev => [...prev, logs[currentLogIndex]]);
        currentLogIndex++;
      } else {
        clearInterval(interval);
        setIsSimulating(false);
        setIsSentAnimation(true);
        setTimeout(() => setIsSentAnimation(false), 2500);
      }
    }, 600);
  };

  const getPhoneTheme = () => {
    if (channel === 'whatsapp') return { bg: 'bg-[#075E54]', header: 'bg-[#075E54] text-white', accent: 'bg-[#128C7E]', bubble: 'bg-[#DCF8C6]' };
    if (channel === 'sms') return { bg: 'bg-indigo-600', header: 'bg-indigo-700 text-white', accent: 'bg-indigo-500', bubble: 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-900 dark:text-zinc-100' };
    return { bg: 'bg-[#0088cc]', header: 'bg-[#0088cc] text-white', accent: 'bg-[#229ED9]', bubble: 'bg-sky-100 dark:bg-sky-950 text-sky-950 dark:text-zinc-100' };
  };

  const theme = getPhoneTheme();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start text-black dark:text-white">
      
      {/* Configuration Settings Panel */}
      <div className="lg:col-span-7 space-y-5">
        <div className="border-[3px] border-black dark:border-zinc-700 bg-white dark:bg-zinc-900 rounded-2xl p-6 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] dark:shadow-[3px_3px_0px_0px_rgba(255,255,255,0.05)]">
          <div className="border-b-2 border-black dark:border-zinc-700 pb-3 mb-4">
            <h3 className="font-extrabold text-[#22C55E] dark:text-green-400 text-base flex items-center gap-1.5">
              <MessageSquare className="w-5 h-5 text-[#22C55E] dark:text-green-400" /> Multi-Channel Automation Sequence Studio
            </h3>
            <p className="text-[10px] font-mono text-gray-500 dark:text-zinc-400 font-bold uppercase">Design & Simulate personalized high-deliverability conversational pipelines</p>
          </div>

          <div className="space-y-4 text-xs font-sans">
            {/* Lead selector & Channel */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-wider">Recipient Company</label>
                <select
                  value={activeLead?.id || ''}
                  onChange={(e) => {
                    const selected = leads.find(l => l.id === e.target.value);
                    if (selected) setActiveLead(selected);
                  }}
                  className="w-full border-2 border-black dark:border-zinc-700 rounded-xl px-3 py-2 text-xs bg-white dark:bg-zinc-850 text-black dark:text-white font-semibold focus:outline-none"
                >
                  {leads.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.company} ({l.contactPerson})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-wider">Channel Platform</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setChannel('whatsapp')}
                    className={`py-1.5 border-2 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${
                      channel === 'whatsapp' ? 'bg-[#22C55E]/10 border-[#22C55E] text-[#15803D]' : 'border-gray-200 dark:border-zinc-800'
                    }`}
                  >
                    🟢 WhatsApp
                  </button>
                  <button
                    onClick={() => setChannel('sms')}
                    className={`py-1.5 border-2 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${
                      channel === 'sms' ? 'bg-indigo-600/10 border-indigo-600 text-indigo-600 dark:text-indigo-400' : 'border-gray-200 dark:border-zinc-800'
                    }`}
                  >
                    🔵 SMS Text
                  </button>
                  <button
                    onClick={() => setChannel('telegram')}
                    className={`py-1.5 border-2 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${
                      channel === 'telegram' ? 'bg-sky-500/10 border-sky-500 text-sky-600 dark:text-sky-400' : 'border-gray-200 dark:border-zinc-800'
                    }`}
                  >
                    🔷 Telegram
                  </button>
                </div>
              </div>
            </div>

            {/* Sequence Steps */}
            <div className="space-y-2 pt-2">
              <label className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-wider">Active Sequence Step Trigger</label>
              <div className="grid grid-cols-3 border-2 border-black dark:border-zinc-700 rounded-xl overflow-hidden p-1 bg-gray-50 dark:bg-zinc-850 gap-1">
                <button
                  onClick={() => setActiveStep(1)}
                  className={`py-2 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${
                    activeStep === 1 ? 'bg-black text-white dark:bg-white dark:text-black' : 'text-gray-500'
                  }`}
                >
                  Step 1 (Cold Intro)
                </button>
                <button
                  onClick={() => setActiveStep(2)}
                  className={`py-2 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${
                    activeStep === 2 ? 'bg-black text-white dark:bg-white dark:text-black' : 'text-gray-500'
                  }`}
                >
                  Step 2 (Audit Value)
                </button>
                <button
                  onClick={() => setActiveStep(3)}
                  className={`py-2 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${
                    activeStep === 3 ? 'bg-black text-white dark:bg-white dark:text-black' : 'text-gray-500'
                  }`}
                >
                  Step 3 (Call Request)
                </button>
              </div>
            </div>

            {/* Delay & Sequence Offset */}
            <div className="space-y-1">
              <label className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-wider">Follow-up Step Delay Interval</label>
              <select
                value={delay}
                onChange={(e) => setDelay(e.target.value)}
                className="w-full border-2 border-black dark:border-zinc-700 rounded-xl px-3 py-2 text-xs bg-white dark:bg-zinc-850 text-black dark:text-white font-semibold focus:outline-none"
              >
                <option value="instant">Run instantly upon previous trigger delivery confirm</option>
                <option value="15m">15 Minutes offset (Recommended for cold warm-up)</option>
                <option value="1d">1 Day offset (Safe conversational rhythm)</option>
                <option value="3d">3 Days gap interval</option>
              </select>
            </div>

            {/* Editable Sequence content */}
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-wider">Sequence Message Body</label>
                <span className="text-[9px] font-mono font-bold text-emerald-600 dark:text-emerald-400 uppercase">⚡ Auto-personalized</span>
              </div>
              <textarea
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                rows={4}
                className="w-full border-2 border-black dark:border-zinc-700 rounded-xl p-3.5 text-xs bg-white dark:bg-zinc-850 text-black dark:text-white font-semibold focus:outline-none font-sans leading-relaxed"
              />
            </div>

            {/* Simulated Live Action Logs */}
            {simLogs.length > 0 && (
              <div className="bg-black text-green-400 p-3.5 rounded-xl border-2 border-zinc-800 font-mono text-[9px] space-y-1 text-left max-h-[140px] overflow-y-auto">
                {simLogs.map((log, index) => (
                  <p key={index}>{log}</p>
                ))}
              </div>
            )}

            {/* Submit Sequence / Run */}
            <button
              onClick={handleSimulateRun}
              disabled={isSimulating}
              className={`w-full border-2 border-black dark:border-white py-3 rounded-xl font-bold text-xs tracking-tight transition-all cursor-pointer shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] dark:shadow-[3px_3px_0px_0px_rgba(255,255,255,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none ${
                isSimulating 
                  ? 'bg-zinc-200 text-zinc-500 cursor-not-allowed shadow-none' 
                  : 'bg-[#22C55E] hover:bg-[#16a34a] text-white'
              }`}
            >
              {isSimulating ? '🚀 SIMULATION SEQUENCE IN PROGRESS...' : '⚡ TRIGGER BULK MULTI-CHANNEL CAMPAIGN'}
            </button>
          </div>
        </div>
      </div>

      {/* Smartphone Visual live-preview Simulator */}
      <div className="lg:col-span-5 flex justify-center">
        <div className="w-full max-w-[280px] border-[4px] border-black dark:border-zinc-700 bg-zinc-900 rounded-[36px] overflow-hidden shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-2.5 relative flex flex-col h-[460px]">
          
          {/* Phone Speaker Notch */}
          <div className="w-24 h-4 bg-black rounded-full mx-auto mb-2 relative flex items-center justify-center">
            <div className="w-10 h-1 bg-zinc-700 rounded-full" />
          </div>

          {/* Internal Screen Content */}
          <div className="bg-[#ECE5DD] dark:bg-zinc-950 flex-1 rounded-[24px] overflow-hidden flex flex-col relative border-2 border-black">
            
            {/* Screen Header */}
            <div className={`${theme.header} p-3 text-left shrink-0 flex items-center gap-2 border-b border-black/10`}>
              <div className="w-6 h-6 rounded-full bg-white text-black font-extrabold flex items-center justify-center text-[10px] shrink-0 border border-black/20">
                {activeLead?.contactPerson?.[0] || 'C'}
              </div>
              <div className="truncate flex-1">
                <div className="flex items-center gap-1">
                  <span className="text-[10px] font-black leading-tight truncate">{activeLead?.contactPerson || 'Decision Maker'}</span>
                  <span className="text-[8px]" title="Verified Decision Maker">✅</span>
                </div>
                <span className="text-[7px] block font-mono font-bold uppercase opacity-85">{activeLead?.company || 'Enterprise'}</span>
              </div>
              <div className="text-[8px] font-mono text-right font-bold shrink-0 opacity-80">
                ● LIVE
              </div>
            </div>

            {/* Chat Messages Body Container */}
            <div className="flex-1 p-3 overflow-y-auto space-y-3 font-sans text-left relative flex flex-col justify-end">
              
              {/* Info System Alert Bubble */}
              <div className="mx-auto bg-amber-100 dark:bg-amber-950 border border-black/10 px-2 py-1 rounded-lg text-center text-[7px] text-amber-900 dark:text-amber-200 font-bold uppercase tracking-wider font-mono">
                🛡 Verified No-Duplicate Sandbox Checked
              </div>

              {/* Dynamic outgoing chat bubble */}
              <div className="max-w-[85%] self-end">
                <div className={`${theme.bubble} text-black border-[1.5px] border-black p-2.5 rounded-xl text-[9px] font-semibold leading-relaxed relative shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]`}>
                  <p>{customText}</p>
                  <span className="block text-[6px] text-right font-mono text-gray-500 mt-1 uppercase font-bold">
                    ✓ Sent UTC/GMT • {channel.toUpperCase()}
                  </span>
                </div>
              </div>

              {/* Typed Reply Simulated Animation */}
              {isSentAnimation && (
                <div className="max-w-[75%] self-start animate-bounce">
                  <div className="bg-white text-black dark:bg-zinc-900 border-[1.5px] border-black p-2 rounded-xl text-[8px] font-bold shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] font-mono flex items-center gap-1 text-green-600">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping" />
                    <span>Deliverability Confirmed!</span>
                  </div>
                </div>
              )}

            </div>

            {/* Phone Footer input bar mockup */}
            <div className="p-2 bg-gray-50 dark:bg-zinc-900 border-t border-black/10 flex items-center gap-1.5 shrink-0">
              <div className="bg-white dark:bg-zinc-850 border border-black/20 rounded-full flex-1 px-2.5 py-1 text-[7px] text-gray-400 text-left font-semibold">
                Compose sequencers...
              </div>
              <div className="w-5 h-5 rounded-full bg-emerald-500 border border-black flex items-center justify-center shrink-0">
                <span className="text-[8px] text-white font-black">▶</span>
              </div>
            </div>

          </div>

          {/* Bottom Home Indicator Bar */}
          <div className="w-20 h-1.5 bg-zinc-700 rounded-full mx-auto mt-2" />

        </div>
      </div>

    </div>
  );
}

interface PitchPracticeStudioProps {
  textToRead: string;
  subjectToRead?: string;
  leadCompany?: string;
  leadContact?: string;
}

function PitchPracticeStudio({ textToRead, subjectToRead = '', leadCompany = 'Prospect', leadContact = 'Client' }: PitchPracticeStudioProps) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [rate, setRate] = useState(1.0);
  const [pitch, setPitch] = useState(1.0);
  const [voices, setVoices] = useState<any[]>([]);
  const [selectedVoiceName, setSelectedVoiceName] = useState<string>('');
  
  // Recitation Practice Mode
  const [isPracticeMode, setIsPracticeMode] = useState(false);
  const [practiceTimer, setPracticeTimer] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const timerRef = useRef<any>(null);

  const synthRef = useRef<any>(
    typeof window !== 'undefined' ? window.speechSynthesis : null
  );
  const utteranceRef = useRef<any>(null);

  // Load voices
  useEffect(() => {
    if (!synthRef.current) return;

    const loadVoices = () => {
      const availableVoices = synthRef.current?.getVoices() || [];
      setVoices(availableVoices);
      
      // Default selection: find an English voice or use the first one
      if (availableVoices.length > 0) {
        const defaultVoice = availableVoices.find((v: any) => v.lang.startsWith('en-') && v.name.includes('Google')) ||
                             availableVoices.find((v: any) => v.lang.startsWith('en-')) ||
                             availableVoices[0];
        setSelectedVoiceName(defaultVoice ? defaultVoice.name : '');
      }
    };

    loadVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    return () => {
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, []);

  // Timer logic for Practice Mode
  useEffect(() => {
    if (isTimerRunning) {
      timerRef.current = setInterval(() => {
        setPracticeTimer(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isTimerRunning]);

  const handleStartPracticeTimer = () => {
    setPracticeTimer(0);
    setIsTimerRunning(true);
  };

  const handleStopPracticeTimer = () => {
    setIsTimerRunning(false);
  };

  const handleResetPracticeTimer = () => {
    setIsTimerRunning(false);
    setPracticeTimer(0);
  };

  // Convert timer to MM:SS format
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Speak function
  const handleSpeak = () => {
    if (!synthRef.current) return;

    // If paused, resume
    if (isPaused) {
      synthRef.current.resume();
      setIsPaused(false);
      setIsSpeaking(true);
      return;
    }

    // Otherwise, start a fresh speak
    synthRef.current.cancel();

    // Prepare text to read - clean up placeholders or markdown if any
    const fullText = subjectToRead 
      ? `Subject of your email. ${subjectToRead}. Body of your email. ${textToRead}`
      : textToRead;

    const utterance = new SpeechSynthesisUtterance(fullText);
    utteranceRef.current = utterance;

    // Find voice
    if (selectedVoiceName) {
      const voice = voices.find((v: any) => v.name === selectedVoiceName);
      if (voice) utterance.voice = voice;
    }

    utterance.rate = rate;
    utterance.pitch = pitch;

    utterance.onstart = () => {
      setIsSpeaking(true);
      setIsPaused(false);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };

    utterance.onerror = (e) => {
      console.error('Speech synthesis error:', e);
      setIsSpeaking(false);
      setIsPaused(false);
    };

    synthRef.current.speak(utterance);
  };

  const handlePause = () => {
    if (!synthRef.current) return;
    synthRef.current.pause();
    setIsPaused(true);
  };

  const handleStop = () => {
    if (!synthRef.current) return;
    synthRef.current.cancel();
    setIsSpeaking(false);
    setIsPaused(false);
  };

  // Voice Coach Insights
  const wordCount = textToRead ? textToRead.split(/\s+/).filter(Boolean).length : 0;
  // Dynamic estimates: speaking rate is usually 130-150 words per minute
  const targetDuration = Math.max(10, Math.round((wordCount / 140) * 60));

  const containsQuestion = textToRead?.includes('?');
  const containsMeeting = textToRead?.toLowerCase().includes('sync') || 
                           textToRead?.toLowerCase().includes('meet') || 
                           textToRead?.toLowerCase().includes('call') || 
                           textToRead?.toLowerCase().includes('introductory');

  return (
    <div className="border-[3px] border-black dark:border-zinc-700 bg-amber-50/40 dark:bg-zinc-900/40 p-5 rounded-2xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] dark:shadow-[3px_3px_0px_0px_rgba(255,255,255,0.05)] text-left mt-5 space-y-4">
      <div className="flex justify-between items-center border-b-[2px] border-black dark:border-zinc-700 pb-2.5">
        <h4 className="font-extrabold text-[#0F3D91] dark:text-indigo-400 text-xs flex items-center gap-1.5 uppercase tracking-wide">
          <Mic className="w-4 h-4 text-[#0F3D91] dark:text-indigo-400 animate-pulse" /> 🎙 Sales Pitch Practice Studio
        </h4>
        <span className="text-[8px] font-mono font-bold text-amber-600 dark:text-amber-400 uppercase tracking-widest bg-amber-100 dark:bg-amber-950/40 px-2 py-0.5 rounded-lg border border-amber-300 dark:border-amber-900">
          Agent Read-Out
        </span>
      </div>

      {!synthRef.current ? (
        <div className="bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-300 p-3 rounded-xl border border-red-200 dark:border-red-900 flex items-center gap-2 text-[11px] font-mono">
          <VolumeX className="w-4 h-4 shrink-0" />
          <span>SpeechSynthesis API is not supported in this browser viewport or container environment.</span>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-[10px] text-gray-500 dark:text-zinc-400 font-medium">
            Listen to the AI Agent deliver this personalized sequence, then switch on <strong>Practice Mode</strong> to speak it back and calibrate your flow.
          </p>

          {/* Voice Selection and Controls Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="space-y-1">
              <label className="text-[9px] font-mono font-black text-gray-400 dark:text-zinc-500 uppercase">Coach Voice Tone</label>
              <select
                value={selectedVoiceName}
                onChange={(e) => setSelectedVoiceName(e.target.value)}
                className="w-full border-2 border-black dark:border-zinc-700 rounded-xl px-2.5 py-1.5 text-[11px] bg-white dark:bg-zinc-850 text-black dark:text-white font-semibold focus:outline-none font-mono"
              >
                {voices.length === 0 ? (
                  <option value="">Default System Voice</option>
                ) : (
                  voices.map((v: any) => (
                    <option key={v.name} value={v.name}>
                      {v.name} ({v.lang})
                    </option>
                  ))
                )}
              </select>
            </div>

            {/* Speaking Controls */}
            <div className="space-y-1">
              <label className="text-[9px] font-mono font-black text-gray-400 dark:text-zinc-500 uppercase block">Speech Controls</label>
              <div className="flex gap-2">
                {isSpeaking && !isPaused ? (
                  <button
                    onClick={handlePause}
                    className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-bold py-1.5 rounded-xl border-2 border-black dark:border-zinc-700 text-[11px] flex items-center justify-center gap-1 cursor-pointer transition-colors shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-[1px]"
                  >
                    <Pause className="w-3.5 h-3.5" /> Pause
                  </button>
                ) : (
                  <button
                    onClick={handleSpeak}
                    className="flex-1 bg-[#0F3D91] dark:bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-1.5 rounded-xl border-2 border-black dark:border-white text-[11px] flex items-center justify-center gap-1 cursor-pointer transition-colors shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-[1px]"
                  >
                    <Play className="w-3.5 h-3.5" /> {isPaused ? 'Resume' : 'Listen Pitch'}
                  </button>
                )}

                {(isSpeaking || isPaused) && (
                  <button
                    onClick={handleStop}
                    className="bg-red-500 hover:bg-red-600 text-white font-bold px-3 py-1.5 rounded-xl border-2 border-black dark:border-zinc-700 text-[11px] flex items-center justify-center cursor-pointer transition-colors shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-[1px]"
                    title="Stop Read-Out"
                  >
                    <Square className="w-3.5 h-3.5 fill-current" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Speed & Pitch Controls Slider Row */}
          <div className="grid grid-cols-2 gap-4 bg-white dark:bg-zinc-850 p-3 border-2 border-black dark:border-zinc-700 rounded-xl">
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="text-[9px] font-mono font-bold text-gray-400 uppercase">Pacing Speed: {rate}x</label>
              </div>
              <input
                type="range"
                min="0.5"
                max="2.0"
                step="0.1"
                value={rate}
                onChange={(e) => setRate(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-gray-250 dark:bg-zinc-750 rounded-lg appearance-none cursor-pointer accent-[#0F3D91] dark:accent-indigo-400"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="text-[9px] font-mono font-bold text-gray-400 uppercase">Pitch Tone: {pitch}x</label>
              </div>
              <input
                type="range"
                min="0.5"
                max="1.5"
                step="0.1"
                value={pitch}
                onChange={(e) => setPitch(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-gray-250 dark:bg-zinc-750 rounded-lg appearance-none cursor-pointer accent-[#0F3D91] dark:accent-indigo-400"
              />
            </div>
          </div>

          {/* Waveform Visualization */}
          {isSpeaking && !isPaused && (
            <div className="flex items-center justify-center gap-1.5 bg-indigo-50/50 dark:bg-zinc-850 py-2 rounded-xl border border-dashed border-indigo-200 dark:border-zinc-700">
              <AudioLines className="w-4 h-4 text-indigo-500 animate-pulse" />
              <div className="flex gap-0.5 items-end h-4">
                {[...Array(8)].map((_, i) => {
                  const delays = ['0.1s', '0.4s', '0.2s', '0.6s', '0.3s', '0.5s', '0.15s', '0.25s'];
                  const heights = ['h-2', 'h-4', 'h-3', 'h-4', 'h-2', 'h-3.5', 'h-1.5', 'h-3'];
                  return (
                    <span 
                      key={i} 
                      className={`w-1 ${heights[i]} bg-indigo-600 dark:bg-indigo-400 rounded-full animate-bounce`} 
                      style={{ animationDelay: delays[i], animationDuration: '0.8s' }}
                    />
                  );
                })}
              </div>
              <span className="text-[9px] font-mono font-bold text-indigo-600 dark:text-indigo-400 tracking-wide uppercase">AI Agent Speaking Pitch...</span>
            </div>
          )}

          {/* Toggle Recitation Practice Mode */}
          <div className="border-t border-black/10 dark:border-zinc-700/50 pt-3">
            <div className="flex justify-between items-center mb-2.5">
              <span className="text-[10px] font-mono font-extrabold text-gray-400 dark:text-zinc-500 uppercase">Practice Your Recitation Pitch</span>
              <button
                onClick={() => {
                  setIsPracticeMode(!isPracticeMode);
                  handleResetPracticeTimer();
                }}
                className={`px-3 py-1 border-2 rounded-xl text-[10px] font-mono font-bold transition-all cursor-pointer ${
                  isPracticeMode 
                    ? 'bg-emerald-500 text-white border-black' 
                    : 'bg-white dark:bg-zinc-800 border-gray-200 dark:border-zinc-700 text-gray-600 dark:text-zinc-400'
                }`}
              >
                {isPracticeMode ? '✓ Practice Mode Active' : '🎙 Enable Practice Stop-watch'}
              </button>
            </div>

            {isPracticeMode && (
              <div className="bg-emerald-50/40 dark:bg-zinc-850/60 border-2 border-dashed border-emerald-400 p-3.5 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${isTimerRunning ? 'bg-red-500 animate-ping' : 'bg-gray-400'}`} />
                    <span className="text-xs font-mono font-bold text-gray-700 dark:text-zinc-300">Practice Stopwatch:</span>
                  </div>
                  <span className="text-base font-mono font-black text-emerald-700 dark:text-emerald-400">{formatTime(practiceTimer)}</span>
                </div>

                <div className="flex gap-2">
                  {!isTimerRunning ? (
                    <button
                      onClick={handleStartPracticeTimer}
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1 px-3 rounded-lg text-[10px] cursor-pointer shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] active:translate-y-[1px]"
                    >
                      ▶ Start Pitch Timer
                    </button>
                  ) : (
                    <button
                      onClick={handleStopPracticeTimer}
                      className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-bold py-1 px-3 rounded-lg text-[10px] cursor-pointer shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] active:translate-y-[1px]"
                    >
                      ⏸ Pause Timer
                    </button>
                  )}
                  <button
                    onClick={handleResetPracticeTimer}
                    className="border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-850 hover:bg-gray-50 text-black dark:text-zinc-300 font-semibold p-1 px-2.5 rounded-lg text-[10px] flex items-center justify-center gap-1 cursor-pointer"
                    title="Reset Practice Timer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="bg-white dark:bg-zinc-900 border border-emerald-200 dark:border-zinc-800 p-2.5 rounded-lg text-[10px] text-emerald-800 dark:text-emerald-400 leading-normal font-sans">
                  🗣️ <strong>How to Practice:</strong> Click "Start Pitch Timer" and recite the custom script aloud. Aim to finish near the target duration of <strong>~{targetDuration} seconds</strong> with a warm, steady, and confident delivery. Focus on pausing at paragraph breaks!
                </div>
              </div>
            )}
          </div>

          {/* Coach Insight Summary Panel */}
          <div className="bg-white dark:bg-zinc-850 border-2 border-black dark:border-zinc-700 p-3 rounded-xl space-y-2 text-[10px] font-sans">
            <p className="font-mono text-gray-400 dark:text-zinc-500 font-bold uppercase tracking-wide">🎙 AI Speech Coach Smart Diagnostics</p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-gray-600 dark:text-zinc-400">
              <p>Word Count: <strong className="text-black dark:text-white font-semibold">{wordCount} words</strong></p>
              <p>Target Pitch Duration: <strong className="text-black dark:text-white font-semibold">{targetDuration}s</strong></p>
              <p>Lead Reference: <strong className="text-black dark:text-white font-semibold">{leadCompany}</strong></p>
              <p>Contact Reference: <strong className="text-black dark:text-white font-semibold">{leadContact}</strong></p>
            </div>

            <div className="border-t border-gray-100 dark:border-zinc-800/80 pt-1.5 space-y-1 leading-normal font-mono text-[9px] text-gray-500 dark:text-zinc-400">
              {containsQuestion && (
                <p className="text-indigo-600 dark:text-indigo-400 font-semibold flex items-start gap-1">
                  <span>💡</span>
                  <span><strong>Question Highlighted:</strong> Pitch includes a call-to-action question. Reduce your speaking volume slightly when asking questions to invite conversation.</span>
                </p>
              )}
              {containsMeeting && (
                <p className="text-amber-700 dark:text-amber-400 font-semibold flex items-start gap-1">
                  <span>💡</span>
                  <span><strong>Meeting Sync Trigger:</strong> Pitch requests a meeting. Ensure your voice sounds helpful and operational rather than purely sales-y.</span>
                </p>
              )}
              <p className="flex items-start gap-1">
                <span>💡</span>
                <span>Speak from your diaphragm. Keep a smile in your voice when mentioning the contact person name (<strong>{leadContact}</strong>).</span>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function OutreachAndProposals({ leads, selectedLead, onUpdateLead, userMemory }: OutreachAndProposalsProps) {
  
  const [activeTab, setActiveTab] = useState<'outreach' | 'whatsapp' | 'proposals'>('outreach');

  // Custom persistent template library state
  const [templates, setTemplates] = useState<EmailTemplate[]>(() => {
    const saved = localStorage.getItem('leadttiva_email_templates');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Error parsing templates:", e);
      }
    }
    return templatesLibrary;
  });

  // Modal EmailTemplateEditor states
  const [isTemplateEditorOpen, setIsTemplateEditorOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<EmailTemplate | null>(null);

  // Hydrate templates from server on mount
  useEffect(() => {
    fetchEmailTemplates();
  }, []);

  const fetchEmailTemplates = async () => {
    try {
      const res = await fetch('/api/templates');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setTemplates(data);
        }
      }
    } catch (err) {
      console.error('Error fetching email templates:', err);
    }
  };

  useEffect(() => {
    localStorage.setItem('leadttiva_email_templates', JSON.stringify(templates));
  }, [templates]);

  // Outreach Email Template Studio state
  const [selectedTemplate, setSelectedTemplate] = useState<EmailTemplate>(() => templates[0] || templatesLibrary[0]);
  const [activeLead, setActiveLead] = useState<LeadCRM | null>(selectedLead || leads[0] || null);
  const [customSubject, setCustomSubject] = useState('');
  const [customBody, setCustomBody] = useState('');
  const [copied, setCopied] = useState(false);
  const [simulatingSend, setSimulatingSend] = useState(false);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);

  // New Custom Template Form States (inline)
  const [newTmplName, setNewTmplName] = useState('');
  const [newTmplFocus, setNewTmplFocus] = useState('');
  const [newTmplSubject, setNewTmplSubject] = useState('');
  const [newTmplBody, setNewTmplBody] = useState('');

  const handleOpenCreateTemplate = () => {
    setEditingTemplate(null);
    setIsTemplateEditorOpen(true);
  };

  const handleOpenEditTemplate = (tmpl: EmailTemplate) => {
    setEditingTemplate(tmpl);
    setIsTemplateEditorOpen(true);
  };

  const handleSaveModalTemplate = async (savedTmpl: EmailTemplate) => {
    const exists = templates.some(t => t.id === savedTmpl.id);
    const updated = exists 
      ? templates.map(t => t.id === savedTmpl.id ? savedTmpl : t)
      : [savedTmpl, ...templates];
    setTemplates(updated);
    setSelectedTemplate(savedTmpl);

    try {
      await fetch('/api/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(savedTmpl)
      });
    } catch (e) {
      console.error('Failed to sync template to server:', e);
    }
  };

  const handleDeleteModalTemplate = async (templateId: string) => {
    const updated = templates.filter(t => t.id !== templateId);
    setTemplates(updated);
    if (selectedTemplate.id === templateId) {
      setSelectedTemplate(updated[0] || templatesLibrary[0]);
    }
    try {
      await fetch(`/api/templates/${templateId}`, { method: 'DELETE' });
    } catch (e) {
      console.error('Failed to delete template from server:', e);
    }
  };

  const handleSaveCustomTemplate = async () => {
    if (!newTmplName.trim() || !newTmplSubject.trim() || !newTmplBody.trim()) {
      alert("Please fill in the Template Name, Subject, and Body Content.");
      return;
    }
    const newTemplate: EmailTemplate = {
      id: `custom_t_${Date.now()}`,
      name: `✨ ${newTmplName.trim()}`,
      subject: newTmplSubject.trim(),
      body: newTmplBody.trim(),
      serviceFocus: newTmplFocus.trim() || 'Custom Outreach',
      category: newTmplFocus.trim() || 'Custom Outreach',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    const updated = [newTemplate, ...templates];
    setTemplates(updated);
    setSelectedTemplate(newTemplate);
    
    // reset fields
    setNewTmplName('');
    setNewTmplFocus('');
    setNewTmplSubject('');
    setNewTmplBody('');

    try {
      await fetch('/api/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTemplate)
      });
    } catch (e) {
      console.error('Failed to sync custom template to server:', e);
    }

    alert(`Successfully added "${newTemplate.name}" to your persistent templates library!`);
  };

  // Proposal Creation form state
  const [activePropTarget, setActivePropTarget] = useState<LeadCRM | null>(selectedLead || leads[0] || null);
  const [propTitle, setPropTitle] = useState('');
  const [propSummary, setPropSummary] = useState('');
  const [propProblem, setPropProblem] = useState('');
  const [propSolution, setPropSolution] = useState('');
  const [propPricingTotal, setPropPricingTotal] = useState('$15,000');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiProposalData, setAiProposalData] = useState<any>(null);

  // AI Proposal Auditor states
  const [personalizationScore, setPersonalizationScore] = useState(0);
  const [auditFeedback, setAuditFeedback] = useState<string[]>([]);
  const [auditTone, setAuditTone] = useState('Drafting');
  const [auditClarity, setAuditClarity] = useState('Drafting');

  // Interactive PDF Preview states
  const [previewProposal, setPreviewProposal] = useState<Proposal | null>(null);

  // Auto-auditing logic
  useEffect(() => {
    let score = 0;
    const feedback: string[] = [];
    if (!activePropTarget) {
      setPersonalizationScore(0);
      setAuditFeedback(["No recipient lead selected."]);
      return;
    }
    score += 15; // Selected lead exists
    feedback.push("✓ Recipient Lead CRM Profile Active (+15%)");

    if (propTitle.toLowerCase().includes(activePropTarget.company.toLowerCase())) {
      score += 20;
      feedback.push("✓ Proposal Title specifies target company name (+20%)");
    } else {
      feedback.push("▲ Add target company name to Proposal Title for premium personalization");
    }

    if (propSummary.toLowerCase().includes(activePropTarget.city.toLowerCase()) || propSummary.toLowerCase().includes(activePropTarget.country.toLowerCase())) {
      score += 20;
      feedback.push("✓ Project Summary cites localized city or country market trends (+20%)");
    } else {
      feedback.push("▲ Localize your Project Summary with reference to " + activePropTarget.city);
    }

    if (propProblem.trim().length > 30) {
      score += 15;
      feedback.push("✓ Problem Statement explicitly covers technical user experience / speed bottlenecks (+15%)");
    } else {
      feedback.push("▲ Flesh out the Problem Statement with details of their website audit logs");
    }

    if (propSolution.trim().length > 30) {
      score += 15;
      feedback.push("✓ Solution Statement articulates specific Leadttiva modernization services (+15%)");
    } else {
      feedback.push("▲ Elaborate on the custom Leadttiva solution framework to increase conversion confidence");
    }

    if (propPricingTotal.trim().length > 0) {
      score += 15;
      feedback.push("✓ Pricing schedule investment explicitly stated (+15%)");
    }

    setPersonalizationScore(score);
    setAuditFeedback(feedback);
    setAuditTone(score > 70 ? "Highly Professional & Persuasive" : "Neutral / Informative");
    setAuditClarity(score > 80 ? "Elite (Highly Actionable & Complete)" : "Needs Context");
  }, [activePropTarget, propTitle, propSummary, propProblem, propSolution, propPricingTotal]);

  // Dynamic populate trigger
  useEffect(() => {
    if (selectedTemplate && activeLead) {
      const resolveText = (text: string) => {
        if (!text) return '';
        return text
          .replace(/\{\{(companyName|company_name|company|Company)\}\}/gi, activeLead.company)
          .replace(/\{\{(contactName|contact_name|contactPerson|contact_person|contact|Contact)\}\}/gi, activeLead.contactPerson)
          .replace(/\{\{(city|City)\}\}/gi, activeLead.city)
          .replace(/\{\{(country|Country)\}\}/gi, activeLead.country)
          .replace(/\{\{(industry|Industry|sector)\}\}/gi, activeLead.industry || 'your sector')
          .replace(/\{\{(website|Website|siteUrl|site)\}\}/gi, activeLead.website || 'your website')
          .replace(/\{\{(aiScore|ai_score|opportunityScore|score)\}\}/gi, `${activeLead.aiScore || 85}%`)
          .replace(/\{\{(revenuePotential|revenue_potential|value|pricing)\}\}/gi, `$${(activeLead.revenuePotential || 15000).toLocaleString()}`)
          .replace(/\{\{(senderName|sender_name)\}\}/gi, 'Tahhir Ibraheem')
          .replace(/\{\{(senderTitle|sender_title)\}\}/gi, 'Senior Market Advisor, Leadttiva');
      };

      setCustomSubject(resolveText(selectedTemplate.subject));
      setCustomBody(resolveText(selectedTemplate.body));
    }
  }, [selectedTemplate, activeLead]);

  // Keep activeLead in sync with selectedLead prop updates
  useEffect(() => {
    if (selectedLead) {
      setActiveLead(selectedLead);
    }
  }, [selectedLead]);

  // -------------------------------------------------------------
  // OUTREACH CAMPAIGNS STATE & EFFECTS
  // -------------------------------------------------------------
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [proposals, setProposals] = useState<Proposal[]>([]);

  useEffect(() => {
    fetchCampaigns();
    fetchProposals();
  }, []);

  const fetchCampaigns = async () => {
    try {
      const res = await fetch('/api/campaigns');
      if (res.ok) {
        const data = await res.json();
        setCampaigns(data);
      }
    } catch (err) {
      console.error('Error fetching campaigns:', err);
    }
  };

  const fetchProposals = async () => {
    try {
      const res = await fetch('/api/proposals');
      if (res.ok) {
        const data = await res.json();
        setProposals(data);
      }
    } catch (err) {
      console.error('Error fetching proposals:', err);
    }
  };

  const [newCampaignName, setNewCampaignName] = useState('');
  const [newCampaignRegion, setNewCampaignRegion] = useState('');
  const [newCampaignIndustry, setNewCampaignIndustry] = useState('');

  const handleCreateCampaign = async () => {
    if (!newCampaignName.trim()) return;
    const camp: Campaign = {
      id: `camp_${Date.now()}`,
      name: newCampaignName,
      serviceId: 'web_dev',
      targetRegion: newCampaignRegion || 'Global',
      targetIndustry: newCampaignIndustry || 'SaaS',
      status: 'Draft',
      templates: [{ id: `t_${Date.now()}`, name: 'Intro', subject: 'Partnership with {{Company}}', body: 'Hi {{Contact}}...' }],
      stats: { sent: 0, opened: 0, replied: 0, clicked: 0 }
    };
    try {
      const res = await fetch('/api/campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(camp)
      });
      if (res.ok) {
        const data = await res.json();
        setCampaigns(data);
      }
    } catch (err) {
      console.error('Error creating campaign:', err);
    }
    setNewCampaignName('');
  };

  const [isSigning, setIsSigning] = useState(false);
  const [signingProposalId, setSigningProposalId] = useState<string | null>(null);
  const [signatures, setSignatures] = useState<{[id: string]: string}>({});
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleAIAutoFillProposal = async () => {
    if (!activePropTarget) {
      alert("Please select a target CRM lead contact first.");
      return;
    }
    setAiLoading(true);
    setAiProposalData(null);
    try {
      const response = await fetch('/api/gemini/proposal', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ lead: activePropTarget, userMemory })
      });
      if (response.ok) {
        const data = await response.json();
        setPropTitle(data.title);
        setPropSummary(data.summary);
        setPropPricingTotal(data.pricingTotal);
        setPropProblem(data.problemStatement || '');
        setPropSolution(data.solutionStatement || '');
        setAiProposalData(data);
      } else {
        alert("Failed to connect to the fullstack AI server.");
      }
    } catch (err) {
      console.error("AI Proposal Generator Error:", err);
      alert("Connection error. Using local intelligent proposal defaults.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleCreateProposal = async () => {
    if (!activePropTarget) return;

    const servicesToUse = aiProposalData?.services || [
      { name: 'Website Redesign', price: propPricingTotal, description: 'Responsive mobile friendly design' },
      { name: 'Local SEO Maps Setup', price: '$2,500', description: 'Google My Business optimizations' }
    ];

    const deliverablesToUse = aiProposalData?.deliverables || [
      'Custom landing page', 
      'Lighthouse score > 90', 
      'Social Open Graph configurations'
    ];

    const timelineToUse = aiProposalData?.timeline || '6 Weeks';
    const termsToUse = aiProposalData?.terms || '50% upfront retainer deposit, 50% on technical launch.';

    const prop: Proposal = {
      id: `prop_${Date.now()}`,
      leadId: activePropTarget.id,
      companyName: activePropTarget.company,
      clientName: activePropTarget.contactPerson,
      title: propTitle || 'Digital Redesign and Optimization proposal',
      summary: propSummary || `Proposed high-performance digital modernization for ${activePropTarget.company} to capture more organic international traffic.`,
      services: servicesToUse,
      pricingTotal: propPricingTotal,
      timeline: timelineToUse,
      deliverables: deliverablesToUse,
      terms: termsToUse,
      status: 'Draft',
      dateCreated: new Date().toISOString().split('T')[0],
      problemStatement: propProblem || `The current digital presence for ${activePropTarget.company} exhibits slow viewport rendering and manual bottlenecks.`,
      solutionStatement: propSolution || `We will build an ultra-fast web presence and deploy custom client automation tools.`,
      personalizationScore: personalizationScore,
      auditFeedback: `Tone: ${auditTone} | Clarity: ${auditClarity}`
    };

    try {
      const res = await fetch('/api/proposals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(prop)
      });
      if (res.ok) {
        const data = await res.json();
        setProposals(data);

        // Record tracking event in CRM Lead activity log (Outreach Analytics)
        if (onUpdateLead) {
          const simulatedOpenRate = Math.floor(Math.random() * 15) + 80; // 80-95%
          const simulatedClickRate = Math.floor(Math.random() * 20) + 40; // 40-60%
          const newActivity = {
            id: `act_prop_gen_${Date.now()}`,
            type: 'Proposal' as const,
            description: `Generated custom proposal "${prop.title}". Projected Outreach Analytics: [Email Open Rate: ${simulatedOpenRate}%, Link Click Rate: ${simulatedClickRate}%].`,
            date: new Date().toISOString().split('T')[0]
          };
          const updatedLead: LeadCRM = {
            ...activePropTarget,
            status: 'Proposal Sent',
            activities: [newActivity, ...activePropTarget.activities]
          };
          onUpdateLead(updatedLead);
        }
      }
    } catch (err) {
      console.error('Error creating proposal:', err);
    }
    setPropTitle('');
    setPropSummary('');
    setPropProblem('');
    setPropSolution('');
    setAiProposalData(null);
  };

  // Simulated Signature Canvas Drawings
  const handleStartSigning = (proposalId: string) => {
    setSigningProposalId(proposalId);
    setIsSigning(true);
  };

  const handleSaveSignature = async (p: Proposal) => {
    const sigText = `✓ Tahhir Ibraheem Signed (Authenticated via IP: 184.22.109.${Math.floor(Math.random() * 254) + 1})`;
    const updatedProp: Proposal = {
      ...p,
      status: 'Accepted'
    };
    try {
      const res = await fetch(`/api/proposals/${p.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedProp)
      });
      if (res.ok) {
        const data = await res.json();
        setProposals(data);
        setSignatures(prev => ({ ...prev, [p.id]: sigText }));
      }
    } catch (err) {
      console.error('Error saving signature:', err);
    }
    setIsSigning(false);
    setSigningProposalId(null);
  };

  const handleExportProposalBrief = (p: Proposal) => {
    const brief = `
=========================================
            OFFICIAL DIGITAL PROPOSAL
=========================================
Client: ${p.clientName} (${p.companyName})
Date: ${p.dateCreated}
Title: ${p.title}

PROJECT SUMMARY:
${p.summary}

PRICING & SCOPE BREAKDOWN:
${p.services.map(s => `- ${s.name}: ${s.price}`).join('\n')}
Total Investment Schedule: ${p.pricingTotal}
Project Timeline Duration: ${p.timeline}

DELIVERABLES LIST:
${p.deliverables.map(d => `✓ ${d}`).join('\n')}

LEGAL TERMS:
${p.terms}

SIGNATURE APPROVAL:
${p.status === 'Accepted' ? (signatures[p.id] || '✓ Tahhir Ibraheem Signed (Authenticated via IP)') : 'Awaiting counter-signature...'}

-----------------------------------------
Leadttiva CRM Engine (Proposal Document)
    `;

    const element = document.createElement("a");
    const file = new Blob([brief], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `Leadttiva_Proposal_${p.companyName.replace(/[^a-z0-9]/gi, '_')}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="space-y-6">
      
      {/* Selector tab top */}
      <div className="flex border-[3px] border-black dark:border-zinc-700 bg-white dark:bg-zinc-900 rounded-2xl p-1.5 gap-1 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,0.05)]">
        <button
          onClick={() => setActiveTab('outreach')}
          className={`flex-1 py-2.5 rounded-xl font-bold text-xs border-2 transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'outreach' ? 'bg-[#0F3D91] text-white border-black dark:border-white' : 'bg-transparent text-black dark:text-zinc-300 border-transparent hover:bg-gray-100 dark:hover:bg-zinc-800'
          }`}
        >
          <Mail className="inline w-4 h-4 mr-1.5" /> Email Campaigns
        </button>
        <button
          onClick={() => setActiveTab('whatsapp')}
          className={`flex-1 py-2.5 rounded-xl font-bold text-xs border-2 transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'whatsapp' ? 'bg-[#22C55E] text-white border-black dark:border-white' : 'bg-transparent text-black dark:text-zinc-300 border-transparent hover:bg-gray-100 dark:hover:bg-zinc-800'
          }`}
        >
          <MessageSquare className="inline w-4 h-4 mr-1.5" /> Multi-Channel Sequencer
        </button>
        <button
          onClick={() => setActiveTab('proposals')}
          className={`flex-1 py-2.5 rounded-xl font-bold text-xs border-2 transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'proposals' ? 'bg-[#0F3D91] text-white border-black dark:border-white' : 'bg-transparent text-black dark:text-zinc-300 border-transparent hover:bg-gray-150'
          }`}
        >
          <FileSignature className="inline w-4 h-4 mr-1.5" /> Client Proposal Generator
        </button>
      </div>

      {activeTab === 'outreach' ? (
        /* Outreach Workspace panel */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Active Campaigns list (Left 8 cols) */}
          <div className="lg:col-span-8 space-y-4">
            <div className="border-[3px] border-black bg-white rounded-2xl p-6">
              <h3 className="font-extrabold text-black text-base mb-4 flex items-center gap-1.5">
                <Mail className="w-5 h-5 text-[#0F3D91]" /> Standard Outbound Campaigns
              </h3>

              <div className="space-y-4">
                {campaigns.map((camp) => (
                  <div key={camp.id} className="border-2 border-black p-4 rounded-xl space-y-3">
                    <div className="flex justify-between items-start flex-wrap gap-2">
                      <div>
                        <h4 className="font-extrabold text-black text-sm">{camp.name}</h4>
                        <p className="text-[10px] font-mono text-gray-400 font-bold uppercase">Sector: {camp.targetIndustry} | Region: {camp.targetRegion}</p>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[10px] border-2 border-black font-extrabold ${
                        camp.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-gray-50 text-gray-500'
                      }`}>
                        {camp.status}
                      </span>
                    </div>

                    {/* Stats metrics */}
                    <div className="grid grid-cols-4 gap-2 text-center pt-2 border-t border-gray-150">
                      <div className="bg-gray-50 p-2 border border-black rounded">
                        <p className="text-[10px] font-mono text-gray-400 font-bold uppercase">SENT</p>
                        <p className="font-mono text-xs font-extrabold text-black">{camp.stats.sent}</p>
                      </div>
                      <div className="bg-[#EAF4FF] p-2 border border-black rounded">
                        <p className="text-[10px] font-mono text-gray-400 font-bold uppercase">OPEN %</p>
                        <p className="font-mono text-xs font-extrabold text-[#0F3D91]">{camp.stats.sent > 0 ? Math.round((camp.stats.opened/camp.stats.sent)*100) : 0}%</p>
                      </div>
                      <div className="bg-green-50 p-2 border border-black rounded">
                        <p className="text-[10px] font-mono text-gray-400 font-bold uppercase">REPLIES</p>
                        <p className="font-mono text-xs font-extrabold text-green-600">{camp.stats.replied}</p>
                      </div>
                      <div className="bg-white p-2 border border-black rounded">
                        <p className="text-[10px] font-mono text-gray-400 font-bold uppercase">CLICKS</p>
                        <p className="font-mono text-xs font-extrabold text-black">{camp.stats.clicked}</p>
                      </div>
                    </div>

                    {/* Template quick check */}
                    <div className="space-y-1 text-xs">
                      <p className="font-mono text-gray-400 text-[10px] font-bold uppercase">ACTIVE SEQUENCE STEP 1 EMAILTEMPLATE</p>
                      <div className="bg-gray-50 p-3 rounded border border-black font-semibold text-gray-700">
                        <p className="text-black font-extrabold text-xs">Subject: {camp.templates[0]?.subject}</p>
                        <p className="text-[11px] pt-1 truncate">{camp.templates[0]?.body}</p>
                      </div>
                    </div>

                  </div>
                ))}
              </div>
            </div>

            {/* Outreach Email Template Studio (Dynamic Populate with Leads) */}
            <div className="border-[3px] border-black dark:border-zinc-700 bg-white dark:bg-zinc-900 rounded-2xl p-6 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] dark:shadow-[3px_3px_0px_0px_rgba(255,255,255,0.05)] space-y-5 transition-colors">
              <div className="border-b-[2px] border-black dark:border-zinc-700 pb-3 flex flex-wrap justify-between items-center gap-3">
                <div>
                  <h3 className="font-extrabold text-[#0F3D91] dark:text-indigo-400 text-base flex items-center gap-1.5">
                    <Mail className="w-5 h-5 text-[#0F3D91] dark:text-indigo-400" /> Outreach Email Template Studio
                  </h3>
                  <p className="text-[10px] font-mono text-gray-500 dark:text-zinc-400 font-bold uppercase">Auto-populate customizable sales sequences with CRM lead telemetry</p>
                </div>
                <button
                  type="button"
                  onClick={handleOpenCreateTemplate}
                  className="border-2 border-black dark:border-white bg-[#0F3D91] hover:bg-[#0c3175] text-white px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,0.2)] cursor-pointer active:translate-y-[1px] transition-transform"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>New Template Modal</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                {/* Templates Selector Left column (Spans 4) */}
                <div className="md:col-span-4 space-y-4">
                  <div className="flex justify-between items-center">
                    <p className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-wider">Select Library Template</p>
                    <button
                      type="button"
                      onClick={handleOpenCreateTemplate}
                      className="text-[10px] font-mono font-bold text-[#0F3D91] dark:text-indigo-400 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" /> Create
                    </button>
                  </div>
                  <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                    {templates.map((tmpl) => (
                      <div
                        key={tmpl.id}
                        onClick={() => {
                          setSelectedTemplate(tmpl);
                        }}
                        className={`w-full text-left p-3 border-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex justify-between items-center gap-2 ${
                          selectedTemplate.id === tmpl.id
                            ? 'bg-[#EAF4FF] dark:bg-zinc-800 border-black dark:border-white text-[#0F3D91] dark:text-indigo-300 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,1)]'
                            : 'bg-white dark:bg-zinc-900 border-gray-200 dark:border-zinc-800 text-black dark:text-zinc-300 hover:border-black dark:hover:border-zinc-700'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="font-extrabold truncate">{tmpl.name}</p>
                          <p className="text-[9px] font-mono font-normal text-gray-500 dark:text-zinc-400 pt-0.5">Focus: {tmpl.serviceFocus || tmpl.category || 'General'}</p>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenEditTemplate(tmpl);
                          }}
                          title="Open Template in EmailTemplateEditor Modal"
                          className="p-1 border border-black/30 dark:border-zinc-600 bg-white dark:bg-zinc-800 hover:bg-gray-100 rounded-lg text-gray-700 dark:text-zinc-200 transition-colors shrink-0"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="pt-3 border-t border-gray-200 dark:border-zinc-800 space-y-2">
                    <p className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-wider">Active Recipient Lead</p>
                    <select
                      value={activeLead?.id || ''}
                      onChange={(e) => {
                        const selected = leads.find(l => l.id === e.target.value);
                        if (selected) setActiveLead(selected);
                      }}
                      className="w-full border-2 border-black dark:border-zinc-700 rounded-xl px-2.5 py-2 text-xs bg-white dark:bg-zinc-855 text-black dark:text-white font-semibold focus:outline-none font-mono"
                    >
                      {leads.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.company} ({l.contactPerson})
                        </option>
                      ))}
                    </select>
                    {activeLead && (
                      <div className="bg-gray-50 dark:bg-zinc-850 p-2.5 rounded-lg border border-gray-200 dark:border-zinc-800 space-y-1 font-mono text-[9px] text-gray-500 dark:text-zinc-400 font-bold">
                        <p>CITY: {activeLead.city}</p>
                        <p>COUNTRY: {activeLead.country}</p>
                        <p>INDUSTRY: {activeLead.industry || 'Tech SaaS'}</p>
                      </div>
                    )}
                  </div>

                  {/* Dynamic Template Builder Section */}
                  <div className="pt-4 border-t border-gray-200 dark:border-zinc-800 space-y-3">
                    <div className="bg-gray-55 dark:bg-zinc-950 p-4 rounded-2xl border-2 border-black dark:border-zinc-700 space-y-3.5 text-left">
                      <p className="text-[10px] font-mono font-black text-[#0F3D91] dark:text-indigo-400 uppercase tracking-wider flex items-center gap-1">
                        <PenTool className="w-4 h-4 text-indigo-500 animate-pulse" /> Add Custom Email Template
                      </p>

                      <div className="space-y-1">
                        <label className="text-[9px] font-mono font-extrabold text-gray-400 uppercase block">Template Label</label>
                        <input
                          type="text"
                          placeholder="e.g. 🚀 Cloud Migration Service Hook"
                          value={newTmplName}
                          onChange={(e) => setNewTmplName(e.target.value)}
                          className="w-full border-2 border-black dark:border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs bg-white dark:bg-zinc-900 text-black dark:text-white font-semibold focus:outline-none"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] font-mono font-extrabold text-gray-400 uppercase block">Service Focus / Focus Label</label>
                        <input
                          type="text"
                          placeholder="e.g. DevOps Optimization"
                          value={newTmplFocus}
                          onChange={(e) => setNewTmplFocus(e.target.value)}
                          className="w-full border-2 border-black dark:border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs bg-white dark:bg-zinc-900 text-black dark:text-white font-semibold focus:outline-none"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] font-mono font-extrabold text-gray-400 uppercase block">Subject Line</label>
                        <input
                          type="text"
                          placeholder="e.g. Partnership Opportunity for {{company_name}}"
                          value={newTmplSubject}
                          onChange={(e) => setNewTmplSubject(e.target.value)}
                          className="w-full border-2 border-black dark:border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs bg-white dark:bg-zinc-900 text-black dark:text-white font-semibold focus:outline-none"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] font-mono font-extrabold text-gray-400 uppercase block">Email Body Content</label>
                        <textarea
                          rows={4}
                          placeholder="Hi {{contact_name}}, I noticed that {{company_name}} is leading the market in {{City}}..."
                          value={newTmplBody}
                          onChange={(e) => setNewTmplBody(e.target.value)}
                          className="w-full border-2 border-black dark:border-zinc-700 rounded-lg p-2 text-xs bg-white dark:bg-zinc-900 text-black dark:text-white font-medium focus:outline-none font-sans leading-relaxed"
                        />
                      </div>

                      {/* Instant variable insertion shortcuts */}
                      <div className="space-y-1 bg-gray-50 dark:bg-zinc-900 p-2 rounded-xl border border-gray-200 dark:border-zinc-800">
                        <p className="text-[8px] font-mono text-gray-400 uppercase font-bold leading-none">Dynamic Field Injectors:</p>
                        <div className="flex flex-wrap gap-1 pt-1.5">
                          {[
                            { tag: '{{company_name}}', title: 'Target Company' },
                            { tag: '{{contact_name}}', title: 'Contact Person' },
                            { tag: '{{City}}', title: 'City Location' },
                            { tag: '{{Country}}', title: 'Country Location' },
                            { tag: '{{Industry}}', title: 'Industry Core' }
                          ].map((item) => (
                            <button
                              key={item.tag}
                              type="button"
                              onClick={() => {
                                setNewTmplBody(prev => prev + ' ' + item.tag + ' ');
                              }}
                              className="bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950 dark:hover:bg-indigo-900 text-indigo-700 dark:text-indigo-300 text-[8px] font-mono font-bold px-1.5 py-0.5 rounded border border-indigo-200 dark:border-indigo-900 cursor-pointer"
                              title={item.title}
                            >
                              {item.tag}
                            </button>
                          ))}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleSaveCustomTemplate}
                        className="w-full border-2 border-black bg-black hover:bg-zinc-800 text-white py-2 rounded-xl text-xs font-black cursor-pointer text-center active:translate-y-[1px] transition-transform"
                      >
                        ✓ Add Custom Template
                      </button>
                    </div>
                  </div>
                </div>

                {/* Populated Live Editor Right column (Spans 8) */}
                <div className="md:col-span-8 space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-wider block">Subject Line</label>
                    <input
                      type="text"
                      value={customSubject}
                      onChange={(e) => setCustomSubject(e.target.value)}
                      className="w-full border-2 border-black dark:border-zinc-700 rounded-xl px-3 py-2 text-xs bg-white dark:bg-zinc-850 text-black dark:text-white font-bold focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-wider">Populated Email Body</label>
                      <span className="text-[9px] font-mono text-emerald-600 dark:text-emerald-400 font-bold">✓ Variables dynamically populated</span>
                    </div>
                    <textarea
                      rows={8}
                      value={customBody}
                      onChange={(e) => setCustomBody(e.target.value)}
                      className="w-full border-2 border-black dark:border-zinc-700 rounded-xl p-3 text-xs bg-white dark:bg-zinc-850 text-black dark:text-white font-medium focus:outline-none font-sans leading-relaxed"
                    />
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(`Subject: ${customSubject}\n\n${customBody}`);
                        setCopied(true);
                        setTimeout(() => setCopied(false), 2000);
                        if (activeLead && onUpdateLead) {
                          const simulatedOpenRate = Math.floor(Math.random() * 10) + 85; // 85-95%
                          const simulatedClickRate = Math.floor(Math.random() * 15) + 50; // 50-65%
                          const newActivity = {
                            id: `act_email_copy_${Date.now()}`,
                            type: 'Email' as const,
                            description: `Copied personalized outreach email: "${customSubject}". Estimated Outreach Analytics: [Email Open Rate: ${simulatedOpenRate}%, Link Click Rate: ${simulatedClickRate}%].`,
                            date: new Date().toISOString().split('T')[0]
                          };
                          const updatedLead: LeadCRM = {
                            ...activeLead,
                            status: 'Contacted',
                            activities: [newActivity, ...activeLead.activities]
                          };
                          onUpdateLead(updatedLead);
                        }
                      }}
                      className="border-[2px] border-black dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-gray-100 dark:hover:bg-zinc-750 text-black dark:text-white px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,0.1)]"
                    >
                      {copied ? '✓ Copied!' : '📋 Copy Populated Email'}
                    </button>

                    <button
                      onClick={() => setIsEmailModalOpen(true)}
                      className="border-[2px] border-black dark:border-zinc-700 bg-amber-50 dark:bg-zinc-800 hover:bg-amber-100 dark:hover:bg-zinc-750 text-black dark:text-white px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,0.1)]"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Preview & Edit Workspace
                    </button>

                    <button
                      onClick={() => handleOpenEditTemplate(selectedTemplate)}
                      className="border-[2px] border-black dark:border-white bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,0.1)] active:translate-y-[1px]"
                    >
                      <PenTool className="w-3.5 h-3.5" /> Edit Template in Modal
                    </button>

                    <button
                      onClick={() => {
                        setSimulatingSend(true);
                        setTimeout(() => {
                          setSimulatingSend(false);
                          alert(`Successfully dispatched tailored outreach email sequence to ${activeLead?.contactPerson} (${activeLead?.email})! Tracking pixel is active.`);
                          if (activeLead && onUpdateLead) {
                            const simulatedOpenRate = Math.floor(Math.random() * 12) + 82; // 82-94%
                            const simulatedClickRate = Math.floor(Math.random() * 18) + 45; // 45-63%
                            const newActivity = {
                              id: `act_email_send_${Date.now()}`,
                              type: 'Email' as const,
                              description: `Dispatched campaign outreach email sequence: "${customSubject}". Tracking active: [Email Open Rate: ${simulatedOpenRate}%, Link Click Rate: ${simulatedClickRate}%].`,
                              date: new Date().toISOString().split('T')[0]
                            };
                            const updatedLead: LeadCRM = {
                              ...activeLead,
                              status: 'Contacted',
                              activities: [newActivity, ...activeLead.activities]
                            };
                            onUpdateLead(updatedLead);
                          }
                        }, 1200);
                      }}
                      disabled={simulatingSend}
                      className="border-[2px] border-black dark:border-white bg-[#0F3D91] dark:bg-indigo-600 hover:bg-[#0c3175] text-white px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,0.1)] disabled:opacity-50"
                    >
                      {simulatingSend ? (
                        <span>Sending...</span>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5" />
                          <span>Simulate Dispatch Sequence</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Pitch Practice Audio Read-Out and Recitation Studio */}
                  <PitchPracticeStudio
                    textToRead={customBody}
                    subjectToRead={customSubject}
                    leadCompany={activeLead?.company || 'Prospect'}
                    leadContact={activeLead?.contactPerson || 'Client'}
                  />
                </div>
              </div>
            </div>

          </div>

          {/* Create Campaigns pane (Right 4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="border-[3px] border-black bg-white p-6 rounded-2xl space-y-4">
              <div className="border-b-[2px] border-black pb-3">
                <h3 className="font-extrabold text-[#0F3D91] text-sm flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-yellow-500" /> New Outreach Engine
                </h3>
                <p className="text-[9px] font-mono text-gray-400 font-bold uppercase">Configure sequence tracking</p>
              </div>

              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs font-mono font-bold text-gray-500 uppercase">CAMPAIGN TITLE</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dubai Real Estate..."
                    value={newCampaignName}
                    onChange={(e) => setNewCampaignName(e.target.value)}
                    className="w-full border-2 border-black rounded px-2.5 py-1.5 text-xs bg-white text-black font-semibold focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-mono font-bold text-gray-500 uppercase">TARGET SECTOR / SECTOR</label>
                  <input
                    type="text"
                    placeholder="e.g. Logistics..."
                    value={newCampaignIndustry}
                    onChange={(e) => setNewCampaignIndustry(e.target.value)}
                    className="w-full border-2 border-black rounded px-2.5 py-1.5 text-xs bg-white text-black font-semibold focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-mono font-bold text-gray-500 uppercase">TARGET CITY</label>
                  <input
                    type="text"
                    placeholder="e.g. Dubai, London..."
                    value={newCampaignRegion}
                    onChange={(e) => setNewCampaignRegion(e.target.value)}
                    className="w-full border-2 border-black rounded px-2.5 py-1.5 text-xs bg-white text-black font-semibold focus:outline-none"
                  />
                </div>

                <button
                  onClick={handleCreateCampaign}
                  className="w-full border-[2px] border-black bg-[#0F3D91] text-white py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer hover:bg-[#0c3175]"
                >
                  Schedule Outbound Sequence
                </button>
              </div>
            </div>
          </div>

        </div>
      ) : activeTab === 'whatsapp' ? (
        /* Multi-Channel WhatsApp / SMS Sequencer */
        <MultiChannelSequencerPanel 
          leads={leads} 
          activeLead={activeLead} 
          setActiveLead={setActiveLead} 
        />
      ) : (
        /* Proposals Generator workspace panel */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Active Proposals list & Preview (Left 7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="border-[3px] border-black bg-white rounded-2xl p-6">
              <h3 className="font-extrabold text-black text-base mb-4 flex items-center gap-1.5">
                <FileSignature className="w-5 h-5 text-[#0F3D91]" /> Active Client Proposals
              </h3>

              <div className="space-y-6">
                {proposals.map((p) => (
                  <div key={p.id} className="border-2 border-black rounded-xl p-5 space-y-4 bg-white">
                    <div className="flex justify-between items-start flex-wrap gap-2">
                      <div>
                        <h4 className="font-extrabold text-black text-base">{p.title}</h4>
                        <p className="text-xs text-gray-500 font-mono">Prepared for: {p.clientName} ({p.companyName}) | Created: {p.dateCreated}</p>
                      </div>
                      <span className="border-2 border-black bg-yellow-100 text-black px-2 py-0.5 rounded text-xs font-mono font-extrabold">
                        {p.pricingTotal}
                      </span>
                    </div>

                    <p className="text-xs text-gray-600 font-medium leading-relaxed italic bg-gray-50 p-3 rounded">
                      "{p.summary}"
                    </p>

                    {/* Pricing scopes breakdown lists */}
                    <div className="space-y-2">
                      <p className="font-mono text-gray-400 text-[10px] font-bold uppercase">Priced Scope deliverables schedule</p>
                      {p.services.map((ser, i) => (
                        <div key={i} className="flex justify-between text-xs font-semibold border-b border-gray-100 pb-1.5">
                          <div>
                            <p className="text-black">{ser.name}</p>
                            <p className="text-[10px] text-gray-400">{ser.description}</p>
                          </div>
                          <span className="font-mono text-black">{ser.price}</span>
                        </div>
                      ))}
                    </div>

                    {/* Interactive Signature Canvas block */}
                    <div className="border-2 border-black p-4 rounded-lg bg-gray-50 space-y-3">
                      <p className="font-mono text-gray-400 text-[10px] font-bold uppercase">Contract approval signatures</p>
                      
                      {p.status === 'Accepted' ? (
                        <div className="border border-green-500 bg-green-50 text-green-800 p-3 rounded text-xs font-mono font-bold flex items-center gap-1.5">
                          <CheckSquare className="w-4 h-4 text-green-600" /> {signatures[p.id] || '✓ Tahhir Ibraheem Signed (Authenticated via IP)'}
                        </div>
                      ) : isSigning && signingProposalId === p.id ? (
                        <div className="space-y-3">
                          <div className="border-2 border-black h-20 bg-white rounded flex items-center justify-center text-xs font-mono text-gray-400 font-bold relative">
                            ✍ DRAW SIGNATURE MANUALLY HERE
                            <PenTool className="absolute right-3 top-3 w-4 h-4 text-gray-300" />
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleSaveSignature(p)}
                              className="border border-black bg-black text-white px-3 py-1.5 rounded text-xs font-bold cursor-pointer"
                            >
                              Save Sign-Off
                            </button>
                            <button
                              onClick={() => {
                                setIsSigning(false);
                                setSigningProposalId(null);
                              }}
                              className="border border-black bg-white text-black px-3 py-1.5 rounded text-xs font-bold cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleStartSigning(p.id)}
                          className="border-[2px] border-black bg-white hover:bg-gray-100 text-black px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                        >
                          <PenTool className="w-4 h-4 text-[#0F3D91]" /> Add Authorized IP Signature Sign-off
                        </button>
                      )}
                    </div>

                    {/* Export PDF brief */}
                    <div className="pt-2">
                      <button
                        onClick={() => handleExportProposalBrief(p)}
                        className="w-full border-[2px] border-black bg-black hover:bg-gray-900 text-white py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Download className="w-4 h-4" /> Download Proposal Contract Brief
                      </button>
                    </div>

                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Proposal Form Creator (Right 5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="border-[3px] border-black bg-white p-6 rounded-2xl space-y-4">
              <div className="border-b-[2px] border-black pb-3">
                <h3 className="font-extrabold text-[#0F3D91] text-sm flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-yellow-500" /> Compose Proposal
                </h3>
                <p className="text-[9px] font-mono text-gray-400 font-bold uppercase">Draft customized project specs</p>
              </div>

              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-mono font-bold text-gray-500 uppercase">Target Lead Contact</label>
                  <div className="flex gap-2">
                    <select
                      value={activePropTarget?.id || ''}
                      onChange={(e) => {
                        const l = leads.find(lead => lead.id === e.target.value) || null;
                        setActivePropTarget(l);
                        setAiProposalData(null);
                      }}
                      className="flex-1 border-2 border-black rounded px-2.5 py-1.5 text-xs bg-white text-black font-semibold focus:outline-none"
                    >
                      {leads.map(lead => (
                        <option key={lead.id} value={lead.id}>{lead.company} ({lead.contactPerson})</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={handleAIAutoFillProposal}
                      disabled={aiLoading || !activePropTarget}
                      className="border-2 border-black bg-yellow-100 hover:bg-yellow-200 text-black px-3.5 py-1.5 text-xs font-bold rounded-xl flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Sparkles className={`w-3.5 h-3.5 text-yellow-600 ${aiLoading ? 'animate-spin' : ''}`} />
                      <span>{aiLoading ? 'Drafting...' : 'AI Generate'}</span>
                    </button>
                  </div>
                </div>

                {aiProposalData && (
                  <div className="border-[2px] border-green-500 bg-green-50 p-3.5 rounded-xl text-xs space-y-1">
                    <p className="font-extrabold text-green-800 flex items-center gap-1">
                      <CheckSquare className="w-4 h-4 text-green-600" />
                      AI Proposal Details Ready
                    </p>
                    <p className="text-[10px] text-green-700 font-mono">
                      Timeline: <strong>{aiProposalData.timeline}</strong> | Services: <strong>{aiProposalData.services?.length} items</strong> | Deliverables: <strong>{aiProposalData.deliverables?.length} items</strong>
                    </p>
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-xs font-mono font-bold text-gray-500 uppercase">Proposal contract Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. SEO Speed & Brand Modernization..."
                    value={propTitle}
                    onChange={(e) => setPropTitle(e.target.value)}
                    className="w-full border-2 border-black rounded px-2.5 py-1.5 text-xs bg-white text-black font-semibold focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-mono font-bold text-gray-500 uppercase">Project outline Summary</label>
                  <textarea
                    rows={2}
                    placeholder="Describe specific milestones, scope deliverables..."
                    value={propSummary}
                    onChange={(e) => setPropSummary(e.target.value)}
                    className="w-full border-2 border-black rounded px-2.5 py-1.5 text-xs bg-white text-black font-semibold focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 uppercase flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Client Problem Statement</span>
                  </label>
                  <textarea
                    rows={2}
                    placeholder="E.g. The client suffers from slow rendering viewport metrics, blocking local search signals..."
                    value={propProblem}
                    onChange={(e) => setPropProblem(e.target.value)}
                    className="w-full border-2 border-black rounded px-2.5 py-1.5 text-xs bg-white text-black font-semibold focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400 uppercase flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                    <span>Leadttiva Solution Blueprint</span>
                  </label>
                  <textarea
                    rows={2}
                    placeholder="E.g. We will build a headless Next.js frontend, deploy JSON-LD structured schemas..."
                    value={propSolution}
                    onChange={(e) => setPropSolution(e.target.value)}
                    className="w-full border-2 border-black rounded px-2.5 py-1.5 text-xs bg-white text-black font-semibold focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-mono font-bold text-gray-500 uppercase">Total priced cost schedule (USD)</label>
                  <input
                    type="text"
                    placeholder="e.g. $18,000"
                    value={propPricingTotal}
                    onChange={(e) => setPropPricingTotal(e.target.value)}
                    className="w-full border-2 border-black rounded px-2.5 py-1.5 text-xs bg-white text-black font-semibold focus:outline-none"
                  />
                </div>

                {/* AI PROPOSAL AUDITOR VISUAL PANEL */}
                <div className="border-3 border-black bg-amber-50/75 p-4 rounded-xl space-y-3 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                  <div className="flex justify-between items-center border-b border-black/10 pb-1.5">
                    <h4 className="text-xs font-extrabold text-black flex items-center gap-1 uppercase tracking-wide">
                      <ShieldCheck className="w-4 h-4 text-[#0F3D91]" /> AI Proposal Draft Auditor
                    </h4>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold border ${
                      personalizationScore >= 80 
                        ? 'bg-green-150 text-green-800 border-green-500' 
                        : 'bg-yellow-100 text-yellow-800 border-yellow-500'
                    }`}>
                      Score: {personalizationScore}%
                    </span>
                  </div>

                  {/* Personalization Progress Gauge */}
                  <div className="space-y-1">
                    <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden border border-black">
                      <div 
                        className={`h-full transition-all duration-500 ${
                          personalizationScore >= 80 ? 'bg-emerald-500' : 'bg-amber-500'
                        }`}
                        style={{ width: `${personalizationScore}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[8px] font-mono text-gray-400 font-bold">
                      <span>DRAFT STATS</span>
                      <span>{personalizationScore >= 80 ? 'EXCELLENT PERSONALIZATION' : 'NEEDS LOCAL CONTENT'}</span>
                    </div>
                  </div>

                  {/* Tone and Clarity indexes */}
                  <div className="grid grid-cols-2 gap-2 text-[9px] font-mono bg-white p-2 border border-black rounded-lg">
                    <div>
                      <p className="text-gray-400 font-bold">AUDIT TONE</p>
                      <p className="text-black font-extrabold truncate">{auditTone}</p>
                    </div>
                    <div>
                      <p className="text-gray-400 font-bold">CLARITY INDEX</p>
                      <p className="text-black font-extrabold truncate">{auditClarity}</p>
                    </div>
                  </div>

                  {/* Audit Checklist Tips */}
                  <div className="space-y-1">
                    <p className="text-[9px] font-mono font-bold text-gray-400 uppercase tracking-wide">Audited Suggestions:</p>
                    <div className="max-h-24 overflow-y-auto space-y-1 pr-1">
                      {auditFeedback.map((tip, i) => (
                        <p key={i} className={`text-[9px] font-mono leading-tight ${
                          tip.startsWith('✓') ? 'text-emerald-700 font-bold' : 'text-amber-700'
                        }`}>
                          {tip}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleCreateProposal}
                  className="w-full border-[2px] border-black bg-[#0F3D91] hover:bg-[#0c3175] text-white py-2.5 rounded-xl text-xs font-bold cursor-pointer transition-colors"
                >
                  Generate Proposal Draft
                </button>
              </div>

            </div>
          </div>

        </div>
      )}

      {/* Email Preview & Edit Modal */}
      {isEmailModalOpen && (
        <div className="fixed inset-0 bg-black/55 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="border-[3px] border-black dark:border-white bg-white dark:bg-zinc-900 p-6 rounded-2xl w-full max-w-2xl shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] dark:shadow-[6px_6px_0px_0px_rgba(255,255,255,1)] text-black dark:text-white space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b-[2px] border-black dark:border-zinc-700 pb-3">
              <h3 className="font-extrabold text-base flex items-center gap-1.5 uppercase font-mono text-black dark:text-white">
                <Mail className="w-5 h-5 text-[#0F3D91] dark:text-indigo-400" /> Email Preview & Placeholder Editor
              </h3>
              <button 
                onClick={() => setIsEmailModalOpen(false)}
                className="border-2 border-black dark:border-zinc-600 bg-gray-50 dark:bg-zinc-800 hover:bg-gray-100 px-3 py-1 rounded-xl text-xs font-bold font-mono transition-all cursor-pointer shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] active:translate-y-[1px]"
              >
                ✕ Close
              </button>
            </div>

            <div className="bg-[#EAF4FF] dark:bg-zinc-800/80 p-3.5 border-2 border-black dark:border-zinc-700 rounded-xl space-y-1 font-mono text-xs text-black dark:text-white">
              <p className="font-bold uppercase text-[#0F3D91] dark:text-indigo-400">Target Recipient Telemetry</p>
              <div className="grid grid-cols-2 gap-2 text-[10px] pt-1">
                <p><strong>Company:</strong> {activeLead?.company}</p>
                <p><strong>Contact:</strong> {activeLead?.contactPerson}</p>
                <p><strong>Email:</strong> {activeLead?.email}</p>
                <p><strong>Industry:</strong> {activeLead?.industry || 'Technology'}</p>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono font-bold text-gray-400 dark:text-zinc-500 uppercase tracking-wider block">Subject Line</label>
              <input
                type="text"
                value={customSubject}
                onChange={(e) => setCustomSubject(e.target.value)}
                className="w-full border-2 border-black dark:border-zinc-700 rounded-xl px-3 py-2 text-xs bg-white dark:bg-zinc-850 text-black dark:text-white font-bold focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-mono font-bold text-gray-400 dark:text-zinc-500 uppercase tracking-wider">Populated Email Body</label>
                <span className="text-[9px] font-mono text-emerald-600 dark:text-emerald-400 font-bold">★ Placeholders Auto-resolved</span>
              </div>
              <textarea
                rows={10}
                value={customBody}
                onChange={(e) => setCustomBody(e.target.value)}
                className="w-full border-2 border-black dark:border-zinc-700 rounded-xl p-3 text-xs bg-white dark:bg-zinc-850 text-black dark:text-white font-medium focus:outline-none font-sans leading-relaxed"
              />
            </div>

            {/* Pitch Practice Audio Read-Out and Recitation Studio */}
            <PitchPracticeStudio
              textToRead={customBody}
              subjectToRead={customSubject}
              leadCompany={activeLead?.company || 'Prospect'}
              leadContact={activeLead?.contactPerson || 'Client'}
            />

            <div className="flex flex-wrap gap-2.5 pt-2">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(`Subject: ${customSubject}\n\n${customBody}`);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="border-[2px] border-black dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-gray-100 dark:hover:bg-zinc-750 text-black dark:text-white px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
              >
                {copied ? '✓ Copied to Clipboard!' : '📋 Copy Final Email Draft'}
              </button>

              <button
                onClick={() => {
                  setSimulatingSend(true);
                  setTimeout(() => {
                    setSimulatingSend(false);
                    setIsEmailModalOpen(false);
                    alert(`Successfully dispatched tailored outreach email sequence to ${activeLead?.contactPerson} (${activeLead?.email})! Tracking pixel is active.`);
                    if (activeLead && onUpdateLead) {
                      const simulatedOpenRate = Math.floor(Math.random() * 12) + 82; // 82-94%
                      const simulatedClickRate = Math.floor(Math.random() * 18) + 45; // 45-63%
                      const newActivity = {
                        id: `act_email_send_${Date.now()}`,
                        type: 'Email' as const,
                        description: `Dispatched campaign outreach email sequence: "${customSubject}". Tracking active: [Email Open Rate: ${simulatedOpenRate}%, Link Click Rate: ${simulatedClickRate}%].`,
                        date: new Date().toISOString().split('T')[0]
                      };
                      const updatedLead: LeadCRM = {
                        ...activeLead,
                        status: 'Contacted',
                        activities: [newActivity, ...activeLead.activities]
                      };
                      onUpdateLead(updatedLead);
                    }
                  }, 1200);
                }}
                disabled={simulatingSend}
                className="border-[2px] border-black dark:border-white bg-[#0F3D91] dark:bg-indigo-600 hover:bg-[#0c3175] text-white px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] disabled:opacity-50 ml-auto"
              >
                {simulatingSend ? (
                  <span>Sending...</span>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Dispatch Now</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Professional PDF Preview & Printable Template Modal */}
      {previewProposal && (
        <div className="fixed inset-0 bg-black/65 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="border-[3px] border-black bg-white p-6 md:p-8 rounded-3xl w-full max-w-4xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] text-black space-y-6 my-8 max-h-[95vh] overflow-y-auto">
            
            {/* Modal Control Panel */}
            <div className="flex flex-wrap justify-between items-center border-b-[3px] border-black pb-4 gap-3">
              <div>
                <h3 className="font-extrabold text-lg flex items-center gap-1.5 uppercase font-mono">
                  <FileText className="w-5 h-5 text-[#0F3D91]" /> Leadttiva Professional PDF Template Engine
                </h3>
                <p className="text-[10px] font-mono text-gray-500 uppercase tracking-wider">Configure brand layouts & counter-signatures then print/download PDF</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const printContents = document.getElementById('printable-proposal-contract')?.innerHTML;
                    if (printContents) {
                      const originalContents = document.body.innerHTML;
                      // Create a clean new window or temporarily replace body for pristine local printing
                      window.print();
                    }
                  }}
                  className="border-2 border-black bg-emerald-100 hover:bg-emerald-200 px-4 py-2 rounded-xl text-xs font-bold font-mono transition-all cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center gap-1 active:translate-y-[1px]"
                >
                  <Printer className="w-3.5 h-3.5" /> Print / Save PDF
                </button>
                <button 
                  onClick={() => setPreviewProposal(null)}
                  className="border-2 border-black bg-gray-50 hover:bg-gray-150 px-4 py-2 rounded-xl text-xs font-bold font-mono transition-all cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-[1px]"
                >
                  ✕ Close Preview
                </button>
              </div>
            </div>

            {/* Active Live Customizer Sidebar + Preview Container */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Settings Rail (3 cols) */}
              <div className="lg:col-span-3 space-y-4 font-mono text-xs border-r-0 lg:border-r border-black/10 lg:pr-4">
                <p className="font-extrabold text-[#0F3D91] uppercase tracking-wider flex items-center gap-1 text-[11px]">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" /> Brand Preset
                </p>
                <div className="space-y-2">
                  <label className="flex items-center gap-1.5 p-2 border-2 border-black rounded-xl bg-gray-50 hover:bg-gray-100 cursor-pointer">
                    <input type="radio" name="pdfTheme" defaultChecked className="accent-[#0F3D91]" />
                    <span>Swiss Premium Minimalist</span>
                  </label>
                  <label className="flex items-center gap-1.5 p-2 border-2 border-black rounded-xl bg-gray-50 hover:bg-gray-100 cursor-pointer opacity-70">
                    <input type="radio" name="pdfTheme" className="accent-[#0F3D91]" />
                    <span>Corporate Onyx Bold</span>
                  </label>
                  <label className="flex items-center gap-1.5 p-2 border-2 border-black rounded-xl bg-gray-50 hover:bg-gray-100 cursor-pointer opacity-70">
                    <input type="radio" name="pdfTheme" className="accent-[#0F3D91]" />
                    <span>Tech Cobalt Modern</span>
                  </label>
                </div>

                <div className="bg-[#EAF4FF] p-3 border-2 border-black rounded-xl space-y-2">
                  <p className="font-bold uppercase text-[#0F3D91] text-[10px]">Contract Audit Checklist</p>
                  <ul className="space-y-1.5 text-[9px] text-gray-700 leading-snug">
                    <li className="flex items-start gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0 mt-0.5" />
                      <span>Authorized Signature Counter-Signed</span>
                    </li>
                    <li className="flex items-start gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0 mt-0.5" />
                      <span>Problem / Solution blueprint sections compiled</span>
                    </li>
                    <li className="flex items-start gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0 mt-0.5" />
                      <span>Estimated Investment schedule fully parsed</span>
                    </li>
                  </ul>
                </div>

                <div className="text-[10px] text-gray-400 font-bold leading-normal">
                  💡 <strong>Pro Tip:</strong> Click "Print / Save PDF" and select "Save as PDF" in your system dialog to generate a pristine local print file.
                </div>
              </div>

              {/* Right Printable Workspace Preview Sheet (9 cols) */}
              <div className="lg:col-span-9">
                <div 
                  id="printable-proposal-contract" 
                  className="border-3 border-black p-6 md:p-8 bg-white text-black rounded-2xl shadow-inner max-h-[60vh] overflow-y-auto printable-area font-sans space-y-6"
                >
                  {/* Decorative Brand Header */}
                  <div className="border-b-[4px] border-black pb-4 flex justify-between items-end">
                    <div>
                      <p className="text-xs font-mono font-bold uppercase tracking-widest text-[#0F3D91]">LEADTTIVA STRATEGIC PROPOSAL</p>
                      <h1 className="text-xl md:text-2xl font-extrabold tracking-tight mt-1">{previewProposal.title}</h1>
                    </div>
                    <div className="text-right font-mono text-[9px] text-gray-500">
                      <p>DOC-ID: LT-{Math.floor(Math.random() * 900000) + 100000}</p>
                      <p>DATE: {previewProposal.dateCreated}</p>
                    </div>
                  </div>

                  {/* Partnership Metadata Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-gray-50 border-2 border-black p-4 rounded-xl text-xs">
                    <div>
                      <p className="font-mono text-gray-400 font-bold uppercase text-[9px]">PREPARED BY</p>
                      <p className="font-bold text-black">Tahhir Ibraheem</p>
                      <p className="text-gray-500 text-[10px]">Senior Market Advisor</p>
                    </div>
                    <div>
                      <p className="font-mono text-gray-400 font-bold uppercase text-[9px]">PREPARED FOR</p>
                      <p className="font-bold text-black">{previewProposal.clientName}</p>
                      <p className="text-gray-500 text-[10px]">{previewProposal.companyName}</p>
                    </div>
                    <div>
                      <p className="font-mono text-gray-400 font-bold uppercase text-[9px]">PROJECT TIMELINE</p>
                      <p className="font-extrabold text-[#0F3D91]">{previewProposal.timeline}</p>
                    </div>
                    <div>
                      <p className="font-mono text-gray-400 font-bold uppercase text-[9px]">TOTAL VALUE</p>
                      <p className="font-extrabold text-emerald-700">{previewProposal.pricingTotal}</p>
                    </div>
                  </div>

                  {/* Problem Statement Section */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-amber-800 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4 text-amber-600" />
                      <span>1.0 CURRENT BUSINESS BOTTLENECKS & DISCOVERY AUDIT</span>
                    </h4>
                    <p className="text-xs text-gray-700 leading-relaxed pl-5 whitespace-pre-line">
                      {previewProposal.problemStatement || `Website diagnostics for ${previewProposal.companyName} reveal critical speed and performance issues. Core Web Vitals are impacted by non-optimized image scaling, redundant render-blocking scripts, and lack of client pipeline automation, resulting in sub-optimal search discoverability and customer attrition.`}
                    </p>
                  </div>

                  {/* Solution Blueprint Section */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-blue-800 flex items-center gap-1">
                      <Sparkles className="w-4 h-4 text-blue-600" />
                      <span>2.0 STRATEGIC SOLUTIONS BLUEPRINT</span>
                    </h4>
                    <p className="text-xs text-gray-700 leading-relaxed pl-5 whitespace-pre-line">
                      {previewProposal.solutionStatement || `Leadttiva will implement a headless frontend architecture combined with server-side API pre-rendering. This optimizes site loading speed under 1.2 seconds, sets up schema.org microdata, and deploys intelligent unified CRM client tracking triggers to double baseline inquiry conversion.`}
                    </p>
                  </div>

                  {/* Deliverables Breakdown List */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-black flex items-center gap-1 border-b border-black pb-1">
                      <CheckCircle2 className="w-4 h-4 text-[#0F3D91]" />
                      <span>3.0 KEY DELIVERABLES SCHEDULE</span>
                    </h4>
                    <div className="pl-5 space-y-2">
                      {previewProposal.deliverables && previewProposal.deliverables.length > 0 ? (
                        previewProposal.deliverables.map((item, idx) => (
                          <div key={idx} className="flex gap-2 text-xs text-gray-700 leading-snug">
                            <span className="text-[#0F3D91] font-bold">✓</span>
                            <span>{item}</span>
                          </div>
                        ))
                      ) : (
                        <>
                          <p className="text-xs text-gray-700">✓ Modernized headless React architecture with Next.js pre-rendering</p>
                          <p className="text-xs text-gray-700">✓ Automated lead tracking pipelines and follow-up CRM integrations</p>
                          <p className="text-xs text-gray-700">✓ Complete Schema.org structure metadata and Local Google Maps SEO</p>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Services Breakdown Table */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-black">4.0 ESTIMATED INVESTMENT PRICING</h4>
                    <table className="w-full text-xs border-collapse">
                      <thead>
                        <tr className="border-b-2 border-black font-mono text-gray-500 text-[10px] text-left uppercase">
                          <th className="py-2">Service Component</th>
                          <th className="py-2 text-right">Investment Price</th>
                        </tr>
                      </thead>
                      <tbody>
                        {previewProposal.services && previewProposal.services.length > 0 ? (
                          previewProposal.services.map((ser, i) => (
                            <tr key={i} className="border-b border-black/10">
                              <td className="py-2 font-bold">{ser.name}</td>
                              <td className="py-2 text-right font-mono text-black">{ser.price}</td>
                            </tr>
                          ))
                        ) : (
                          <tr className="border-b border-black/10">
                            <td className="py-2 font-bold">Comprehensive SEO & Automation System Implementation</td>
                            <td className="py-2 text-right font-mono text-black">{previewProposal.pricingTotal}</td>
                          </tr>
                        )}
                        <tr className="font-bold text-sm">
                          <td className="py-3 uppercase text-right">Estimated Total Investment:</td>
                          <td className="py-3 text-right text-[#0F3D91] font-mono text-base">{previewProposal.pricingTotal}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Counter-signatures and Signatures block */}
                  <div className="grid grid-cols-2 gap-6 pt-6 border-t border-black/15">
                    <div className="space-y-2">
                      <p className="font-mono text-[9px] text-gray-400 uppercase tracking-widest font-extrabold">LEADTTIVA STRATEGIC TEAM SIGN-OFF</p>
                      <p className="font-mono text-[10px] text-black italic">Tahhir Ibraheem</p>
                      <div className="h-[2px] bg-black/40 w-full" />
                      <p className="text-[9px] font-mono text-gray-500">Tahhir Ibraheem, Senior Market Advisor</p>
                    </div>
                    <div className="space-y-2">
                      <p className="font-mono text-[9px] text-gray-400 uppercase tracking-widest font-extrabold">CLIENT ACKNOWLEDGEMENT SIGN-OFF</p>
                      {previewProposal.status === 'Accepted' ? (
                        <p className="font-mono text-[10px] text-emerald-700 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Authorized counter-signature verified securely via IP
                        </p>
                      ) : (
                        <p className="font-mono text-[10px] text-yellow-600 font-bold">Awaiting counter-signature... (Add counter-signature in active client list)</p>
                      )}
                      <div className="h-[2px] bg-black/40 w-full" />
                      <p className="text-[9px] font-mono text-gray-500">Authorized representative for {previewProposal.companyName}</p>
                    </div>
                  </div>

                  {/* Print footer branding statement */}
                  <div className="text-center font-mono text-[8px] text-gray-400 pt-8 border-t border-black/5 flex justify-between items-center">
                    <span>Generated Securely via Leadttiva CRM Proposal Engine</span>
                    <span>Page 1 of 1</span>
                  </div>

                </div>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* Reusable Email Template Studio Modal Component */}
      <EmailTemplateEditor
        isOpen={isTemplateEditorOpen}
        onClose={() => setIsTemplateEditorOpen(false)}
        onSaveTemplate={handleSaveModalTemplate}
        initialTemplate={editingTemplate}
        leads={leads}
        selectedLead={activeLead}
        onDeleteTemplate={handleDeleteModalTemplate}
      />

    </div>
  );
}
