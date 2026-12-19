import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Play, FileCode, CheckCircle, AlertTriangle, Cpu, Terminal, 
  Layers, Lock, Database, ArrowRight, BookOpen, Sparkles, Check
} from 'lucide-react';

interface DeveloperDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function DeveloperDrawer({ isOpen, onClose }: DeveloperDrawerProps) {
  const [activeTab, setActiveTab] = useState<'sandbox' | 'architecture' | 'database'>('sandbox');
  
  // Sandbox State
  const [selectedEndpoint, setSelectedEndpoint] = useState<string>('/api/gemini/website-audit');
  const [sandboxPayload, setSandboxPayload] = useState<string>('{\n  "url": "https://superbakeries.ae"\n}');
  const [apiResponse, setApiResponse] = useState<any>(null);
  const [apiLoading, setApiLoading] = useState<boolean>(false);
  const [apiStatus, setApiStatus] = useState<number | null>(null);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const handleCopyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedText(id);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const handleRunSandbox = async () => {
    setApiLoading(true);
    setApiResponse(null);
    setApiStatus(null);
    try {
      let parsedPayload = {};
      try {
        parsedPayload = JSON.parse(sandboxPayload);
      } catch (err) {
        setApiResponse({ error: "Invalid JSON format in Request Payload." });
        setApiStatus(400);
        setApiLoading(false);
        return;
      }

      const res = await fetch(selectedEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(parsedPayload)
      });

      setApiStatus(res.status);
      const data = await res.json();
      setApiResponse(data);
    } catch (error: any) {
      setApiResponse({ error: "Network Error: Is the dev server running?", message: error.message });
      setApiStatus(500);
    } finally {
      setApiLoading(false);
    }
  };

  const handleSelectPreset = (endpoint: string) => {
    setSelectedEndpoint(endpoint);
    if (endpoint === '/api/gemini/website-audit') {
      setSandboxPayload('{\n  "url": "https://superbakeries.ae"\n}');
    } else if (endpoint === '/api/gemini/chat') {
      setSandboxPayload('{\n  "message": "Write a short cold email for an executive at a real estate firm in Dubai.",\n  "context": {\n    "company": "Dubai Prestige Homes",\n    "contactPerson": "Tariq Al-Mansoor",\n    "industry": "Real Estate",\n    "city": "Dubai",\n    "country": "United Arab Emirates"\n  }\n}');
    } else if (endpoint === '/api/gemini/opportunity') {
      setSandboxPayload('{\n  "business": {\n    "name": "Quick Ship Logistics",\n    "rating": 3.7,\n    "reviewsCount": 18,\n    "country": "United States",\n    "city": "Boston",\n    "industry": "Logistics"\n  }\n}');
    }
  };

  const codeSnippets = {
    expressController: `// server.ts - Example of a real-life Express database API endpoint
import express from 'express';
// Import your ORM or database clients here
// import { db } from './db';
// import { leads } from './db/schema';

const app = express();
app.use(express.json());

// API route to get all CRM leads from database
app.get('/api/leads', async (req, res) => {
  try {
    // 1. Fetching from real database instead of local state:
    // const allLeads = await db.select().from(leads).orderBy(leads.createdAt);
    
    // 2. Return real database rows:
    // res.json(allLeads);
    
    res.json({ message: "In real life, this fetches directly from PostgreSQL or Firestore." });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch CRM records" });
  }
});

// API route to save a newly discovered lead to database
app.post('/api/leads', async (req, res) => {
  try {
    const newLeadData = req.body;
    
    // 1. In real life, validate input keys & sanitize
    // 2. Store row securely:
    // const inserted = await db.insert(leads).values(newLeadData).returning();
    
    res.status(201).json({ success: true, lead: newLeadData });
  } catch (error) {
    res.status(400).json({ error: "Database transaction failed" });
  }
});`,
    reactIntegration: `// src/components/MyComponent.tsx - How client-side fetches from the Express backend
import React, { useState, useEffect } from 'react';

export function LeadTracker() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch live API data from Express when component mounts
    fetch('/api/leads')
      .then(res => res.json())
      .then(data => {
        setLeads(data);
        setLoading(false);
      })
      .catch(err => console.error("Error connecting to real API:", err));
  }, []);

  return (
    <div className="p-4 border-[3px] border-black rounded-2xl bg-white">
      <h3 className="font-bold">Real-time Connected Leads ({leads.length})</h3>
      {/* Map leads array here... */}
    </div>
  );
}`
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black z-50 cursor-pointer"
          />

          {/* Sliding Offcanvas Drawer panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 20, stiffness: 120 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-2xl bg-white border-l-[4px] border-black shadow-[-8px_0px_0px_0px_rgba(0,0,0,1)] z-50 flex flex-col overflow-hidden"
          >
            {/* Header block with solid black bottom boundary */}
            <div className="bg-[#EAF4FF] border-b-[3px] border-black p-6 flex justify-between items-start relative">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 border border-black bg-[#0F3D91] text-white px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase">
                  🔌 Fullstack Environment Console
                </div>
                <h2 className="text-xl font-extrabold text-[#0F3D91] flex items-center gap-2">
                  <Terminal className="w-5 h-5" /> API Sandbox & Developer Hub
                </h2>
                <p className="text-xs font-semibold text-gray-600">
                  Inspect the live Node.js / Express backend server, run real-time endpoint sandbox tests, and explore real-life database wiring templates.
                </p>
              </div>
              <button
                onClick={onClose}
                className="border-[2px] border-black bg-white hover:bg-gray-100 p-2 rounded-xl transition-all cursor-pointer"
                aria-label="Close panel"
              >
                <X className="w-4 h-4 text-black" />
              </button>
            </div>

            {/* Quick Navigation Tabs inside Drawer */}
            <div className="flex border-b-[3px] border-black bg-gray-50 p-2 gap-2">
              <button
                onClick={() => setActiveTab('sandbox')}
                className={`flex-1 py-2 rounded-xl font-bold text-xs border-[2px] transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  activeTab === 'sandbox' 
                    ? 'bg-[#0F3D91] text-white border-black' 
                    : 'bg-white text-black border-transparent hover:bg-gray-100'
                }`}
              >
                <Cpu className="w-3.5 h-3.5" /> Interactive Sandbox
              </button>
              <button
                onClick={() => setActiveTab('architecture')}
                className={`flex-1 py-2 rounded-xl font-bold text-xs border-[2px] transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  activeTab === 'architecture' 
                    ? 'bg-[#0F3D91] text-white border-black' 
                    : 'bg-white text-black border-transparent hover:bg-gray-100'
                }`}
              >
                <Layers className="w-3.5 h-3.5" /> Express Architecture
              </button>
              <button
                onClick={() => setActiveTab('database')}
                className={`flex-1 py-2 rounded-xl font-bold text-xs border-[2px] transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  activeTab === 'database' 
                    ? 'bg-[#0F3D91] text-white border-black' 
                    : 'bg-white text-black border-transparent hover:bg-gray-100'
                }`}
              >
                <Database className="w-3.5 h-3.5" /> Real-Life Database
              </button>
            </div>

            {/* Scrollable Main Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">

              {activeTab === 'sandbox' && (
                <div className="space-y-6">
                  
                  {/* Explanation card */}
                  <div className="border-[2px] border-black p-4 rounded-2xl bg-[#EAF4FF] text-xs font-semibold text-[#0F3D91] space-y-2">
                    <p className="flex items-center gap-1.5 font-bold">
                      <Sparkles className="w-4 h-4 text-yellow-500 fill-current" />
                      Live Endpoint Tester
                    </p>
                    <p className="text-gray-700 leading-relaxed">
                      Your app is a **fullstack container**! The React front-end talks directly to the Express server inside <code className="bg-white px-1 py-0.5 rounded border border-gray-300 font-mono">server.ts</code>. You can click on the presets below to load template payloads, modify them, and trigger real fetch requests to the local Node backend API!
                    </p>
                  </div>

                  {/* Endpoints checklist */}
                  <div className="space-y-2.5">
                    <label className="block text-xs font-bold uppercase font-mono text-gray-500">
                      1. Select API Endpoint to test
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                      <button
                        onClick={() => handleSelectPreset('/api/gemini/website-audit')}
                        className={`p-3 text-left border-[2px] border-black rounded-xl cursor-pointer transition-all ${
                          selectedEndpoint === '/api/gemini/website-audit'
                            ? 'bg-[#0F3D91]/10 border-[#0F3D91] shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                            : 'bg-white hover:bg-gray-50'
                        }`}
                      >
                        <span className="block text-[10px] font-mono font-extrabold text-[#0F3D91]">POST</span>
                        <span className="block text-[11px] font-bold font-mono text-black truncate">/api/gemini/website-audit</span>
                        <span className="block text-[9px] text-gray-500">Website Audit & SEO Suggestions</span>
                      </button>

                      <button
                        onClick={() => handleSelectPreset('/api/gemini/chat')}
                        className={`p-3 text-left border-[2px] border-black rounded-xl cursor-pointer transition-all ${
                          selectedEndpoint === '/api/gemini/chat'
                            ? 'bg-[#0F3D91]/10 border-[#0F3D91] shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                            : 'bg-white hover:bg-gray-50'
                        }`}
                      >
                        <span className="block text-[10px] font-mono font-extrabold text-[#0F3D91]">POST</span>
                        <span className="block text-[11px] font-bold font-mono text-black truncate">/api/gemini/chat</span>
                        <span className="block text-[9px] text-gray-500">Sales AI Chat Coach</span>
                      </button>

                      <button
                        onClick={() => handleSelectPreset('/api/gemini/opportunity')}
                        className={`p-3 text-left border-[2px] border-black rounded-xl cursor-pointer transition-all ${
                          selectedEndpoint === '/api/gemini/opportunity'
                            ? 'bg-[#0F3D91]/10 border-[#0F3D91] shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                            : 'bg-white hover:bg-gray-50'
                        }`}
                      >
                        <span className="block text-[10px] font-mono font-extrabold text-[#0F3D91]">POST</span>
                        <span className="block text-[11px] font-bold font-mono text-black truncate">/api/gemini/opportunity</span>
                        <span className="block text-[9px] text-gray-500">AI Scoring Heuristics</span>
                      </button>
                    </div>
                  </div>

                  {/* Request Payload */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <label className="font-bold uppercase font-mono text-gray-500">
                        2. JSON Request Body (Payload)
                      </label>
                      <span className="text-[10px] text-gray-400 font-mono">editable values</span>
                    </div>
                    <textarea
                      value={sandboxPayload}
                      onChange={(e) => setSandboxPayload(e.target.value)}
                      rows={5}
                      className="w-full border-[2px] border-black rounded-xl p-3 font-mono text-xs bg-gray-50 text-black focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#0F3D91]/20"
                    />
                  </div>

                  {/* Submit Trigger Action Button */}
                  <button
                    onClick={handleRunSandbox}
                    disabled={apiLoading}
                    className="w-full border-[2px] border-black bg-[#0F3D91] hover:bg-[#0c3175] text-white py-3 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
                  >
                    <Play className="w-4 h-4 text-green-400 fill-current" />
                    {apiLoading ? 'Executing request on Express server...' : 'Execute API Endpoint Request'}
                  </button>

                  {/* Response visualizer */}
                  {(apiResponse || apiLoading) && (
                    <div className="space-y-2 border-[2px] border-black rounded-xl overflow-hidden">
                      <div className="bg-black text-white p-3 flex justify-between items-center text-xs font-mono font-bold">
                        <span className="flex items-center gap-1.5">
                          <Terminal className="w-3.5 h-3.5 text-green-400" />
                          Live Server Response Code-Block
                        </span>
                        {apiStatus && (
                          <span className={`px-2 py-0.5 rounded font-mono text-[10px] ${
                            apiStatus === 200 ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
                          }`}>
                            HTTP {apiStatus} {apiStatus === 200 ? 'OK' : 'ERROR'}
                          </span>
                        )}
                      </div>
                      
                      <div className="bg-gray-900 p-4 font-mono text-[11px] text-green-400 overflow-x-auto max-h-[250px] leading-relaxed">
                        {apiLoading ? (
                          <div className="flex items-center gap-2 animate-pulse">
                            <span className="w-2 h-2 rounded-full bg-green-400 animate-ping"></span>
                            <span>CURL {selectedEndpoint} in progress... awaiting response stream from Express backend.</span>
                          </div>
                        ) : (
                          <pre>{JSON.stringify(apiResponse, null, 2)}</pre>
                        )}
                      </div>
                    </div>
                  )}

                </div>
              )}

              {activeTab === 'architecture' && (
                <div className="space-y-6 text-sm font-semibold text-gray-700 leading-relaxed">
                  
                  <div className="space-y-2">
                    <h3 className="text-base font-extrabold text-black flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-[#0F3D91]" />
                      Where do real life API connections go?
                    </h3>
                    <p>
                      In modern fullstack applications, APIs are split into the **Backend API routes** (which have secure server access to databases and external SDK keys) and **Frontend API clients** (which make fetch calls to update React states).
                    </p>
                  </div>

                  {/* Key pillars list */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    <div className="border-[2px] border-black p-4 rounded-xl bg-white space-y-2">
                      <div className="flex items-center gap-1.5 text-black font-extrabold">
                        <Lock className="w-4 h-4 text-[#0F3D91]" />
                        1. Server Secret Management
                      </div>
                      <p className="text-xs text-gray-600 leading-normal">
                        All third-party tokens (like <code className="bg-gray-100 px-1 py-0.5 rounded font-mono">GEMINI_API_KEY</code>) must live in the server's <code className="bg-gray-100 px-1 py-0.5 rounded font-mono">.env</code> file. Express accesses this via <code className="bg-gray-100 px-1 py-0.5 rounded font-mono">process.env</code> securely so that browser inspectors can never intercept keys!
                      </p>
                    </div>

                    <div className="border-[2px] border-black p-4 rounded-xl bg-white space-y-2">
                      <div className="flex items-center gap-1.5 text-black font-extrabold">
                        <ArrowRight className="w-4 h-4 text-[#0F3D91]" />
                        2. Express API Routes
                      </div>
                      <p className="text-xs text-gray-600 leading-normal">
                        Your server handles dynamic requests in <code className="bg-gray-100 px-1 py-0.5 rounded font-mono">server.ts</code>. This file is executed directly using Node/tsx, letting you mount middleware like rate limiters, auth guards, or CORS.
                      </p>
                    </div>

                  </div>

                  {/* Development architecture flow */}
                  <div className="border-[2px] border-black p-5 rounded-2xl bg-gray-50 space-y-3">
                    <h4 className="font-extrabold text-black text-xs uppercase font-mono tracking-wider">
                      🔄 The Dev to Prod Ingress Flow
                    </h4>
                    
                    <div className="space-y-2 text-xs font-mono">
                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-black text-white text-[10px] flex items-center justify-center font-bold">1</span>
                        <div>
                          <p className="font-extrabold text-black">React Frontend Action Triggered</p>
                          <p className="text-gray-500 font-medium">User interacts, trigger: <code className="bg-white px-1 py-0.5 border">fetch('/api/gemini/chat')</code></p>
                        </div>
                      </div>

                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-black text-white text-[10px] flex items-center justify-center font-bold">2</span>
                        <div>
                          <p className="font-extrabold text-black">Vite/Express Proxy Layer Router</p>
                          <p className="text-gray-500 font-medium">Under Dev mode, Vite proxies <code className="bg-white px-1 py-0.5 border">/api/*</code> requests directly to port 3000 where our backend listens.</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-black text-white text-[10px] flex items-center justify-center font-bold">3</span>
                        <div>
                          <p className="font-extrabold text-black">Express executes secure API calls</p>
                          <p className="text-gray-500 font-medium">Node connects to PostgreSQL or Gemini API using stored private keys, returns JSON payload results safely.</p>
                        </div>
                      </div>
                    </div>

                  </div>

                </div>
              )}

              {activeTab === 'database' && (
                <div className="space-y-6">
                  
                  <div className="space-y-2">
                    <h3 className="text-base font-extrabold text-black flex items-center gap-1.5">
                      <Database className="w-4 h-4 text-[#0F3D91]" />
                      Wiring CRM States to a Persistent Database
                    </h3>
                    <p className="text-sm text-gray-600">
                      Right now, your leads and workspace configurations are stored in React memory states (<code className="bg-gray-100 px-1 rounded border font-mono text-xs">useState</code>). If you refresh, they reset. Here is how you write real database code in Express and fetch it in React.
                    </p>
                  </div>

                  {/* Code snippet 1: backend */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold uppercase font-mono text-gray-500">
                        1. Backend (Express + Drizzle PostgreSQL / Firestore)
                      </span>
                      <button
                        onClick={() => handleCopyCode(codeSnippets.expressController, 'express')}
                        className="text-xs font-bold font-mono text-[#0F3D91] border border-[#0F3D91] hover:bg-[#0F3D91]/10 px-2.5 py-1 rounded-xl flex items-center gap-1 cursor-pointer transition-all"
                      >
                        {copiedText === 'express' ? <Check className="w-3 h-3 text-green-600" /> : <FileCode className="w-3 h-3" />}
                        {copiedText === 'express' ? 'Copied!' : 'Copy Code'}
                      </button>
                    </div>
                    <div className="border-[2px] border-black rounded-xl overflow-hidden">
                      <div className="bg-gray-900 p-4 font-mono text-[10.5px] text-gray-300 overflow-x-auto max-h-[250px] leading-relaxed">
                        <pre>{codeSnippets.expressController}</pre>
                      </div>
                    </div>
                  </div>

                  {/* Code snippet 2: frontend */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold uppercase font-mono text-gray-500">
                        2. Frontend Integration (React Fetch Hook)
                      </span>
                      <button
                        onClick={() => handleCopyCode(codeSnippets.reactIntegration, 'react')}
                        className="text-xs font-bold font-mono text-[#0F3D91] border border-[#0F3D91] hover:bg-[#0F3D91]/10 px-2.5 py-1 rounded-xl flex items-center gap-1 cursor-pointer transition-all"
                      >
                        {copiedText === 'react' ? <Check className="w-3 h-3 text-green-600" /> : <FileCode className="w-3 h-3" />}
                        {copiedText === 'react' ? 'Copied!' : 'Copy Code'}
                      </button>
                    </div>
                    <div className="border-[2px] border-black rounded-xl overflow-hidden">
                      <div className="bg-gray-900 p-4 font-mono text-[10.5px] text-gray-300 overflow-x-auto max-h-[250px] leading-relaxed">
                        <pre>{codeSnippets.reactIntegration}</pre>
                      </div>
                    </div>
                  </div>

                </div>
              )}

            </div>

            {/* Footer block of Drawer */}
            <div className="bg-gray-50 border-t-[3px] border-black p-5 flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="text-xs text-gray-500 font-mono font-bold">
                Status: <span className="text-green-600 animate-pulse">● EXPRESS_PORT_3000_ONLINE</span>
              </div>
              <button
                onClick={onClose}
                className="w-full md:w-auto border-[2px] border-black bg-black text-white px-6 py-2 rounded-xl text-xs font-bold hover:bg-gray-800 transition-colors cursor-pointer"
              >
                Dismiss Console
              </button>
            </div>

          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
