import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  countriesData, citiesData, servicesData, mockBusinesses, defaultLeadsCRM 
} from './data';
import { 
  CountryIntelligence, CityIntelligence, ServiceIntelligence, 
  BusinessItem, LeadCRM, Watchlist, AuditResult, AssignmentRule,
  UserMemory
} from './types';

// Firebase Integrations
import { 
  auth, 
  signInWithGoogle, 
  logoutUser, 
  onAuthStateChanged, 
  User, 
  db 
} from './lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

// Components
import DashboardView from './components/DashboardView';
import MarketIntelligence from './components/MarketIntelligence';
import DiscoveryView from './components/DiscoveryView';
import CRMView from './components/CRMView';
import WebsiteAuditView from './components/WebsiteAuditView';
import AIBrowserAgentView from './components/AIBrowserAgentView';
import OpenOutreachView from './components/OpenOutreachView';
import AICompanionView from './components/AICompanionView';
import OutreachAndProposals from './components/OutreachAndProposals';
import ReportsAndWatchlists from './components/ReportsAndWatchlists';
import SettingsView from './components/SettingsView';
import DeveloperDrawer from './components/DeveloperDrawer';
import GlobalSearch from './components/GlobalSearch';
import AdminConsole from './components/AdminConsole';
import ProactiveFollowUp from './components/ProactiveFollowUp';
import FocusTrap from './components/FocusTrap';
import ThreeGlobalHubView from './components/ThreeGlobalHubView';
import GeminiLiveVoiceModal from './components/GeminiLiveVoiceModal';

// Offline & Health Managers
import { OfflineDatabaseManager } from './lib/offlineDb';
import { PlatformHealthMonitor, HealthStatus } from './lib/healthMonitor';
import { OfflineDataManager } from './lib/OfflineDataManager';

// Heuristics and Calculations
import { calculateAIOpportunityScore, verifyEmailCheck, resolveLeadCoordinates } from './lib/leadCalculations';

// Icons
import { 
  LayoutDashboard, Globe, Search, Users, Cpu, Bot, 
  Mail, BarChart3, Settings, ShieldCheck, Clock, Sun, Moon,
  X, Sparkles, MessageSquare, LogIn, LogOut, Database, Mic, Download,
  Compass, Box, Radio, PhoneCall
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isDevDrawerOpen, setIsDevDrawerOpen] = useState<boolean>(false);
  const [isAssistantDrawerOpen, setIsAssistantDrawerOpen] = useState<boolean>(false);
  const [isAssistantListening, setIsAssistantListening] = useState<boolean>(false);
  const [isGlobalVoiceModalOpen, setIsGlobalVoiceModalOpen] = useState<boolean>(false);

  // Connection Health and Real-time Browser Companion State
  const [healthStatus, setHealthStatus] = useState<HealthStatus>({
    isOnline: true,
    latencyMs: 0,
    mode: 'cloud-sync',
    lastChecked: new Date().toISOString()
  });
  const [companionIncoming, setCompanionIncoming] = useState<any | null>(null);

  // Global Theme Mode State
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('leadttiva_theme') === 'dark';
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('leadttiva_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('leadttiva_theme', 'light');
    }
  }, [isDarkMode]);

  // Global keydown listener to close all drawers on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsAssistantDrawerOpen(false);
        setIsDevDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Lock main body window scroll while the AI Assistant drawer is open
  useEffect(() => {
    if (isAssistantDrawerOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isAssistantDrawerOpen]);

  // Initialize IndexedDB, Firestore Health Monitor, and Real-time Browser Scraper SSE/postMessage listeners
  useEffect(() => {
    // 1. Initialize IndexedDB database
    OfflineDatabaseManager.init()
      .then(() => {
        console.log('[System] Offline IndexedDB store initialized.');
      })
      .catch((err) => console.error('[Error] IndexedDB initialization failed:', err));

    // 2. Subscribe to Firestore connectivity health monitor
    const unsubscribeHealth = PlatformHealthMonitor.subscribe((status) => {
      setHealthStatus(status);
    });

    // 3. Establish Real-time Server-Sent Events (SSE) channel for browser companion
    const sse = new EventSource('/api/companion/stream');
    sse.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data);
        if (parsed && parsed.payload) {
          console.log('[Companion Stream Alert] Scraped listing received:', parsed);
          setCompanionIncoming(parsed);
        }
      } catch (err) {
        console.error('Failed to parse SSE scraper message:', err);
      }
    };

    // 4. Setup postMessage iframe / window sandbox backup listener
    const handlePostMessage = (event: MessageEvent) => {
      if (event.data && event.data.source === 'leadttiva-companion') {
        const payload = event.data.data;
        if (payload && payload.payload) {
          console.log('[Companion postMessage Alert] Scraped payload received:', payload);
          setCompanionIncoming(payload);
        }
      }
    };
    window.addEventListener('message', handlePostMessage);

    return () => {
      unsubscribeHealth();
      sse.close();
      window.removeEventListener('message', handlePostMessage);
    };
  }, []);

  // Shared state: CRM Leads
  const [leads, setLeads] = useState<LeadCRM[]>([]);
  
  // Shared state: Watchlists
  const [watchlist, setWatchlist] = useState<Watchlist>({
    countries: ['are', 'sgp'],
    cities: ['dxb'],
    industries: [],
    businesses: [],
    services: ['ai_automation']
  });

  // Focused lead context across CRM & Chat Assistant
  const [selectedLead, setSelectedLead] = useState<LeadCRM | null>(null);

  // Shared state: Business Directory (Discovery)
  const [businesses, setBusinesses] = useState<BusinessItem[]>([]);

  // Shared state: User Memory for AI Personalization
  const [userMemory, setUserMemory] = useState<UserMemory>(() => {
    const saved = localStorage.getItem('leadttiva_user_memory');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Error loading user memory from localStorage:', e);
      }
    }
    return {
      preferredTone: 'Persuasive',
      frequentlyTargetedIndustries: ['Real Estate', 'Logistics'],
      proposalFormattingStyle: 'Problem-Solution Centric',
      pricingStrategy: 'Premium Value-Based',
      frequentCountries: ['United Arab Emirates', 'United States'],
      lastUpdated: new Date().toISOString()
    };
  });

  useEffect(() => {
    localStorage.setItem('leadttiva_user_memory', JSON.stringify(userMemory));
  }, [userMemory]);

  // Shared state: Lead Assignment Rules
  const [assignmentRules, setAssignmentRules] = useState<AssignmentRule[]>(() => {
    const saved = localStorage.getItem('leadttiva_assignment_rules');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Error loading assignment rules:', e);
      }
    }
    return [
      { id: 'rule-1', criteriaType: 'industry', criteriaValue: 'Logistics', assignedUser: 'David Vance' },
      { id: 'rule-2', criteriaType: 'region', criteriaValue: 'United Kingdom', assignedUser: 'Sarah Jenkins' },
      { id: 'rule-3', criteriaType: 'industry', criteriaValue: 'Real Estate', assignedUser: 'Karim Al-Mansoori' }
    ];
  });

  useEffect(() => {
    localStorage.setItem('leadttiva_assignment_rules', JSON.stringify(assignmentRules));
  }, [assignmentRules]);

  const getAssignedUserForLead = (industry: string, country: string) => {
    // Check region rule first
    const regionMatch = assignmentRules.find(r => r.criteriaType === 'region' && r.criteriaValue.toLowerCase() === country.toLowerCase());
    if (regionMatch) return regionMatch.assignedUser;

    // Check industry rule second
    const industryMatch = assignmentRules.find(r => r.criteriaType === 'industry' && r.criteriaValue.toLowerCase() === industry.toLowerCase());
    if (industryMatch) return industryMatch.assignedUser;

    return user?.displayName || 'Tahhir Ibraheem'; // fallback default
  };

  // Firebase Authentication & Firestore Data Sync State
  const [user, setUser] = useState<User | null>(null);
  const [isFirebaseSyncing, setIsFirebaseSyncing] = useState<boolean>(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        setIsFirebaseSyncing(true);
        try {
          const docRef = doc(db, 'user_profiles', currentUser.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const data = docSnap.data();
            if (data.leads) setLeads(data.leads);
            if (data.watchlist) setWatchlist(data.watchlist);
            if (data.businesses) setBusinesses(data.businesses);
            if (data.userMemory) setUserMemory(data.userMemory);
          } else {
            // First time login - write current/default data to Firestore
            let seedLeads = leads;
            if (seedLeads.length === 0) {
              const res = await fetch('/api/leads');
              if (res.ok) seedLeads = await res.json();
            }
            let seedBusinesses = businesses;
            if (seedBusinesses.length === 0) {
              const res = await fetch('/api/businesses');
              if (res.ok) seedBusinesses = await res.json();
            }
            await setDoc(docRef, {
              leads: seedLeads.length > 0 ? seedLeads : defaultLeadsCRM,
              watchlist,
              businesses: seedBusinesses.length > 0 ? seedBusinesses : mockBusinesses,
              userMemory,
              updatedAt: new Date().toISOString()
            });
          }
        } catch (err) {
          console.error('Error fetching user data from Firestore on sign-in:', err);
        } finally {
          setIsFirebaseSyncing(false);
        }
      } else {
        // Fallback to local files on logout
        fetchLeads();
        fetchWatchlist();
        fetchBusinesses();
      }
    });
    return unsubscribe;
  }, []);

  // Auto-save changes to Firestore if user is authenticated
  useEffect(() => {
    if (!user) return;
    const saveToFirestore = async () => {
      try {
        const docRef = doc(db, 'user_profiles', user.uid);
        await setDoc(docRef, {
          leads,
          watchlist,
          businesses,
          userMemory,
          updatedAt: new Date().toISOString()
        }, { merge: true });
      } catch (err) {
        console.error('Error auto-saving state to Firestore:', err);
      }
    };
    const timer = setTimeout(saveToFirestore, 1200);
    return () => clearTimeout(timer);
  }, [leads, watchlist, businesses, userMemory, user]);

  // Load persistent data from fullstack API on mount
  useEffect(() => {
    // Initialize WASM SQLite offline data manager
    OfflineDataManager.init().then(() => {
      console.log('WASM SQLite OfflineDataManager initialized successfully.');
    }).catch(err => {
      console.error('Failed to initialize WASM SQLite database fallback:', err);
    });

    fetchLeads();
    fetchWatchlist();
    fetchBusinesses();
  }, []);

  const fetchLeads = async () => {
    try {
      const res = await fetch('/api/leads');
      if (res.ok) {
        const data = await res.json();
        // Enrich leads with standard values if missing
        const enriched = data.map((l: any) => {
          const updated = { ...l };
          if (!updated.emailVerificationStatus) {
            const verification = verifyEmailCheck(updated.email);
            updated.emailVerificationStatus = verification.status;
            updated.emailVerificationConfidence = verification.confidence;
          }
          if (updated.aiOpportunityScore === undefined) {
            updated.aiOpportunityScore = calculateAIOpportunityScore(updated);
          }
          if (updated.latitude === undefined || updated.longitude === undefined) {
            const coords = resolveLeadCoordinates(updated.country, updated.city);
            updated.latitude = coords.lat;
            updated.longitude = coords.lng;
          }
          return updated;
        });
        setLeads(enriched);
        // Sync cache to IndexedDB
        OfflineDatabaseManager.bulkSave('leads', enriched).catch(err => 
          console.error('Failed to sync leads to IndexedDB:', err)
        );

        // Sync cache to SQLite OfflineDataManager
        try {
          enriched.forEach((l: any) => {
            OfflineDataManager.saveLead({
              id: l.id,
              name: l.name,
              title: l.title || '',
              companyName: l.companyName || l.name,
              industry: l.industry || '',
              email: l.email || '',
              phone: l.phone || '',
              status: l.status || '',
              aiOpportunityScore: l.aiOpportunityScore || 85,
              linkedinUrl: l.linkedinUrl || '',
              isEnrolled: l.isEnrolled ? 1 : 0,
              campaignStatus: l.campaignStatus || '',
              country: l.country || '',
              city: l.city || '',
              lastContactDate: l.lastContactDate || '',
              nextAction: l.nextAction || '',
              priority: l.priority || 'Medium',
              revenuePotential: l.revenuePotential || 0,
              notes: Array.isArray(l.notes) ? l.notes.join('\n') : l.notes || '',
              emailVerificationStatus: l.emailVerificationStatus || '',
              emailVerificationConfidence: l.emailVerificationConfidence || 0,
              latitude: l.latitude || 0,
              longitude: l.longitude || 0
            });
          });
        } catch (sqliteErr) {
          console.error('Failed to sync leads to SQLite:', sqliteErr);
        }
      }
    } catch (err) {
      console.warn('[Sync Failover] Fetching leads from server failed. Attempting Offline SQLite & IDB load:', err);
      try {
        const sqliteLeads = OfflineDataManager.getLeads();
        if (sqliteLeads && sqliteLeads.length > 0) {
          console.log('Restored leads from WASM SQLite OfflineDataManager.');
          setLeads(sqliteLeads);
        } else {
          const cachedLeads = await OfflineDatabaseManager.getAll<LeadCRM>('leads');
          if (cachedLeads && cachedLeads.length > 0) {
            setLeads(cachedLeads);
          }
        }
      } catch (idbErr) {
        console.error('Failed to retrieve offline cached leads:', idbErr);
      }
    }
  };

  const fetchWatchlist = async () => {
    try {
      const res = await fetch('/api/watchlist');
      if (res.ok) {
        const data = await res.json();
        setWatchlist(data);
        // Cache to IndexedDB
        OfflineDatabaseManager.save('watchlist', { id: 'current', ...data }).catch(err =>
          console.error('Failed to cache watchlist offline:', err)
        );
      }
    } catch (err) {
      console.warn('[Sync Failover] Fetching watchlist from server failed. Attempting Offline IndexedDB load:', err);
      try {
        const cachedWatchlist = await OfflineDatabaseManager.getOne<any>('watchlist', 'current');
        if (cachedWatchlist) {
          const { id, ...rest } = cachedWatchlist;
          setWatchlist(rest as Watchlist);
        }
      } catch (idbErr) {
        console.error('Failed to retrieve offline cached watchlist:', idbErr);
      }
    }
  };

  const fetchBusinesses = async () => {
    try {
      const res = await fetch('/api/businesses');
      if (res.ok) {
        const data = await res.json();
        setBusinesses(data);
        // Cache to IndexedDB
        OfflineDatabaseManager.bulkSave('businesses', data).catch(err =>
          console.error('Failed to cache businesses offline:', err)
        );
      }
    } catch (err) {
      console.warn('[Sync Failover] Fetching businesses from server failed. Attempting Offline IndexedDB load:', err);
      try {
        const cachedBusinesses = await OfflineDatabaseManager.getAll<BusinessItem>('businesses');
        if (cachedBusinesses && cachedBusinesses.length > 0) {
          setBusinesses(cachedBusinesses);
        }
      } catch (idbErr) {
        console.error('Failed to retrieve offline cached businesses:', idbErr);
      }
    }
  };

  // Toggle watchlist items with full-stack synchronization
  const handleToggleWatchlist = async (type: 'countries' | 'cities' | 'services', id: string) => {
    const list = watchlist[type] || [];
    const exists = list.includes(id);
    const updatedList = exists ? list.filter(item => item !== id) : [...list, id];
    const updatedWatchlist = {
      ...watchlist,
      [type]: updatedList
    };
    setWatchlist(updatedWatchlist);
    try {
      await fetch('/api/watchlist', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedWatchlist)
      });
    } catch (err) {
      console.error('Error saving watchlist:', err);
    }
  };

  // Add Business to CRM Pipeline with full-stack synchronization
  const handleImportToCRM = async (business: BusinessItem) => {
    // Check if already exists in state
    if (leads.some(l => l.company === business.name)) {
      alert(`${business.name} is already present in your active CRM Sales Pipeline!`);
      return;
    }

    const email = business.email || `sales@${business.website.replace(/^(https?:\/\/)?(www\.)?/, '')}`;
    const verification = verifyEmailCheck(email);
    const score = calculateAIOpportunityScore(business);
    const coords = resolveLeadCoordinates(business.country, business.city);

    const newLead: LeadCRM = {
      id: `lead_${Date.now()}`,
      contactPerson: business.phone ? `Point of Contact` : 'General Manager',
      company: business.name,
      email: email,
      phone: business.phone || '+1 (555) 0192',
      website: business.website,
      industry: business.industry,
      country: business.country,
      city: business.city,
      revenuePotential: business.industry === 'Real Estate' ? 35000 : business.industry === 'Logistics' ? 18000 : 12000,
      aiScore: score,
      aiOpportunityScore: score,
      emailVerificationStatus: verification.status,
      emailVerificationConfidence: verification.confidence,
      latitude: business.latitude || coords.lat,
      longitude: business.longitude || coords.lng,
      priority: score >= 85 ? 'High' : 'Medium',
      assignedUser: getAssignedUserForLead(business.industry, business.country),
      status: 'New',
      notes: [
        { id: `note_${Date.now()}`, content: `Lead discovered via Global Business Discovery maps search. Original opportunity audit index of ${score}%.`, date: new Date().toISOString().split('T')[0], author: user?.displayName || 'Tahhir Ibraheem' }
      ],
      tasks: [
        { id: `task_${Date.now()}`, title: 'Run comprehensive technical Website Audit', dueDate: new Date(Date.now() + 48*60*60*1000).toISOString().split('T')[0], completed: false, priority: 'High' }
      ],
      activities: [
        { id: `act_${Date.now()}`, type: 'System', description: 'Lead imported directly from Discovery directories.', date: new Date().toISOString().split('T')[0] }
      ],
      files: [],
      lastContactDate: new Date().toISOString().split('T')[0],
      followUpDate: new Date(Date.now() + 48*60*60*1000).toISOString().split('T')[0]
    };

    // Save locally via IndexedDB first (failover persistence engine)
    try {
      await OfflineDatabaseManager.save('leads', newLead);
    } catch (err) {
      console.error('Failed to store lead in IndexedDB:', err);
    }

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newLead)
      });
      if (res.ok) {
        const data = await res.json();
        setLeads(data);
        alert(`Successfully imported ${business.name} into your active CRM dashboard!`);
      } else {
        setLeads(prev => [newLead, ...prev]);
        alert(`Successfully imported ${business.name} to your local offline database workspace.`);
      }
    } catch (err) {
      console.warn('[Offline Mode Routing] Network error. Saving lead to offline client & file DB:', err);
      setLeads(prev => [newLead, ...prev]);
      alert(`[Offline Mode Enabled] Successfully imported ${business.name} to your offline client pipeline.`);
    }
  };

  // Handle live Website Audit importation to CRM with full-stack synchronization
  const handleImportAuditToCRM = async (audit: AuditResult) => {
    const cleanUrl = audit.url.replace(/^(https?:\/\/)?(www\.)?/, '');
    const companyName = cleanUrl.split('.')[0].toUpperCase() + ' Corp';
    const email = `it-contact@${cleanUrl}`;
    const verification = verifyEmailCheck(email);
    const score = calculateAIOpportunityScore({ website: audit.url, industry: 'Technology' });
    const coords = resolveLeadCoordinates('United States', 'Web Scan Discovery');

    const newLead: LeadCRM = {
      id: `lead_audit_${Date.now()}`,
      contactPerson: 'Technical Director',
      company: companyName,
      email: email,
      phone: '+1 (555) 301-4921',
      website: audit.url,
      industry: 'Technology',
      country: 'United States',
      city: 'Web Scan Discovery',
      revenuePotential: 15000,
      aiScore: score,
      aiOpportunityScore: score,
      emailVerificationStatus: verification.status,
      emailVerificationConfidence: verification.confidence,
      latitude: coords.lat,
      longitude: coords.lng,
      priority: score >= 80 ? 'High' : 'Medium',
      assignedUser: getAssignedUserForLead('Technology', 'United States'),
      status: 'New',
      notes: [
        { id: `note_${Date.now()}`, content: `Target website audited via Technical Crawler. SEO score: ${audit.seoScore}%, mobile friendliness: ${audit.mobileFriendlinessScore}%. Suggestions: ${audit.improvementSuggestions[0]}`, date: new Date().toISOString().split('T')[0], author: user?.displayName || 'Tahhir Ibraheem' }
      ],
      tasks: [
        { id: `task_${Date.now()}`, title: 'Pitch Website Redesign and Speed overhaul', dueDate: new Date(Date.now() + 24*60*60*1000).toISOString().split('T')[0], completed: false, priority: 'High' }
      ],
      activities: [
        { id: `act_${Date.now()}`, type: 'System', description: 'Lead created via direct crawling audit.', date: new Date().toISOString().split('T')[0] }
      ],
      files: [],
      lastContactDate: new Date().toISOString().split('T')[0],
      followUpDate: new Date(Date.now() + 24*60*60*1000).toISOString().split('T')[0]
    };

    // Save locally via IndexedDB first
    try {
      await OfflineDatabaseManager.save('leads', newLead);
    } catch (err) {
      console.error('Failed to store audited lead in IndexedDB:', err);
    }

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newLead)
      });
      if (res.ok) {
        const data = await res.json();
        setLeads(data);
        alert(`Successfully imported ${companyName} to CRM pipeline based on crawler diagnostics!`);
      } else {
        setLeads(prev => [newLead, ...prev]);
        alert(`Successfully imported ${companyName} to local offline database based on crawler diagnostics.`);
      }
    } catch (err) {
      console.warn('[Offline Mode Routing] Network error. Saving audited lead to offline client & file DB:', err);
      setLeads(prev => [newLead, ...prev]);
      alert(`[Offline Mode Enabled] Successfully imported ${companyName} to your offline client pipeline.`);
    }
  };

  // Handle bulk OpenOutreach LinkedIn lead import to CRM
  const handleImportOpenOutreachLeads = async (importedLeads: any[]) => {
    let successCount = 0;
    const updatedLeadsList = [...leads];

    for (const item of importedLeads) {
      const companyName = item.name;
      const email = item.email;
      const verification = verifyEmailCheck(email);
      const score = item.aiOpportunityScore || 85;
      const coords = resolveLeadCoordinates('United States', 'LinkedIn Outreach Discovery');

      const newLead: LeadCRM = {
        id: `lead_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        contactPerson: item.notes.find((n: string) => n.startsWith('Contact Person:'))?.replace('Contact Person:', '').trim() || 'Technical Director',
        company: companyName,
        email: email,
        phone: item.phone,
        website: item.website,
        industry: item.industry,
        country: 'United States',
        city: 'LinkedIn Discovery',
        revenuePotential: 25000,
        aiScore: score,
        aiOpportunityScore: score,
        emailVerificationStatus: verification.status,
        emailVerificationConfidence: verification.confidence,
        latitude: coords.lat,
        longitude: coords.lng,
        priority: score >= 80 ? 'High' : 'Medium',
        assignedUser: getAssignedUserForLead(item.industry, 'United States'),
        status: 'New',
        notes: item.notes.map((content: string) => ({
          id: `note_${Date.now()}_${Math.random().toString(36).substr(2, 3)}`,
          content,
          date: new Date().toISOString().split('T')[0],
          author: user?.displayName || 'Tahhir Ibraheem'
        })),
        tasks: [
          { id: `task_${Date.now()}_${Math.random().toString(36).substr(2, 3)}`, title: 'Verify connection status and pitch progress', dueDate: new Date(Date.now() + 24*60*60*1000).toISOString().split('T')[0], completed: false, priority: 'High' }
        ],
        activities: [
          { id: `act_${Date.now()}_${Math.random().toString(36).substr(2, 3)}`, type: 'System', description: 'Lead sourced and target personalized via OpenOutreach ML Pipeline.', date: new Date().toISOString().split('T')[0] }
        ],
        files: [],
        lastContactDate: new Date().toISOString().split('T')[0],
        followUpDate: new Date(Date.now() + 24*60*60*1000).toISOString().split('T')[0]
      };

      // Store in IndexedDB
      try {
        await OfflineDatabaseManager.save('leads', newLead);
      } catch (err) {
        console.error('Failed to store OpenOutreach lead in IndexedDB:', err);
      }

      // Try live server save
      try {
        const res = await fetch('/api/leads', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newLead)
        });
        if (res.ok) {
          const data = await res.json();
          setLeads(data);
          successCount++;
        } else {
          updatedLeadsList.push(newLead);
        }
      } catch (err) {
        updatedLeadsList.push(newLead);
      }
    }

    if (successCount === 0) {
      setLeads(updatedLeadsList);
    }
  };

  // Handle live browser-use simulated Lead importation to CRM
  const handleImportBrowserUseLeadToCRM = async (agentLead: any) => {
    const companyName = agentLead.name;
    const email = agentLead.email;
    const verification = verifyEmailCheck(email);
    const score = agentLead.aiOpportunityScore || 85;
    const coords = resolveLeadCoordinates('United States', 'Web Scan Discovery');

    const newLead: LeadCRM = {
      id: agentLead.id,
      contactPerson: 'Technical Director',
      company: companyName,
      email: email,
      phone: agentLead.phone,
      website: agentLead.website,
      industry: agentLead.industry,
      country: 'United States',
      city: 'Web Scan Discovery',
      revenuePotential: 25000,
      aiScore: score,
      aiOpportunityScore: score,
      emailVerificationStatus: verification.status,
      emailVerificationConfidence: verification.confidence,
      latitude: coords.lat,
      longitude: coords.lng,
      priority: score >= 80 ? 'High' : 'Medium',
      assignedUser: getAssignedUserForLead(agentLead.industry, 'United States'),
      status: 'New',
      notes: agentLead.notes.map((content: string) => ({
        id: `note_${Date.now()}`,
        content,
        date: new Date().toISOString().split('T')[0],
        author: user?.displayName || 'Tahhir Ibraheem'
      })),
      tasks: [
        { id: `task_${Date.now()}`, title: 'Review browser-use extraction data and initiate pitch', dueDate: new Date(Date.now() + 24*60*60*1000).toISOString().split('T')[0], completed: false, priority: 'High' }
      ],
      activities: [
        { id: `act_${Date.now()}`, type: 'System', description: 'Lead crawled and compiled by AI Browser Agent (browser-use).', date: new Date().toISOString().split('T')[0] }
      ],
      files: [],
      lastContactDate: new Date().toISOString().split('T')[0],
      followUpDate: new Date(Date.now() + 24*60*60*1000).toISOString().split('T')[0]
    };

    // Save locally via IndexedDB first
    try {
      await OfflineDatabaseManager.save('leads', newLead);
    } catch (err) {
      console.error('Failed to store browser-use lead in IndexedDB:', err);
    }

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newLead)
      });
      if (res.ok) {
        const data = await res.json();
        setLeads(data);
        alert(`Successfully imported ${companyName} to CRM pipeline via browser-use!`);
      } else {
        setLeads(prev => [newLead, ...prev]);
        alert(`Successfully imported ${companyName} to local offline database.`);
      }
    } catch (err) {
      console.warn('[Offline Mode Routing] Network error. Saving browser-use lead to offline client & file DB:', err);
      setLeads(prev => [newLead, ...prev]);
      alert(`[Offline Mode Enabled] Successfully imported ${companyName} to your offline client pipeline.`);
    }
  };

  // Update singular Lead record with full-stack API PUT
  const handleUpdateLead = async (updatedLead: LeadCRM) => {
    setLeads(prev => prev.map(l => l.id === updatedLead.id ? updatedLead : l));
    
    // Save to local IndexedDB immediately
    try {
      await OfflineDatabaseManager.save('leads', updatedLead);
    } catch (err) {
      console.error('Failed to update lead in IndexedDB:', err);
    }

    try {
      await fetch(`/api/leads/${updatedLead.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedLead)
      });
    } catch (err) {
      console.warn('[Offline Mode Routing] Server offline. Update cached locally.', err);
    }
  };

  // Delete singular Lead record with full-stack API DELETE
  const handleDeleteLead = async (id: string) => {
    setLeads(prev => prev.filter(l => l.id !== id));
    
    // Delete from local IndexedDB immediately
    try {
      await OfflineDatabaseManager.delete('leads', id);
    } catch (err) {
      console.error('Failed to delete lead from IndexedDB:', err);
    }

    try {
      await fetch(`/api/leads/${id}`, {
        method: 'DELETE'
      });
    } catch (err) {
      console.warn('[Offline Mode Routing] Server offline. Deletion cached locally.', err);
    }
  };

  // Reset factory data with full-stack reset API
  const handleResetData = async () => {
    try {
      const res = await fetch('/api/leads/reset', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setLeads(data.leads);
        setWatchlist(data.watchlist);
        setBusinesses(data.businesses);
        setSelectedLead(null);
        alert('Workspace data restored to default system values.');
      }
    } catch (err) {
      console.error('Error resetting database workspace:', err);
    }
  };

  // Dynamic notification count for new lead imports or due tasks
  const getCRMNotificationCount = () => {
    // Current date from metadata or live system date
    const todayStr = new Date().toISOString().split('T')[0] || '2026-07-01';
    const newLeadsCount = leads.filter(l => l.status === 'New').length;
    const dueTasksCount = leads.reduce((acc, lead) => {
      const tasksDue = lead.tasks.filter(t => !t.completed && t.dueDate <= todayStr).length;
      return acc + tasksDue;
    }, 0);
    return newLeadsCount + dueTasksCount;
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: '3d-hub', label: '3D Territory Matrix', icon: Box },
    { id: 'intelligence', label: 'Market Intelligence', icon: Globe },
    { id: 'discovery', label: 'Business Discovery', icon: Search },
    { id: 'crm', label: 'Sales CRM Board', icon: Users },
    { id: 'website-audit', label: 'Website Audit', icon: Cpu },
    { id: 'browser-agent', label: 'AI Browser Agent', icon: Compass },
    { id: 'openoutreach', label: 'OpenOutreach AI', icon: Sparkles },
    { id: 'assistant', label: 'AI Assistant', icon: Bot },
    { id: 'outreach', label: 'Outreach & Proposals', icon: Mail },
    { id: 'analytics', label: 'Reports & Watchlists', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'admin', label: 'Admin Control', icon: ShieldCheck },
  ];

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-200 ${isDarkMode ? 'dark bg-zinc-950 text-zinc-100' : 'bg-white text-black'}`}>
      
      {/* Platform Connection Health Monitor Banner */}
      {!healthStatus.isOnline && (
        <div className="bg-red-600 dark:bg-red-700 text-white border-b-4 border-black px-6 py-3 flex items-center justify-between gap-4 font-mono text-xs font-black uppercase tracking-wider shadow-[0_4px_0_0_rgba(0,0,0,1)] z-[100] relative">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-white animate-ping" />
            <span>🚨 Offline Mode Active — CRM routing all operations to local IndexedDB fallback</span>
          </div>
          <span className="bg-black text-red-400 px-2 py-0.5 rounded border border-red-500 text-[10px]">
            LOCAL STORAGE FAILOVER ACTIVATED
          </span>
        </div>
      )}

      {healthStatus.isOnline && healthStatus.mode === 'degraded-latency' && (
        <div className="bg-amber-500 text-black border-b-4 border-black px-6 py-2 flex items-center justify-between gap-4 font-mono text-xs font-black uppercase tracking-wider shadow-[0_4px_0_0_rgba(0,0,0,1)] z-[100] relative">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-black animate-pulse" />
            <span>⚡ Degraded Network Latency — Firestore ping slow ({healthStatus.latencyMs}ms). Local failover is standing by.</span>
          </div>
          <span className="bg-black text-amber-400 px-2 py-0.5 rounded border border-amber-500 text-[10px]">
            LATENCY: {healthStatus.latencyMs}ms
          </span>
        </div>
      )}

      {/* Clean Minimalism Header Nav bar */}
      <header className="border-b-[3px] border-black dark:border-white bg-[#EAF4FF] dark:bg-zinc-900 px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4 sticky top-0 z-50">
        
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 border-[2px] border-black dark:border-white bg-[#0F3D91] dark:bg-indigo-600 text-white flex items-center justify-center font-extrabold text-base rounded-xl">
            L
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-[#0F3D91] dark:text-indigo-400">Leadttiva</h1>
            <p className="text-[10px] text-gray-600 dark:text-zinc-400 font-mono font-bold uppercase">SaaS International Market Diagnostic Suite</p>
          </div>
        </div>

        {/* Persistent Global Search */}
        <GlobalSearch 
          leads={leads} 
          businesses={businesses} 
          onNavigate={setActiveTab} 
          onSelectLead={setSelectedLead}
          onUpdateLead={handleUpdateLead}
        />

        {/* Real-time system clocks & user profile info */}
        <div className="flex flex-wrap items-center gap-3 text-xs font-mono font-bold">
          
          {/* Global Theme Toggle */}
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="border-[2px] border-black dark:border-white bg-white dark:bg-zinc-800 hover:bg-gray-100 dark:hover:bg-zinc-700 text-black dark:text-white px-3 py-1.5 rounded-xl flex items-center gap-1.5 cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all"
            title="Toggle high-contrast dark mode for long research hours"
          >
            {isDarkMode ? (
              <>
                <Sun className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400 animate-spin" />
                <span>Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-indigo-600 fill-indigo-600" />
                <span>Research Dark Mode</span>
              </>
            )}
          </button>

          <div className="border-[2px] border-black dark:border-white bg-white dark:bg-zinc-800 px-3 py-1.5 rounded-xl flex items-center gap-1.5 text-black dark:text-white">
            <Clock className="w-3.5 h-3.5 text-[#0F3D91] dark:text-indigo-400" />
            <span>UTC/GMT: 13:25</span>
          </div>

          {/* Firebase Google Auth Control Panel */}
          {user ? (
            <div className="flex items-center gap-2 border-[2px] border-black dark:border-white bg-[#22C55E]/10 dark:bg-green-500/10 px-2.5 py-1 rounded-xl">
              {user.photoURL ? (
                <img 
                  src={user.photoURL} 
                  alt={user.displayName || 'User'} 
                  className="w-6 h-6 rounded-lg border border-black dark:border-white" 
                  referrerPolicy="no-referrer" 
                />
              ) : (
                <div className="w-6 h-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center border border-black font-extrabold uppercase">
                  {user.displayName?.[0] || 'U'}
                </div>
              )}
              <div className="flex flex-col text-left">
                <span className="text-[10px] font-black leading-tight text-gray-900 dark:text-gray-100">
                  {user.displayName || 'Authorized'}
                </span>
                <span className="text-[8px] text-green-700 dark:text-green-400 font-mono font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                  Firestore Synced
                </span>
              </div>
              <button 
                type="button"
                onClick={async () => {
                  if (confirm("Are you sure you want to log out? Your cloud data will remain saved, and the workspace will revert to local server files.")) {
                    await logoutUser();
                  }
                }}
                className="ml-1 p-1 text-red-600 hover:bg-red-500 hover:text-white rounded-lg border border-transparent hover:border-black transition-all cursor-pointer"
                title="Sign out of your cloud workspace"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={async () => {
                try {
                  await signInWithGoogle();
                } catch (err: any) {
                  alert(`Google Authentication failed: ${err.message}`);
                }
              }}
              className="border-[2px] border-black dark:border-white bg-amber-100 dark:bg-amber-950/40 hover:bg-amber-200 dark:hover:bg-amber-900/50 text-black dark:text-amber-200 px-3 py-1.5 rounded-xl flex items-center gap-1.5 cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all"
              title="Securely sign in with Google to enable Firestore database sync"
            >
              <Database className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 animate-pulse" />
              <span>🔑 Google Cloud Sync</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsGlobalVoiceModalOpen(true)}
            className="border-[2px] border-black dark:border-white bg-cyan-400 dark:bg-cyan-500 hover:bg-cyan-300 dark:hover:bg-cyan-400 text-black px-3 py-1.5 rounded-xl flex items-center gap-1.5 cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all font-mono font-bold text-xs"
            title="Open Gemini 3.8 Live API real-time voice call"
          >
            <Radio className="w-3.5 h-3.5 text-black" />
            <span>Live Voice (3.8-Live)</span>
          </button>

          <button
            onClick={() => setIsDevDrawerOpen(true)}
            className="border-[2px] border-black dark:border-white bg-[#0F3D91] dark:bg-indigo-600 hover:bg-[#0c3175] dark:hover:bg-indigo-700 text-white px-3 py-1.5 rounded-xl flex items-center gap-1.5 cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all"
          >
            <Cpu className="w-3.5 h-3.5 text-green-400 dark:text-green-300 animate-pulse" />
            <span>Developer Sandbox</span>
          </button>
          
        </div>

      </header>

      {/* Nav menu links wrapper */}
      <div className="bg-white dark:bg-zinc-950 border-b-[3px] border-black dark:border-white overflow-x-auto flex scrollbar-thin">
        <div className="flex px-4 py-3 gap-2 min-w-max">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold text-xs border-[2px] transition-all cursor-pointer relative ${
                  isActive 
                    ? 'bg-[#0F3D91] dark:bg-indigo-600 text-white border-black dark:border-white' 
                    : 'bg-white dark:bg-zinc-900 text-black dark:text-zinc-300 border-transparent hover:bg-[#EAF4FF]/50 dark:hover:bg-zinc-800 hover:border-black/30'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
                {item.id === 'crm' && getCRMNotificationCount() > 0 && (
                  <span className="px-1.5 py-0.5 bg-red-600 dark:bg-red-500 text-white font-mono text-[9px] font-black rounded-full flex items-center justify-center animate-pulse border border-black dark:border-zinc-800 ml-1">
                    {getCRMNotificationCount()}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Page Layout Workspace Grid */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 md:p-8 space-y-8">
        
        {activeTab === 'dashboard' && (
          <DashboardView 
            leads={leads}
            countries={countriesData}
            cities={citiesData}
            services={servicesData}
            onNavigate={setActiveTab}
            onSelectLead={(lead) => {
              setSelectedLead(lead);
              setActiveTab('crm');
            }}
            onUpdateLead={handleUpdateLead}
          />
        )}

        {activeTab === '3d-hub' && (
          <ThreeGlobalHubView
            leads={leads}
            onNavigateToCRM={() => setActiveTab('crm')}
            onNavigateToDiscovery={() => setActiveTab('discovery')}
            onSelectLead={(lead) => {
              setSelectedLead(lead);
              setActiveTab('crm');
            }}
          />
        )}

        {activeTab === 'intelligence' && (
          <MarketIntelligence 
            countries={countriesData}
            cities={citiesData}
            services={servicesData}
            watchlist={watchlist}
            onToggleWatchlist={handleToggleWatchlist}
          />
        )}

        {activeTab === 'discovery' && (
          <DiscoveryView 
            businesses={businesses}
            watchlist={watchlist}
            onImportToCRM={handleImportToCRM}
            leads={leads}
            importedLeadIds={leads.map(l => {
              const matchingMock = businesses.find(mb => mb.name === l.company);
              return matchingMock ? matchingMock.id : '';
            })}
            onDiscover={async (query: string, city: string, country: string, limit?: number) => {
              try {
                const res = await fetch('/api/businesses/discover', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ query, city, country, limit: limit || 50 })
                });
                if (res.ok) {
                  const newEntries = await res.json();
                  await fetchBusinesses();
                  return newEntries;
                }
              } catch (err) {
                console.error('Error in onDiscover API fetch:', err);
              }
              return [];
            }}
            onAddCustomBusinesses={async (items) => {
              try {
                const res = await fetch('/api/businesses', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(items)
                });
                if (res.ok) {
                  await fetchBusinesses();
                }
              } catch (err) {
                console.error('Error adding custom businesses:', err);
              }
            }}
          />
        )}

        {activeTab === 'crm' && (
          <CRMView 
            leads={leads}
            onUpdateLead={handleUpdateLead}
            onDeleteLead={handleDeleteLead}
            selectedLead={selectedLead}
            onSelectLead={setSelectedLead}
          />
        )}

        {activeTab === 'website-audit' && (
          <WebsiteAuditView 
            onImportAuditToCRM={handleImportAuditToCRM}
            crmCompanyNames={leads.map(l => l.company)}
          />
        )}

        {activeTab === 'browser-agent' && (
          <AIBrowserAgentView 
            onImportLeadToCRM={handleImportBrowserUseLeadToCRM}
            crmCompanyNames={leads.map(l => l.company)}
          />
        )}

        {activeTab === 'openoutreach' && (
          <OpenOutreachView 
            onImportLeads={handleImportOpenOutreachLeads}
            isDarkMode={isDarkMode}
            user={user}
          />
        )}

        {activeTab === 'assistant' && (
          <AICompanionView 
            leads={leads}
            selectedLead={selectedLead}
            onNavigate={setActiveTab}
            onUpdateLead={handleUpdateLead}
            onListeningStateChange={setIsAssistantListening}
            userMemory={userMemory}
            onSelectLead={setSelectedLead}
          />
        )}

        {activeTab === 'outreach' && (
          <OutreachAndProposals 
            leads={leads}
            selectedLead={selectedLead}
            userMemory={userMemory}
          />
        )}

        {activeTab === 'analytics' && (
          <ReportsAndWatchlists 
            countries={countriesData}
            cities={citiesData}
            services={servicesData}
            leads={leads}
            watchlist={watchlist}
            onToggleWatchlist={handleToggleWatchlist}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView 
            onResetData={handleResetData} 
            assignmentRules={assignmentRules}
            onUpdateAssignmentRules={setAssignmentRules}
            userMemory={userMemory}
            onUpdateUserMemory={setUserMemory}
            isSynced={!!user}
          />
        )}

        {activeTab === 'admin' && (
          <AdminConsole />
        )}

      </main>

      {/* Developer Sandbox Offcanvas Drawer */}
      <DeveloperDrawer isOpen={isDevDrawerOpen} onClose={() => setIsDevDrawerOpen(false)} />

      {/* AI Assistant Offcanvas Drawer */}
      <AnimatePresence>
        {isAssistantDrawerOpen && (
          <>
            {/* Backdrop Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAssistantDrawerOpen(false)}
              className="fixed inset-0 bg-black z-[100] cursor-pointer"
            />

            {/* Sliding Offcanvas Drawer Panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 20, stiffness: 120 }}
              drag="x"
              dragDirectionLock
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={{ left: 0.05, right: 0.95 }}
              onDragEnd={(event, info) => {
                if (info.offset.x > 80 || info.velocity.x > 150) {
                  setIsAssistantDrawerOpen(false);
                }
              }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-xl bg-white dark:bg-zinc-950 border-l-[4px] border-black shadow-[-8px_0px_0px_0px_rgba(0,0,0,1)] dark:shadow-[-8px_0px_0px_0px_rgba(255,255,255,1)] z-[110] flex flex-col overflow-hidden"
            >
              <FocusTrap isActive={isAssistantDrawerOpen}>
                {/* Drawer Header Block */}
                <div className="bg-[#EAF4FF] dark:bg-zinc-900 border-b-[3px] border-black p-5 flex justify-between items-center shrink-0 relative pt-8 md:pt-5">
                  {/* Mobile Drag/Swipe Indicator */}
                  <div className="md:hidden absolute top-1.5 left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none w-full">
                    <div className="w-12 h-1 bg-zinc-400 dark:bg-zinc-600 rounded-full animate-pulse" />
                    <span className="text-[7.5px] font-mono font-black text-zinc-500 dark:text-zinc-400 uppercase tracking-widest mt-0.5">
                      Swipe Right to Close
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 border-[2px] border-black bg-[#0F3D91] dark:bg-indigo-600 text-white flex items-center justify-center font-extrabold text-base rounded-xl">
                      <Bot className="w-5 h-5 text-white animate-pulse" />
                    </div>
                    <div>
                      <h2 className="text-base font-extrabold text-[#0F3D91] dark:text-indigo-400">Leadttiva Copilot Drawer</h2>
                      <p className="text-[10px] text-gray-600 dark:text-zinc-400 font-mono font-bold uppercase">Active Workspace Assistant Overlay</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsAssistantDrawerOpen(false)}
                    className="w-11 h-11 flex items-center justify-center border-[2px] border-black bg-white dark:bg-zinc-800 dark:text-zinc-100 hover:bg-gray-100 dark:hover:bg-zinc-700 rounded-xl transition-all cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none shrink-0"
                    aria-label="Close Assistant Drawer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Embed AI Companion inside drawer with full height */}
                <div className="flex-1 overflow-hidden bg-white dark:bg-zinc-950">
                  <AICompanionView 
                    leads={leads}
                    selectedLead={selectedLead}
                    onNavigate={(tab) => {
                      setActiveTab(tab);
                      setIsAssistantDrawerOpen(false);
                    }}
                    onUpdateLead={handleUpdateLead}
                    isInsideDrawer={true}
                    onListeningStateChange={setIsAssistantListening}
                    userMemory={userMemory}
                    onSelectLead={setSelectedLead}
                  />
                </div>
              </FocusTrap>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Premium Neobrutalist Floating AI Copilot Trigger */}
      <button
        type="button"
        onClick={() => setIsAssistantDrawerOpen(true)}
        className={`fixed bottom-6 right-6 z-40 border-[3px] border-black p-3.5 rounded-2xl flex items-center gap-2.5 cursor-pointer shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all group font-extrabold text-xs tracking-tight ${
          isAssistantListening 
            ? 'bg-red-600 animate-pulse text-white shadow-[0_0_20px_rgba(239,68,68,0.7)] border-red-500 animate-bounce' 
            : 'bg-[#0F3D91] hover:bg-[#0c3175] text-white'
        }`}
        title={isAssistantListening ? "AI is currently listening to your voice commands!" : "Open Interactive Offcanvas AI Companion"}
      >
        <div className="relative">
          {isAssistantListening ? (
            <Mic className="w-5 h-5 text-white" />
          ) : (
            <Bot className="w-5 h-5 text-white group-hover:scale-110 transition-transform" />
          )}
          {selectedLead && !isAssistantListening && (
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-green-500 rounded-full border border-black animate-ping" />
          )}
        </div>
        <div className="text-left leading-none">
          <div className="flex items-center gap-1">
            <span>{isAssistantListening ? 'MIC ACTIVE' : 'AI COPILOT'}</span>
            {isAssistantListening ? (
              <span className="w-2 h-2 rounded-full bg-white animate-ping" />
            ) : (
              <Sparkles className="w-3 h-3 text-yellow-300 fill-current animate-pulse" />
            )}
          </div>
          {selectedLead ? (
            <span className={`text-[8px] font-mono font-bold block truncate max-w-[80px] ${isAssistantListening ? 'text-red-100' : 'text-blue-200'}`}>
              {selectedLead.company}
            </span>
          ) : (
            <span className={`text-[8px] font-mono font-bold block ${isAssistantListening ? 'text-red-100' : 'text-blue-200'}`}>
              {isAssistantListening ? 'URDU & ENG ACTIVE' : 'OFFCANVAS DRAWER'}
            </span>
          )}
        </div>
      </button>

      {/* Premium Neobrutalist Humble Footer */}
      <ProactiveFollowUp 
        leads={leads}
        onUpdateLead={handleUpdateLead}
        onNavigate={setActiveTab}
        onSelectLead={setSelectedLead}
      />

      {/* Real-time Chrome Scraper Companion Sync Dialog Overlay */}
      {companionIncoming && (
        <div className="fixed bottom-6 right-6 w-96 bg-white dark:bg-zinc-900 border-[3px] border-black dark:border-white rounded-2xl shadow-[8px_8px_0_0_rgba(0,0,0,1)] dark:shadow-[8px_8px_0_0_rgba(255,255,255,1)] z-[9999] overflow-hidden p-5 animate-in slide-in-from-bottom duration-300">
          <div className="flex items-center justify-between border-b-2 border-black dark:border-zinc-700 pb-3 mb-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-[#0F3D91] dark:bg-indigo-600 text-white flex items-center justify-center font-bold text-xs">
                C
              </div>
              <h3 className="font-extrabold text-sm text-[#0F3D91] dark:text-indigo-400 font-sans">Chrome Companion Scrape Sync</h3>
            </div>
            <button 
              onClick={() => setCompanionIncoming(null)}
              className="p-1 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded border border-transparent hover:border-black transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          
          <div className="space-y-3 text-black dark:text-white">
            <span className="inline-block bg-[#EAF4FF] text-[#0F3D91] dark:bg-indigo-950 dark:text-indigo-300 text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-md border border-black dark:border-indigo-800">
              {companionIncoming.type === 'lead' ? '💼 LinkedIn Sales Lead' : '🏢 Google Maps Business'}
            </span>
            
            <div className="space-y-1">
              <p className="text-xs text-gray-500 dark:text-zinc-400 font-mono font-bold uppercase leading-none">Scraped Listing Name</p>
              <p className="font-extrabold text-base tracking-tight text-gray-900 dark:text-white leading-tight">
                {companionIncoming.type === 'lead' ? companionIncoming.payload.company : companionIncoming.payload.name}
              </p>
            </div>

            {companionIncoming.type === 'lead' && companionIncoming.payload.contactPerson && (
              <div className="space-y-1">
                <p className="text-xs text-gray-500 dark:text-zinc-400 font-mono font-bold uppercase leading-none">Contact Representative</p>
                <p className="font-bold text-sm text-gray-800 dark:text-zinc-200">
                  {companionIncoming.payload.contactPerson}
                </p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
              <div>
                <span className="text-[10px] text-gray-500 block font-mono font-bold uppercase">Website Domain</span>
                <span className="font-bold truncate block">{companionIncoming.payload.website || 'N/A'}</span>
              </div>
              <div>
                <span className="text-[10px] text-gray-500 block font-mono font-bold uppercase">Phone Number</span>
                <span className="font-bold truncate block">{companionIncoming.payload.phone || 'N/A'}</span>
              </div>
            </div>

            <div className="pt-2 flex gap-2">
              <button
                onClick={async () => {
                  const { type, payload } = companionIncoming;
                  if (type === 'lead') {
                    if (leads.some(l => l.company === payload.company)) {
                      alert(`${payload.company} is already present in your active CRM Sales Pipeline!`);
                      setCompanionIncoming(null);
                      return;
                    }
                    try {
                      await OfflineDatabaseManager.save('leads', payload);
                      const res = await fetch('/api/leads', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload)
                      });
                      if (res.ok) {
                        const data = await res.json();
                        setLeads(data);
                      } else {
                        setLeads(prev => [payload, ...prev]);
                      }
                      alert(`Successfully imported scraped lead: ${payload.company}!`);
                    } catch (err) {
                      setLeads(prev => [payload, ...prev]);
                      alert(`Successfully imported ${payload.company} directly to local offline CRM storage.`);
                    }
                  } else {
                    if (businesses.some(b => b.name === payload.name)) {
                      alert(`${payload.name} is already present in your active Business Directory!`);
                      setCompanionIncoming(null);
                      return;
                    }
                    try {
                      await OfflineDatabaseManager.save('businesses', payload);
                      const res = await fetch('/api/businesses', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify([payload])
                      });
                      if (res.ok) {
                        await fetchBusinesses();
                      } else {
                        setBusinesses(prev => [payload, ...prev]);
                      }
                      alert(`Successfully imported scraped business: ${payload.name}!`);
                    } catch (err) {
                      setBusinesses(prev => [payload, ...prev]);
                      alert(`Successfully imported ${payload.name} directly to local offline CRM storage.`);
                    }
                  }
                  setCompanionIncoming(null);
                }}
                className="flex-1 bg-[#0F3D91] text-white font-bold text-xs py-2.5 px-4 border-[2px] border-black rounded-xl hover:bg-[#0c3175] active:translate-y-0.5 active:shadow-none shadow-[2px_2px_0_0_rgba(0,0,0,1)] dark:shadow-[2px_2px_0_0_rgba(255,255,255,1)] transition-all flex items-center justify-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Route to Local CRM</span>
              </button>
              <button
                onClick={() => setCompanionIncoming(null)}
                className="bg-gray-100 dark:bg-zinc-800 text-gray-800 dark:text-zinc-200 font-bold text-xs py-2.5 px-3 border-[2px] border-black dark:border-zinc-700 rounded-xl hover:bg-gray-200 dark:hover:bg-zinc-700 transition-all"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="border-t-4 border-black bg-white p-6 text-center text-xs font-mono font-bold text-gray-500 mt-auto">
        <p>© 2026 Leadttiva. Empowering international B2B sales development cycles.</p>
      </footer>

      {/* Global Gemini Live Voice Modal (gemini-3.8-live & gemini-3.5-transcribe) */}
      <GeminiLiveVoiceModal
        isOpen={isGlobalVoiceModalOpen}
        onClose={() => setIsGlobalVoiceModalOpen(false)}
        onTranscriptionResult={(text) => {
          alert(`Captured voice transcription via gemini-3.5-transcribe:\n"${text}"`);
        }}
        contextCompanyName={selectedLead?.company}
      />

    </div>
  );
}
