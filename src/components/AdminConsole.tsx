import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, Cpu, Sliders, Database, Activity, AlertTriangle, 
  Terminal, Play, RotateCcw, Save, CheckCircle2, RefreshCw, 
  HelpCircle, Globe, ToggleLeft, ToggleRight, Trash2, StopCircle, Check
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  LineChart, Line, BarChart, Bar, Legend 
} from 'recharts';

interface PromptVersion {
  version: number;
  content: string;
  updatedAt: string;
  author: string;
}

interface PromptConfig {
  id: string;
  name: string;
  category: string;
  activeVersion: number;
  enabled: boolean;
  variables: string[];
  versions: PromptVersion[];
}

interface AIProvider {
  id: string;
  name: string;
  enabled: boolean;
  defaultModel: string;
  status: string;
  latency: string;
  cost: string;
  contextWindow: string;
  supportsVision: boolean;
  supportsFunctionCalling: boolean;
  supportsStreaming: boolean;
  supportsReasoning: boolean;
}

interface WorkerStats {
  cpuLoad: number;
  memoryUsage: number;
  storageUsage: number;
  activeWorkers: number;
  queueLength: number;
  retriesCount: number;
}

interface SystemLog {
  timestamp: string;
  level: 'ERROR' | 'WARNING' | 'INFO';
  service: string;
  message: string;
}

interface MonitoringMetrics {
  apiHealth: string;
  aiServiceStatus: string;
  databaseHealth: string;
  workerHealth: string;
  activeUsers: number;
  activeSessions: number;
  networkRequests: number;
  failedRequests: number;
  webhookStatus: string;
  slowQueries: Array<{ query: string; duration: string }>;
  emailQueue: number;
  notificationQueue: number;
  avgResponseTime: string;
  systemLogs: SystemLog[];
  history?: Array<{ time: string; latency: number; queueLength: number; dbHealth: number; requests: number }>;
}

export default function AdminConsole() {
  const [activeTab, setActiveTab] = useState<'providers' | 'prompts' | 'monitoring'>('providers');

  // --- 1. PROVIDERS STATE ---
  const [providersData, setProvidersData] = useState<{
    selectedDefaultProvider: string;
    localFirstMode: boolean;
    offlineMode: boolean;
    ollamaUrl: string;
    defaultLocalModel: string;
    taskRouting: Record<string, string>;
    providers: AIProvider[];
  } | null>(null);
  
  const [ollamaTestResult, setOllamaTestResult] = useState<{
    status: string;
    models: Array<{ name: string; size?: string; parameterSize?: string }>;
    message: string;
  } | null>(null);
  const [testingOllama, setTestingOllama] = useState(false);
  const [savingProviders, setSavingProviders] = useState(false);

  // --- 2. PROMPTS STATE ---
  const [prompts, setPrompts] = useState<Record<string, PromptConfig>>({});
  const [selectedPromptId, setSelectedPromptId] = useState<string>('global_system');
  const [editingPromptContent, setEditingPromptContent] = useState<string>('');
  const [testVariables, setTestVariables] = useState<Record<string, string>>({});
  const [testingPrompt, setTestingPrompt] = useState(false);
  const [testOutput, setTestOutput] = useState<string>('');
  const [compiledPromptPreview, setCompiledPromptPreview] = useState<string>('');
  const [promptSavedAlert, setPromptSavedAlert] = useState(false);

  // --- 3. MONITORING & QUEUE STATE ---
  const [healthData, setHealthData] = useState<MonitoringMetrics | null>(null);
  const [outages, setOutages] = useState<Record<string, boolean>>({});
  const [queueJobs, setQueueJobs] = useState<any[]>([]);
  const [workerStats, setWorkerStats] = useState<WorkerStats | null>(null);
  const [refreshingHealth, setRefreshingHealth] = useState(false);

  // Loading functions
  const fetchProviders = async () => {
    try {
      const res = await fetch('/api/ai-providers');
      if (res.ok) {
        const data = await res.json();
        setProvidersData(data);
      }
    } catch (err) {
      console.error('Error fetching AI providers:', err);
    }
  };

  const fetchPrompts = async () => {
    try {
      const res = await fetch('/api/prompts');
      if (res.ok) {
        const data = await res.json();
        setPrompts(data.prompts);
        if (data.prompts[selectedPromptId]) {
          const activeVer = data.prompts[selectedPromptId].versions.find(
            (v: any) => v.version === data.prompts[selectedPromptId].activeVersion
          );
          setEditingPromptContent(activeVer ? activeVer.content : '');
          
          // Pre-populate test variables
          const vars: Record<string, string> = {};
          data.prompts[selectedPromptId].variables.forEach((v: string) => {
            if (v === 'companyName' || v === 'company') vars[v] = 'Emaar Properties';
            else if (v === 'industry') vars[v] = 'Real Estate';
            else if (v === 'tone') vars[v] = 'Consultative';
            else if (v === 'pricingStrategy') vars[v] = 'Premium Value-Based';
            else if (v === 'url') vars[v] = 'https://emaar.ae';
            else if (v === 'performanceScore') vars[v] = '64';
            else if (v === 'seoScore') vars[v] = '72';
            else if (v === 'city') vars[v] = 'Dubai';
            else if (v === 'country') vars[v] = 'United Arab Emirates';
            else if (v === 'insights') vars[v] = 'Low mobile score, contrast issues';
            else vars[v] = 'test_value';
          });
          setTestVariables(vars);
        }
      }
    } catch (err) {
      console.error('Error fetching prompts:', err);
    }
  };

  const fetchHealthAndQueue = async () => {
    try {
      const hRes = await fetch('/api/monitoring/health');
      if (hRes.ok) {
        const hData = await hRes.json();
        setHealthData(hData.metrics);
        setOutages(hData.outages);
      }
      
      const qRes = await fetch('/api/queue/jobs');
      if (qRes.ok) {
        const qData = await qRes.json();
        setQueueJobs(qData.jobs);
        setWorkerStats(qData.workerStats);
      }
    } catch (err) {
      console.error('Error fetching health indicators:', err);
    }
  };

  useEffect(() => {
    fetchProviders();
    fetchPrompts();
    fetchHealthAndQueue();

    // Setup periodic polling for background workers and health
    const interval = setInterval(() => {
      fetchHealthAndQueue();
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Update editor when selected prompt changes
  useEffect(() => {
    if (prompts[selectedPromptId]) {
      const activeVer = prompts[selectedPromptId].versions.find(
        (v: any) => v.version === prompts[selectedPromptId].activeVersion
      );
      setEditingPromptContent(activeVer ? activeVer.content : '');
      
      const vars: Record<string, string> = {};
      prompts[selectedPromptId].variables.forEach((v: string) => {
        if (v === 'companyName' || v === 'company') vars[v] = 'Emaar Properties';
        else if (v === 'industry') vars[v] = 'Real Estate';
        else if (v === 'tone') vars[v] = 'Consultative';
        else if (v === 'pricingStrategy') vars[v] = 'Premium Value-Based';
        else if (v === 'url') vars[v] = 'https://emaar.ae';
        else if (v === 'performanceScore') vars[v] = '64';
        else if (v === 'seoScore') vars[v] = '72';
        else if (v === 'city') vars[v] = 'Dubai';
        else if (v === 'country') vars[v] = 'United Arab Emirates';
        else if (v === 'insights') vars[v] = 'Low mobile score, contrast issues';
        else vars[v] = 'test_value';
      });
      setTestVariables(vars);
      setTestOutput('');
      setCompiledPromptPreview('');
    }
  }, [selectedPromptId, prompts]);

  // Handle Ollama test connection
  const handleTestOllama = async () => {
    if (!providersData) return;
    setTestingOllama(true);
    setOllamaTestResult(null);
    try {
      const res = await fetch('/api/ai-providers/test-ollama', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: providersData.ollamaUrl })
      });
      if (res.ok) {
        const data = await res.json();
        setOllamaTestResult(data);
        
        // Update local status of Ollama in providers list
        const updatedProviders = [...providersData.providers];
        const ollamaIdx = updatedProviders.findIndex(p => p.id === 'ollama');
        if (ollamaIdx !== -1) {
          updatedProviders[ollamaIdx].status = data.status;
          setProvidersData({ ...providersData, providers: updatedProviders });
        }
      }
    } catch (err) {
      setOllamaTestResult({
        status: 'Not Running',
        models: [],
        message: 'Network error attempting connection with localhost port.'
      });
    } finally {
      setTestingOllama(false);
    }
  };

  // Save Provider Parameters
  const handleSaveProviders = async () => {
    if (!providersData) return;
    setSavingProviders(true);
    try {
      const res = await fetch('/api/ai-providers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(providersData)
      });
      if (res.ok) {
        alert('Modular AI routing configuration and offline fallback parameters successfully registered.');
      }
    } catch (err) {
      alert('Error updating AI routing rules.');
    } finally {
      setSavingProviders(false);
    }
  };

  // Save Prompt edit (saves as new version)
  const handleSavePrompt = async () => {
    try {
      const res = await fetch('/api/prompts/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedPromptId,
          content: editingPromptContent,
          author: 'Tahhir Ibraheem (Lead Architect)'
        })
      });
      if (res.ok) {
        setPromptSavedAlert(true);
        setTimeout(() => setPromptSavedAlert(false), 3000);
        await fetchPrompts();
      }
    } catch (err) {
      alert('Error saving prompt.');
    }
  };

  // Rollback prompt version
  const handleRollbackPrompt = async (versionNum: number) => {
    if (confirm(`Rollback this prompt to Version ${versionNum}?`)) {
      try {
        const res = await fetch('/api/prompts/rollback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: selectedPromptId, version: versionNum })
        });
        if (res.ok) {
          alert(`Successfully reverted to Version ${versionNum}.`);
          await fetchPrompts();
        }
      } catch (err) {
        alert('Error performing rollback.');
      }
    }
  };

  // Test Run Prompt
  const handleTestPrompt = async () => {
    setTestingPrompt(true);
    setTestOutput('');
    setCompiledPromptPreview('');
    try {
      const res = await fetch('/api/prompts/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: selectedPromptId, testVariables })
      });
      if (res.ok) {
        const data = await res.json();
        setCompiledPromptPreview(data.compiledPrompt);
        setTestOutput(data.output);
      }
    } catch (err) {
      setTestOutput('Error executing prompt test run.');
    } finally {
      setTestingPrompt(false);
    }
  };

  // Trigger simulated service outage
  const handleToggleOutage = async (service: string) => {
    try {
      const res = await fetch('/api/monitoring/simulate-outage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ service })
      });
      if (res.ok) {
        const data = await res.json();
        setOutages(data.outages);
        fetchHealthAndQueue();
      }
    } catch (err) {
      console.error('Error toggling simulated service outage:', err);
    }
  };

  // Cancel background job
  const handleCancelJob = async (id: string) => {
    try {
      const res = await fetch(`/api/queue/cancel/${id}`, {
        method: 'POST'
      });
      if (res.ok) {
        fetchHealthAndQueue();
      }
    } catch (err) {
      console.error('Error cancelling background job:', err);
    }
  };

  const currentPrompt = prompts[selectedPromptId];

  return (
    <div className="space-y-6">
      
      {/* Neo-brutalist Page Header */}
      <div className="border-[3px] border-black dark:border-white bg-[#0F3D91] dark:bg-indigo-950 text-white p-6 rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]">
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-8 h-8 text-green-400 animate-pulse" />
          <div>
            <h2 className="text-2xl font-black tracking-tight">Enterprise Admin Control Center</h2>
            <p className="text-xs font-mono font-bold text-gray-300 uppercase mt-1">
              Configure LLMs, Manage Prompts, Monitor Background Worker Queues, & Service Reliability
            </p>
          </div>
        </div>
      </div>

      {/* Primary Sub-Tabs Layout Nav */}
      <div className="flex gap-2 border-b-2 border-zinc-200 dark:border-zinc-800 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('providers')}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold border-2 transition-all cursor-pointer ${
            activeTab === 'providers'
              ? 'bg-[#EAF4FF] text-[#0F3D91] border-black dark:bg-indigo-650 dark:text-white dark:border-white'
              : 'border-transparent hover:bg-gray-100 dark:hover:bg-zinc-800 text-gray-600 dark:text-zinc-400'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>Modular AI Providers</span>
        </button>
        <button
          onClick={() => setActiveTab('prompts')}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold border-2 transition-all cursor-pointer ${
            activeTab === 'prompts'
              ? 'bg-[#EAF4FF] text-[#0F3D91] border-black dark:bg-indigo-650 dark:text-white dark:border-white'
              : 'border-transparent hover:bg-gray-100 dark:hover:bg-zinc-800 text-gray-600 dark:text-zinc-400'
          }`}
        >
          <Cpu className="w-4 h-4" />
          <span>Prompt Management Center</span>
        </button>
        <button
          onClick={() => setActiveTab('monitoring')}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold border-2 transition-all cursor-pointer ${
            activeTab === 'monitoring'
              ? 'bg-[#EAF4FF] text-[#0F3D91] border-black dark:bg-indigo-650 dark:text-white dark:border-white'
              : 'border-transparent hover:bg-gray-100 dark:hover:bg-zinc-800 text-gray-600 dark:text-zinc-400'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>Platform Health & Workers</span>
          {queueJobs.filter(j => j.status === 'running').length > 0 && (
            <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-ping ml-1" />
          )}
        </button>
      </div>

      {/* =========================================
          TAB 1: AI PROVIDERS SETTINGS
          ========================================= */}
      {activeTab === 'providers' && providersData && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Config Column */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Global Routings Configuration Card */}
            <div className="border-[3px] border-black dark:border-white bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]">
              <h3 className="text-base font-black border-b-2 border-zinc-100 dark:border-zinc-800 pb-3 flex items-center justify-between">
                <span>⚡ Smart Routing & Model Router overrides</span>
                <span className="text-[10px] bg-indigo-100 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400 px-2 py-0.5 rounded font-mono font-bold uppercase">Dynamic Routing</span>
              </h3>
              
              <p className="text-xs text-gray-500 dark:text-zinc-400 mt-2 mb-4 leading-relaxed">
                Define which large language model executes specific SaaS automation workflows. Supports automatic fallback options.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono font-bold text-gray-700 dark:text-zinc-300 mb-1.5 uppercase">Primary SaaS Provider</label>
                  <select
                    value={providersData.selectedDefaultProvider}
                    onChange={(e) => setProvidersData({ ...providersData, selectedDefaultProvider: e.target.value })}
                    className="w-full border-2 border-black bg-white dark:bg-zinc-800 p-2.5 rounded-xl text-xs font-bold"
                  >
                    <option value="gemini">Google Gemini (Highly Recommended)</option>
                    <option value="openai">OpenAI GPT Client</option>
                    <option value="claude">Anthropic Claude</option>
                    <option value="ollama">Ollama (Fully Local Inference Mode)</option>
                    <option value="deepseek">DeepSeek Proxy Engine</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold text-gray-700 dark:text-zinc-300 mb-1.5 uppercase">Ollama Connection Endpoint</label>
                  <input
                    type="text"
                    value={providersData.ollamaUrl}
                    onChange={(e) => setProvidersData({ ...providersData, ollamaUrl: e.target.value })}
                    className="w-full border-2 border-black bg-white dark:bg-zinc-800 p-2.5 rounded-xl text-xs font-mono"
                    placeholder="http://localhost:11434"
                  />
                </div>
              </div>

              {/* Toggle Controls */}
              <div className="mt-6 p-4 border-2 border-black bg-zinc-50 dark:bg-zinc-950/30 rounded-xl space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold">Local-First Priority Mode</h4>
                    <p className="text-[10px] text-gray-500">Automatically bypass cloud servers and process through Ollama if active.</p>
                  </div>
                  <button
                    onClick={() => setProvidersData({ ...providersData, localFirstMode: !providersData.localFirstMode })}
                    className="cursor-pointer"
                  >
                    {providersData.localFirstMode ? (
                      <ToggleRight className="w-9 h-9 text-green-500" />
                    ) : (
                      <ToggleLeft className="w-9 h-9 text-gray-400" />
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between border-t border-zinc-200 dark:border-zinc-800 pt-4">
                  <div>
                    <h4 className="text-xs font-bold">Offline Resilience Mode</h4>
                    <p className="text-[10px] text-gray-500">Prevent outbound API queries entirely; enforce 100% on-premises data isolation.</p>
                  </div>
                  <button
                    onClick={() => setProvidersData({ ...providersData, offlineMode: !providersData.offlineMode })}
                    className="cursor-pointer"
                  >
                    {providersData.offlineMode ? (
                      <ToggleRight className="w-9 h-9 text-amber-500" />
                    ) : (
                      <ToggleLeft className="w-9 h-9 text-gray-400" />
                    )}
                  </button>
                </div>
              </div>

              {/* Task Routing Matrix */}
              <h4 className="text-xs font-mono font-bold text-gray-700 dark:text-zinc-300 mt-6 mb-2.5 uppercase">Task-Specific LLM Router Matrix</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {Object.keys(providersData.taskRouting).map(taskKey => (
                  <div key={taskKey} className="flex items-center justify-between p-2.5 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs">
                    <span className="font-mono font-bold text-gray-600 dark:text-zinc-400">{taskKey.replace('_', ' ').toUpperCase()}</span>
                    <select
                      value={providersData.taskRouting[taskKey]}
                      onChange={(e) => {
                        const updatedRouting = { ...providersData.taskRouting, [taskKey]: e.target.value };
                        setProvidersData({ ...providersData, taskRouting: updatedRouting });
                      }}
                      className="border border-black bg-white dark:bg-zinc-800 p-1 px-2 rounded-lg text-xs font-bold"
                    >
                      <option value="gemini">Gemini Flash</option>
                      <option value="openai">GPT-4o</option>
                      <option value="claude">Claude Sonnet</option>
                      <option value="ollama">Ollama (Local)</option>
                      <option value="deepseek">DeepSeek</option>
                    </select>
                  </div>
                ))}
              </div>

              {/* Save Configuration Trigger */}
              <div className="mt-6 flex justify-end">
                <button
                  onClick={handleSaveProviders}
                  disabled={savingProviders}
                  className="border-2 border-black bg-green-500 hover:bg-green-600 text-black px-4 py-2 rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all"
                >
                  {savingProviders ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  <span>Save AI Router Configuration</span>
                </button>
              </div>
            </div>

            {/* AI Capabilities Matrix Table */}
            <div className="border-[3px] border-black dark:border-white bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]">
              <h3 className="text-base font-black border-b-2 border-zinc-100 dark:border-zinc-800 pb-3 flex items-center justify-between">
                <span>📋 Register Model Capabilities & Metrics</span>
                <Sliders className="w-5 h-5 text-zinc-500" />
              </h3>

              <div className="overflow-x-auto mt-4">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b-2 border-zinc-200 dark:border-zinc-800 font-mono text-zinc-500">
                      <th className="pb-2">Provider</th>
                      <th className="pb-2">Default Model</th>
                      <th className="pb-2">Latency</th>
                      <th className="pb-2">Cost / M</th>
                      <th className="pb-2">Context</th>
                      <th className="pb-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/40">
                    {providersData.providers.map(p => (
                      <tr key={p.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/10">
                        <td className="py-2.5 font-bold">{p.name}</td>
                        <td className="py-2.5 font-mono">{p.defaultModel}</td>
                        <td className="py-2.5 font-mono">{p.latency}</td>
                        <td className="py-2.5 text-zinc-600 dark:text-zinc-400">{p.cost}</td>
                        <td className="py-2.5 font-mono">{p.contextWindow}</td>
                        <td className="py-2.5">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            p.status === 'Running' || p.status === 'Active'
                              ? 'bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-400'
                              : p.status === 'Not Running'
                              ? 'bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400'
                              : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-850 dark:text-zinc-400'
                          }`}>
                            {p.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>

          {/* Right Column: Ollama local node discovery */}
          <div className="space-y-6">
            <div className="border-[3px] border-black dark:border-white bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]">
              <h3 className="text-base font-black border-b-2 border-zinc-100 dark:border-zinc-800 pb-3 flex items-center justify-between">
                <span>🐳 Ollama Diagnostics</span>
                <HelpCircle className="w-5 h-5 text-indigo-500" />
              </h3>

              <p className="text-xs text-gray-500 dark:text-zinc-400 mt-2 mb-4 leading-relaxed">
                Test the container connection and query installed model registers on your local host daemon.
              </p>

              <button
                onClick={handleTestOllama}
                disabled={testingOllama}
                className="w-full border-2 border-black bg-[#EAF4FF] hover:bg-[#D5E8FF] dark:bg-zinc-800 dark:hover:bg-zinc-700 text-black dark:text-white py-2.5 rounded-xl text-xs font-bold cursor-pointer flex items-center justify-center gap-2 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all"
              >
                {testingOllama ? <RefreshCw className="w-4 h-4 animate-spin text-[#0F3D91]" /> : <Terminal className="w-4 h-4 text-[#0F3D91] dark:text-indigo-400" />}
                <span>{testingOllama ? 'Probing Daemon Node...' : 'Ping Ollama & Pull Tag Registry'}</span>
              </button>

              {ollamaTestResult && (
                <div className="mt-4 space-y-3">
                  <div className={`p-3 rounded-lg border-2 text-xs font-bold ${
                    ollamaTestResult.status === 'Running' 
                      ? 'bg-green-100 text-green-800 border-green-500 dark:bg-green-950/30 dark:text-green-400' 
                      : 'bg-amber-50 text-amber-800 border-amber-500 dark:bg-amber-950/30 dark:text-amber-400'
                  }`}>
                    <p className="font-mono text-[10px] uppercase">Node Status: {ollamaTestResult.status}</p>
                    <p className="font-normal text-[11px] mt-1 text-gray-600 dark:text-zinc-300">{ollamaTestResult.message}</p>
                  </div>

                  <div>
                    <h4 className="text-[10px] font-mono font-bold text-gray-500 uppercase mb-1.5">Discoverable / Installed tag cache</h4>
                    <div className="border border-zinc-200 dark:border-zinc-800 rounded-lg divide-y divide-zinc-100 dark:divide-zinc-850 overflow-hidden">
                      {ollamaTestResult.models.length === 0 ? (
                        <div className="p-3 text-[11px] text-gray-500 italic">No models cached.</div>
                      ) : (
                        ollamaTestResult.models.map((m, i) => (
                          <div key={i} className="p-2 px-3 flex items-center justify-between text-xs hover:bg-zinc-50 dark:hover:bg-zinc-850/20">
                            <span className="font-mono font-bold text-[#0F3D91] dark:text-indigo-400">{m.name}</span>
                            <span className="text-[10px] text-gray-400 font-mono">{m.size || 'Unspecified'}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>
      )}

      {/* =========================================
          TAB 2: PROMPT MANAGEMENT CENTER
          ========================================= */}
      {activeTab === 'prompts' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Prompts list selection panel */}
          <div className="space-y-4">
            <div className="border-[3px] border-black dark:border-white bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]">
              <h3 className="text-base font-black border-b-2 border-zinc-100 dark:border-zinc-800 pb-3">AI Prompts Repository</h3>
              
              <div className="space-y-2 mt-4 max-h-[500px] overflow-y-auto pr-1">
                {(Object.values(prompts) as PromptConfig[]).map(p => (
                  <button
                    key={p.id}
                    onClick={() => setSelectedPromptId(p.id)}
                    className={`w-full text-left p-3 border-2 rounded-xl transition-all cursor-pointer relative ${
                      selectedPromptId === p.id
                        ? 'border-black bg-[#EAF4FF] dark:bg-indigo-950/50 dark:border-white text-black dark:text-white'
                        : 'border-zinc-100 dark:border-zinc-800/40 hover:border-zinc-400 bg-zinc-50/50 dark:bg-zinc-900/10'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-extrabold">{p.name}</span>
                      <span className="text-[9px] bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 px-1.5 py-0.5 rounded font-mono font-bold">{p.category}</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px] text-gray-400 font-mono mt-2">
                      <span>v{p.activeVersion} Active</span>
                      <span>{p.variables.length} vars</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Active prompt Editor & Variables list */}
          {currentPrompt && (
            <div className="lg:col-span-2 space-y-6">
              
              <div className="border-[3px] border-black dark:border-white bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]">
                
                {/* Save confirm banner */}
                {promptSavedAlert && (
                  <div className="bg-green-100 text-green-800 p-3.5 rounded-xl border-2 border-green-500 font-bold text-xs flex items-center gap-2 mb-4 animate-bounce">
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                    <span>Prompt updated. Version incremented in archive stores!</span>
                  </div>
                )}

                <div className="flex justify-between items-center border-b-2 border-zinc-100 dark:border-zinc-800 pb-3">
                  <div>
                    <h3 className="text-base font-black">{currentPrompt.name}</h3>
                    <p className="text-[10px] text-gray-400 font-mono uppercase mt-0.5">Category: {currentPrompt.category} | ACTIVE VERSION: v{currentPrompt.activeVersion}</p>
                  </div>
                  <button
                    onClick={handleSavePrompt}
                    className="border-2 border-black bg-green-500 hover:bg-green-600 text-black px-4 py-1.5 rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Commit Version</span>
                  </button>
                </div>

                {/* Prompt variables badges */}
                <div className="mt-4 flex flex-wrap gap-2 items-center">
                  <span className="text-[10px] font-mono text-zinc-400 uppercase font-bold">Injectable variables:</span>
                  {currentPrompt.variables.map(v => (
                    <span key={v} className="bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 font-mono text-[10px] font-black px-2 py-0.5 rounded border border-amber-300 dark:border-amber-900/60">
                      ${'{'}{v}{'}'}
                    </span>
                  ))}
                </div>

                {/* Main textarea content */}
                <div className="mt-4">
                  <textarea
                    value={editingPromptContent}
                    onChange={(e) => setEditingPromptContent(e.target.value)}
                    rows={8}
                    className="w-full border-2 border-black bg-zinc-50 dark:bg-zinc-950/20 p-4 font-mono text-xs rounded-xl focus:ring-0 focus:outline-none focus:bg-white dark:focus:bg-zinc-900"
                    placeholder="Enter system prompt instruction rules here..."
                  />
                </div>

                {/* Version History Archive list */}
                <h4 className="text-xs font-mono font-bold text-gray-700 dark:text-zinc-300 mt-6 mb-2.5 uppercase">Version Archive Log</h4>
                <div className="space-y-2 max-h-[140px] overflow-y-auto border border-zinc-200 dark:border-zinc-800 rounded-xl divide-y divide-zinc-100 dark:divide-zinc-850">
                  {currentPrompt.versions.map((ver, idx) => {
                    const isActive = ver.version === currentPrompt.activeVersion;
                    return (
                      <div key={idx} className={`p-3 flex items-center justify-between text-xs ${isActive ? 'bg-[#22C55E]/5' : ''}`}>
                        <div>
                          <p className="font-bold flex items-center gap-1.5">
                            <span>v{ver.version}</span>
                            {isActive && <span className="bg-green-100 text-green-700 text-[8px] font-black uppercase px-1 rounded border border-green-500">Active</span>}
                          </p>
                          <p className="text-[10px] text-gray-400 mt-0.5 font-mono">{new Date(ver.updatedAt).toLocaleDateString()} by {ver.author}</p>
                        </div>
                        {!isActive && (
                          <button
                            onClick={() => handleRollbackPrompt(ver.version)}
                            className="text-indigo-600 dark:text-indigo-400 font-mono text-[10px] font-bold hover:underline cursor-pointer flex items-center gap-1"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Rollback</span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

              </div>

              {/* Prompt Testing Playground Card */}
              <div className="border-[3px] border-black dark:border-white bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]">
                <h3 className="text-base font-black border-b-2 border-zinc-100 dark:border-zinc-800 pb-3 flex items-center justify-between">
                  <span>🔬 Prompt Test Playground</span>
                  <Play className="w-4 h-4 text-green-500" />
                </h3>

                <p className="text-xs text-gray-500 dark:text-zinc-400 mt-2 mb-4 leading-relaxed">
                  Replace prompt placeholders with mock variables and run real sandbox executions.
                </p>

                {/* Variable Inputs */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                  {currentPrompt.variables.map(v => (
                    <div key={v}>
                      <label className="block text-[10px] font-mono font-bold text-gray-500 mb-1 uppercase">{v}</label>
                      <input
                        type="text"
                        value={testVariables[v] || ''}
                        onChange={(e) => setTestVariables({ ...testVariables, [v]: e.target.value })}
                        className="w-full border border-black bg-white dark:bg-zinc-800 p-2 rounded-lg text-xs"
                      />
                    </div>
                  ))}
                </div>

                <button
                  onClick={handleTestPrompt}
                  disabled={testingPrompt}
                  className="w-full border-2 border-black bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-xl text-xs font-bold cursor-pointer flex items-center justify-center gap-2 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all"
                >
                  {testingPrompt ? <RefreshCw className="w-4 h-4 animate-spin text-white" /> : <Play className="w-4 h-4 text-green-400 fill-green-400" />}
                  <span>{testingPrompt ? 'Compiling Prompt & Running Diagnostics...' : 'Compile & Test Run Prompt'}</span>
                </button>

                {compiledPromptPreview && (
                  <div className="mt-4 space-y-3 font-mono text-[11px]">
                    <div>
                      <span className="text-[10px] font-bold text-gray-400 uppercase">Compiled System Prompt Preview</span>
                      <pre className="mt-1 bg-zinc-50 dark:bg-zinc-950 p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 overflow-x-auto whitespace-pre-wrap max-h-[140px]">
                        {compiledPromptPreview}
                      </pre>
                    </div>

                    <div>
                      <span className="text-[10px] font-bold text-gray-400 uppercase">Simulated AI Response Output</span>
                      <pre className="mt-1 bg-[#1E1E1E] text-[#D4D4D4] p-3 rounded-lg border border-black overflow-x-auto whitespace-pre-wrap">
                        {testOutput}
                      </pre>
                    </div>
                  </div>
                )}

              </div>

            </div>
          )}

        </div>
      )}

      {/* =========================================
          TAB 3: PLATFORM MONITORING & WORKER QUEUES
          ========================================= */}
      {activeTab === 'monitoring' && healthData && (
        <div className="space-y-6">
          
          {/* Dynamic Service Outage Console Grid */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {Object.keys(outages).map(serviceName => {
              const isOutage = outages[serviceName];
              return (
                <button
                  key={serviceName}
                  onClick={() => handleToggleOutage(serviceName)}
                  className={`p-4 border-2 rounded-2xl cursor-pointer text-left transition-all hover:-translate-y-0.5 active:translate-y-0 relative shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] ${
                    isOutage
                      ? 'bg-red-500 border-black text-black'
                      : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-black dark:text-white'
                  }`}
                >
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[10px] font-mono font-bold uppercase">{serviceName}</span>
                    <span className={`w-2.5 h-2.5 rounded-full ${isOutage ? 'bg-black animate-ping' : 'bg-green-500 animate-pulse'}`} />
                  </div>
                  <h4 className="text-xs font-extrabold">{isOutage ? '⚠️ OUTAGE SIMULATED' : '🟢 HEALTHY'}</h4>
                  <p className="text-[8px] text-gray-400 mt-1">Click to toggle state</p>
                </button>
              );
            })}
          </div>

          {/* Metrics Dashboard Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            
            <div className="border-2 border-black bg-white dark:bg-zinc-900 p-4 rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              <h4 className="text-[10px] font-mono font-bold text-gray-500 uppercase">API Ingress Health</h4>
              <p className="text-lg font-black mt-1 text-gray-900 dark:text-white flex items-center gap-1.5">
                <span className={`w-3 h-3 rounded-full ${healthData.apiHealth === 'Healthy' ? 'bg-green-500' : 'bg-yellow-500 animate-pulse'}`} />
                <span>{healthData.apiHealth}</span>
              </p>
              <p className="text-[9px] text-gray-400 font-mono mt-1">Avg Latency: {healthData.avgResponseTime}</p>
            </div>

            <div className="border-2 border-black bg-white dark:bg-zinc-900 p-4 rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              <h4 className="text-[10px] font-mono font-bold text-gray-500 uppercase">Database Sync status</h4>
              <p className="text-lg font-black mt-1 text-gray-900 dark:text-white flex items-center gap-1.5">
                <span className={`w-3 h-3 rounded-full ${healthData.databaseHealth === 'Healthy' ? 'bg-green-500' : 'bg-red-500 animate-ping'}`} />
                <span>{healthData.databaseHealth}</span>
              </p>
              <p className="text-[9px] text-gray-400 font-mono mt-1">Firestore Active Pools</p>
            </div>

            <div className="border-2 border-black bg-white dark:bg-zinc-900 p-4 rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              <h4 className="text-[10px] font-mono font-bold text-gray-500 uppercase">Background Workers</h4>
              <p className="text-lg font-black mt-1 text-gray-900 dark:text-white flex items-center gap-1.5">
                <span className={`w-3 h-3 rounded-full ${healthData.workerHealth === 'Healthy' ? 'bg-green-500' : 'bg-red-500 animate-ping'}`} />
                <span>{healthData.workerHealth}</span>
              </p>
              <p className="text-[9px] text-gray-400 font-mono mt-1">Active: {workerStats?.activeWorkers || 0} threads</p>
            </div>

            <div className="border-2 border-black bg-white dark:bg-zinc-900 p-4 rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              <h4 className="text-[10px] font-mono font-bold text-gray-500 uppercase">Webhook Integrations</h4>
              <p className="text-lg font-black mt-1 text-gray-900 dark:text-white flex items-center gap-1.5">
                <span className={`w-3 h-3 rounded-full ${healthData.webhookStatus === 'Active' ? 'bg-green-500' : 'bg-red-500 animate-pulse'}`} />
                <span>{healthData.webhookStatus}</span>
              </p>
              <p className="text-[9px] text-gray-400 font-mono mt-1">Secure TLS handshake</p>
            </div>

            <div className="border-2 border-black bg-white dark:bg-zinc-900 p-4 rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              <h4 className="text-[10px] font-mono font-bold text-gray-500 uppercase">Cache Performance</h4>
              <p className="text-lg font-black mt-1 text-gray-900 dark:text-white flex items-center gap-1.5">
                <span className={`w-3 h-3 rounded-full ${healthData.cacheHealth === 'Healthy' ? 'bg-green-500' : 'bg-red-500 animate-ping'}`} />
                <span>{healthData.cacheHealth || 'Healthy'}</span>
              </p>
              <p className="text-[9px] text-gray-400 font-mono mt-1">Hit Rate: {healthData.avgCacheHitRate || '94%'}</p>
            </div>

          </div>

          {/* Recharts Platform Health Visualizations Dashboard */}
          {healthData?.history && healthData.history.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              
              {/* Chart 1: API Ingress Latency */}
              <div className="border-[3px] border-black dark:border-white bg-white dark:bg-zinc-900 p-5 rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] flex flex-col">
                <div className="mb-4">
                  <h3 className="text-xs font-mono font-bold text-gray-500 dark:text-zinc-400 uppercase">API Ingress Latency</h3>
                  <p className="text-sm font-black text-gray-900 dark:text-white mt-0.5">Real-time Request Response Times</p>
                </div>
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={healthData.history} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                      <defs>
                        <linearGradient id="latencyGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.4}/>
                          <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#27272a" opacity={0.15} />
                      <XAxis dataKey="time" stroke="#71717a" fontSize={9} />
                      <YAxis stroke="#71717a" fontSize={9} unit="ms" />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#18181b', 
                          borderColor: '#000000', 
                          borderWidth: '2px',
                          borderRadius: '8px',
                          fontFamily: 'monospace',
                          fontSize: '11px',
                          color: '#ffffff'
                        }} 
                      />
                      <Area type="monotone" dataKey="latency" stroke="#2563EB" strokeWidth={2.5} fillOpacity={1} fill="url(#latencyGrad)" name="Latency" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-2 text-[10px] font-mono text-zinc-500 border-t border-zinc-100 dark:border-zinc-800 pt-2 flex justify-between">
                  <span>Current: {healthData.avgResponseTime}</span>
                  <span>Limit threshold: 500ms</span>
                </div>
              </div>

              {/* Chart 2: Background Task Queue */}
              <div className="border-[3px] border-black dark:border-white bg-white dark:bg-zinc-900 p-5 rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] flex flex-col">
                <div className="mb-4">
                  <h3 className="text-xs font-mono font-bold text-gray-500 dark:text-zinc-400 uppercase">Background Queue Status</h3>
                  <p className="text-sm font-black text-gray-900 dark:text-white mt-0.5">Active Workers & Pending Lines</p>
                </div>
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={healthData.history} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#27272a" opacity={0.15} />
                      <XAxis dataKey="time" stroke="#71717a" fontSize={9} />
                      <YAxis stroke="#71717a" fontSize={9} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#18181b', 
                          borderColor: '#000000', 
                          borderWidth: '2px',
                          borderRadius: '8px',
                          fontFamily: 'monospace',
                          fontSize: '11px',
                          color: '#ffffff'
                        }} 
                      />
                      <Legend iconSize={8} wrapperStyle={{ fontSize: '9px', fontFamily: 'monospace' }} />
                      <Bar dataKey="queueLength" fill="#F59E0B" name="Queue Size" radius={[2, 2, 0, 0]} />
                      <Bar dataKey="requests" fill="#8B5CF6" name="Total Ingress" radius={[2, 2, 0, 0]} opacity={0.7} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-2 text-[10px] font-mono text-zinc-500 border-t border-zinc-100 dark:border-zinc-800 pt-2 flex justify-between">
                  <span>Queued: {healthData.notificationQueue}</span>
                  <span>Threads max: 16</span>
                </div>
              </div>

              {/* Chart 3: Database Connection Health */}
              <div className="border-[3px] border-black dark:border-white bg-white dark:bg-zinc-900 p-5 rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] flex flex-col">
                <div className="mb-4">
                  <h3 className="text-xs font-mono font-bold text-gray-500 dark:text-zinc-400 uppercase">Database Connection Health</h3>
                  <p className="text-sm font-black text-gray-900 dark:text-white mt-0.5">Firestore Handshake Index %</p>
                </div>
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={healthData.history} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#27272a" opacity={0.15} />
                      <XAxis dataKey="time" stroke="#71717a" fontSize={9} />
                      <YAxis domain={[0, 100]} stroke="#71717a" fontSize={9} unit="%" />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#18181b', 
                          borderColor: '#000000', 
                          borderWidth: '2px',
                          borderRadius: '8px',
                          fontFamily: 'monospace',
                          fontSize: '11px',
                          color: '#ffffff'
                        }} 
                      />
                      <Line type="monotone" dataKey="dbHealth" stroke="#10B981" strokeWidth={3} activeDot={{ r: 6 }} name="Health %" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-2 text-[10px] font-mono text-zinc-500 border-t border-zinc-100 dark:border-zinc-800 pt-2 flex justify-between">
                  <span>State: {healthData.databaseHealth}</span>
                  <span>Target: 100% SLA</span>
                </div>
              </div>

              {/* Chart 4: Cache Performance */}
              <div className="border-[3px] border-black dark:border-white bg-white dark:bg-zinc-900 p-5 rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] flex flex-col">
                <div className="mb-4">
                  <h3 className="text-xs font-mono font-bold text-gray-500 dark:text-zinc-400 uppercase">Cache Performance</h3>
                  <p className="text-sm font-black text-gray-900 dark:text-white mt-0.5">Hit Rate & Response Latency</p>
                </div>
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={healthData.history} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#27272a" opacity={0.15} />
                      <XAxis dataKey="time" stroke="#71717a" fontSize={9} />
                      <YAxis stroke="#71717a" fontSize={9} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#18181b', 
                          borderColor: '#000000', 
                          borderWidth: '2px',
                          borderRadius: '8px',
                          fontFamily: 'monospace',
                          fontSize: '11px',
                          color: '#ffffff'
                        }} 
                      />
                      <Legend iconSize={8} wrapperStyle={{ fontSize: '9px', fontFamily: 'monospace' }} />
                      <Line type="monotone" dataKey="cacheHitRate" stroke="#EC4899" strokeWidth={2.5} name="Hit Rate %" />
                      <Line type="monotone" dataKey="cacheLatency" stroke="#06B6D4" strokeWidth={2} name="Latency (ms)" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-2 text-[10px] font-mono text-zinc-500 border-t border-zinc-100 dark:border-zinc-800 pt-2 flex justify-between">
                  <span>Avg Hit Rate: {healthData.avgCacheHitRate || '94%'}</span>
                  <span>Optimal: &gt;90%</span>
                </div>
              </div>

            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Queue worker logs & tasks panel */}
            <div className="lg:col-span-2 border-[3px] border-black dark:border-white bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]">
              <h3 className="text-base font-black border-b-2 border-zinc-100 dark:border-zinc-800 pb-3 flex items-center justify-between">
                <span>🐳 Task Queue Runner Diagnostics</span>
                <span className="text-xs font-mono font-black text-indigo-500 bg-indigo-50 dark:bg-indigo-950 px-2 py-0.5 rounded">
                  {queueJobs.length} Tasks
                </span>
              </h3>

              {/* Server CPU and Memory bars */}
              {workerStats && (
                <div className="grid grid-cols-2 gap-4 mt-4 p-3 border border-zinc-200 dark:border-zinc-800 rounded-xl bg-zinc-50/50 dark:bg-zinc-950/35">
                  <div>
                    <div className="flex justify-between items-center text-[10px] font-mono font-bold text-gray-500 mb-1">
                      <span>Server CPU Load</span>
                      <span>{workerStats.cpuLoad}%</span>
                    </div>
                    <div className="h-2 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                      <div className="h-full bg-[#0F3D91] dark:bg-indigo-500 rounded-full transition-all duration-300" style={{ width: `${workerStats.cpuLoad}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center text-[10px] font-mono font-bold text-gray-500 mb-1">
                      <span>Memory Allocation</span>
                      <span>{workerStats.memoryUsage}%</span>
                    </div>
                    <div className="h-2 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                      <div className="h-full bg-green-500 rounded-full transition-all duration-300" style={{ width: `${workerStats.memoryUsage}%` }} />
                    </div>
                  </div>
                </div>
              )}

              {/* Active Jobs Queue */}
              <div className="mt-4 space-y-3 max-h-[300px] overflow-y-auto pr-1">
                {queueJobs.length === 0 ? (
                  <div className="p-8 text-center text-xs text-gray-400 italic">
                    Task queue empty. Dispatched jobs will be logged in real-time here.
                  </div>
                ) : (
                  [...queueJobs].reverse().map(job => (
                    <div key={job.id} className="border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 text-xs space-y-2">
                      <div className="flex justify-between items-center">
                        <div>
                          <span className="font-bold uppercase font-mono bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded mr-2 text-[10px]">
                            {job.type}
                          </span>
                          <span className="font-mono text-zinc-400 text-[10px]">{job.id}</span>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                          job.status === 'completed'
                            ? 'bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-400'
                            : job.status === 'running'
                            ? 'bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400 animate-pulse'
                            : job.status === 'failed'
                            ? 'bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400'
                            : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-850 dark:text-zinc-400'
                        }`}>
                          {job.status}
                        </span>
                      </div>

                      {job.status === 'running' && (
                        <div>
                          <div className="flex justify-between text-[10px] font-mono text-gray-500 mb-1">
                            <span>Processing execution steps...</span>
                            <span>{job.progress}%</span>
                          </div>
                          <div className="h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                            <div className="h-full bg-blue-500 rounded-full transition-all" style={{ width: `${job.progress}%` }} />
                          </div>
                        </div>
                      )}

                      {/* Log Console Drawer */}
                      {job.logs && job.logs.length > 0 && (
                        <div className="bg-[#1E1E1E] text-[#9CDCFE] p-2.5 rounded-lg font-mono text-[10px] max-h-[100px] overflow-y-auto leading-normal">
                          {job.logs.map((l: string, i: number) => (
                            <div key={i} className="truncate">{l}</div>
                          ))}
                        </div>
                      )}

                      {job.status === 'pending' && (
                        <div className="flex justify-end">
                          <button
                            onClick={() => handleCancelJob(job.id)}
                            className="text-red-500 font-bold flex items-center gap-1 hover:underline cursor-pointer"
                          >
                            <StopCircle className="w-3.5 h-3.5" />
                            <span>Cancel Task</span>
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Dynamic System Terminal Logs */}
            <div className="border-[3px] border-black dark:border-white bg-[#111] text-[#00FF00] p-6 rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] flex flex-col h-[520px]">
              <div className="flex justify-between items-center border-b border-[#333] pb-3 mb-4">
                <h3 className="text-xs font-mono font-extrabold tracking-tight text-white uppercase flex items-center gap-2">
                  <Terminal className="w-4 h-4 animate-pulse text-green-400" />
                  <span>Interactive Server Console Log</span>
                </h3>
                <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-ping" />
              </div>

              <div className="flex-1 font-mono text-[10px] space-y-2 overflow-y-auto pr-1">
                {healthData.systemLogs && healthData.systemLogs.length === 0 ? (
                  <div className="text-zinc-500 italic">No console logs recorded in buffer.</div>
                ) : (
                  healthData.systemLogs.map((log, idx) => (
                    <div key={idx} className="leading-relaxed border-b border-[#222] pb-1">
                      <span className="text-zinc-600">[{new Date(log.timestamp).toLocaleTimeString()}]</span>{' '}
                      <span className={`font-black ${
                        log.level === 'ERROR' ? 'text-red-500' : log.level === 'WARNING' ? 'text-amber-500' : 'text-[#888]'
                      }`}>
                        [{log.level}]
                      </span>{' '}
                      <span className="text-indigo-400">[{log.service}]</span>:{' '}
                      <span className="text-zinc-300">{log.message}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

          {/* Slow queries lists */}
          {healthData.slowQueries && healthData.slowQueries.length > 0 && (
            <div className="border-2 border-black bg-red-100/10 border-red-500 p-4 rounded-xl">
              <h4 className="text-xs font-mono font-bold text-red-500 flex items-center gap-2 uppercase">
                <AlertTriangle className="w-4 h-4 animate-bounce" />
                <span>Active Performance Alert: SQL Query Latencies Exceeding 1.5s Threshold</span>
              </h4>
              <div className="mt-2 divide-y divide-red-200/40 text-xs font-mono">
                {healthData.slowQueries.map((sq, i) => (
                  <div key={i} className="py-2 flex justify-between gap-4">
                    <span className="text-zinc-400">{sq.query}</span>
                    <span className="text-red-500 font-bold">{sq.duration}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
}
