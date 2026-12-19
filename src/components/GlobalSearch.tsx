import React, { useState, useEffect, useRef } from 'react';
import { LeadCRM, BusinessItem, Campaign, Proposal, CRMTask } from '../types';
import { 
  Search, Users, Briefcase, CheckSquare, Mail, BarChart3, Globe, 
  ArrowRight, Play, Eye, Check, CheckCircle2, Clock, MapPin, ExternalLink, Brain
} from 'lucide-react';
import { countriesData, citiesData, servicesData } from '../data';

interface GlobalSearchProps {
  leads: LeadCRM[];
  businesses: BusinessItem[];
  onNavigate: (tabId: string) => void;
  onSelectLead: (lead: LeadCRM | null) => void;
  onUpdateLead?: (lead: LeadCRM) => void;
}

export default function GlobalSearch({ 
  leads, 
  businesses, 
  onNavigate, 
  onSelectLead,
  onUpdateLead 
}: GlobalSearchProps) {
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [businessMemory, setBusinessMemory] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Fetch campaigns and proposals for comprehensive aggregate search
  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        setLoading(true);
        const [cRes, pRes, bRes] = await Promise.all([
          fetch('/api/campaigns'),
          fetch('/api/proposals'),
          fetch('/api/business-memory')
        ]);
        if (cRes.ok) {
          const cData = await cRes.json();
          setCampaigns(cData);
        }
        if (pRes.ok) {
          const pData = await pRes.json();
          setProposals(pData);
        }
        if (bRes.ok) {
          const bData = await bRes.json();
          setBusinessMemory(bData);
        }
      } catch (err) {
        console.error('Error fetching search aggregates:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMetadata();
  }, [leads]); // Refresh when leads update

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsFocused(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const clearSearch = () => {
    setQuery('');
    setIsFocused(false);
  };

  // Helper: toggle task completion directly from search result action
  const handleToggleTask = async (task: CRMTask, parentLead: LeadCRM) => {
    if (!onUpdateLead) return;
    const updatedTasks = parentLead.tasks.map(t => 
      t.id === task.id ? { ...t, completed: !t.completed } : t
    );
    const updatedLead: LeadCRM = {
      ...parentLead,
      tasks: updatedTasks,
      activities: [
        {
          id: `act_search_${Date.now()}`,
          type: 'System',
          description: `Task "${task.title}" toggled directly from Global Search.`,
          date: new Date().toISOString().split('T')[0]
        },
        ...parentLead.activities
      ]
    };
    onUpdateLead(updatedLead);
  };

  // Filter logic
  const searchLower = query.toLowerCase().trim();
  const hasQuery = searchLower.length > 0;

  // 1. Leads
  const matchedLeads = hasQuery 
    ? leads.filter(l => 
        l.company.toLowerCase().includes(searchLower) || 
        l.contactPerson.toLowerCase().includes(searchLower) ||
        l.email.toLowerCase().includes(searchLower) ||
        l.city.toLowerCase().includes(searchLower) ||
        l.country.toLowerCase().includes(searchLower)
      ).slice(0, 4)
    : [];

  // 2. Discovered Businesses (prevent showing if already in CRM to avoid duplication noise)
  const matchedBusinesses = hasQuery
    ? businesses.filter(b => 
        (b.name.toLowerCase().includes(searchLower) || 
        b.industry.toLowerCase().includes(searchLower) ||
        b.city.toLowerCase().includes(searchLower)) &&
        !leads.some(l => l.company.toLowerCase() === b.name.toLowerCase())
      ).slice(0, 3)
    : [];

  // 3. Tasks
  const allTasks = leads.flatMap(l => 
    l.tasks.map(t => ({ ...t, parentLead: l }))
  );
  const matchedTasks = hasQuery
    ? allTasks.filter(t => 
        t.title.toLowerCase().includes(searchLower)
      ).slice(0, 3)
    : [];

  // 4. Campaigns & Emails
  const matchedCampaigns = hasQuery
    ? campaigns.filter(c => 
        c.name.toLowerCase().includes(searchLower) ||
        c.targetIndustry.toLowerCase().includes(searchLower) ||
        c.targetRegion.toLowerCase().includes(searchLower)
      ).slice(0, 3)
    : [];

  // 5. Proposals
  const matchedProposals = hasQuery
    ? proposals.filter(p => 
        p.title.toLowerCase().includes(searchLower) ||
        p.companyName.toLowerCase().includes(searchLower) ||
        p.summary.toLowerCase().includes(searchLower)
      ).slice(0, 3)
    : [];

  // 6. Intelligence Reports
  const matchedCountries = hasQuery 
    ? countriesData.filter(c => c.name.toLowerCase().includes(searchLower)).map(c => ({ ...c, type: 'country' as const }))
    : [];
  const matchedCities = hasQuery 
    ? citiesData.filter(c => c.name.toLowerCase().includes(searchLower)).map(c => ({ ...c, type: 'city' as const }))
    : [];
  const matchedServices = hasQuery 
    ? servicesData.filter(s => s.name.toLowerCase().includes(searchLower) || s.description.toLowerCase().includes(searchLower)).map(s => ({ ...s, type: 'service' as const }))
    : [];
  const matchedIntelligence = [...matchedCountries, ...matchedCities, ...matchedServices].slice(0, 3);

  // 7. Enterprise Business Memory Master Records
  const matchedMemory = hasQuery && businessMemory && businessMemory.companies
    ? Object.keys(businessMemory.companies)
        .map(k => businessMemory.companies[k])
        .filter(c => 
          c.companyName.toLowerCase().includes(searchLower) ||
          c.contactPerson?.toLowerCase().includes(searchLower) ||
          c.website?.toLowerCase().includes(searchLower)
        )
        .slice(0, 3)
    : [];

  const totalResults = matchedLeads.length + matchedBusinesses.length + matchedTasks.length + matchedCampaigns.length + matchedProposals.length + matchedIntelligence.length + matchedMemory.length;

  return (
    <div className="relative w-full max-w-lg" ref={dropdownRef}>
      {/* Neobrutalist Search input field */}
      <div className="relative border-[2px] border-black dark:border-white bg-white dark:bg-zinc-800 rounded-xl overflow-hidden shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,1)] focus-within:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:focus-within:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] transition-all">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 dark:text-zinc-400">
          <Search className="w-4 h-4" />
        </span>
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsFocused(true);
          }}
          onFocus={() => setIsFocused(true)}
          placeholder="Global Search (leads, tasks, campaigns, proposals...)"
          className="w-full pl-10 pr-4 py-2.5 text-xs font-bold text-black dark:text-white placeholder-gray-500 dark:placeholder-zinc-400 bg-transparent outline-none focus:ring-0"
        />
        {hasQuery && (
          <button 
            onClick={() => setQuery('')}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[10px] font-mono font-extrabold hover:underline text-red-600 dark:text-red-400 cursor-pointer"
          >
            CLEAR
          </button>
        )}
      </div>

      {/* Results Dropdown */}
      {isFocused && (
        <div className="absolute top-full left-0 right-0 mt-2 border-[3px] border-black dark:border-white bg-white dark:bg-zinc-900 rounded-2xl shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] dark:shadow-[6px_6px_0px_0px_rgba(255,255,255,1)] max-h-[480px] overflow-y-auto z-50 scrollbar-thin">
          {!hasQuery ? (
            <div className="p-5 text-center text-zinc-500 dark:text-zinc-400 space-y-2">
              <Search className="w-6 h-6 mx-auto text-[#0F3D91] dark:text-indigo-400 animate-pulse" />
              <p className="text-xs font-extrabold text-black dark:text-white">Begin typing to aggregate workspace records...</p>
              <p className="text-[10px] font-mono">Searches Leads, Unique Companies, Tasks, Campaigns, proposals & Reports.</p>
            </div>
          ) : totalResults === 0 ? (
            <div className="p-5 text-center text-zinc-500 dark:text-zinc-400">
              <p className="text-xs font-bold text-red-600 dark:text-red-400">No matching search records found.</p>
              <p className="text-[10px] font-mono mt-1">Check search terms or launch a Live Business Scan instead.</p>
            </div>
          ) : (
            <div className="p-2 divide-y-2 divide-gray-100 dark:divide-zinc-800">
              
              {/* Category 1: CRM Leads */}
              {matchedLeads.length > 0 && (
                <div className="py-2.5 px-2">
                  <h4 className="text-[9px] font-mono font-black uppercase text-[#0F3D91] dark:text-indigo-400 flex items-center gap-1.5 mb-2 px-1">
                    <Users className="w-3 h-3" /> CRM ACTIVE LEADS ({matchedLeads.length})
                  </h4>
                  <div className="space-y-1.5">
                    {matchedLeads.map(l => (
                      <div 
                        key={l.id} 
                        className="flex items-center justify-between p-2 rounded-xl border border-transparent hover:border-black dark:hover:border-white bg-gray-50 dark:bg-zinc-800/50 hover:bg-[#EAF4FF] dark:hover:bg-zinc-800 transition-all text-xs"
                      >
                        <div 
                          className="flex-1 cursor-pointer"
                          onClick={() => {
                            onSelectLead(l);
                            onNavigate('crm');
                            clearSearch();
                          }}
                        >
                          <p className="font-extrabold text-black dark:text-white flex items-center gap-1.5">
                            {l.company} 
                            <span className="text-[10px] text-gray-500 font-medium">({l.contactPerson})</span>
                          </p>
                          <p className="text-[10px] text-gray-500 dark:text-zinc-400 font-mono">
                            {l.city}, {l.country} • Status: <span className="font-bold text-[#0F3D91] dark:text-indigo-400">{l.status}</span>
                          </p>
                        </div>
                        <div className="flex gap-1">
                          <button
                            onClick={() => {
                              onSelectLead(l);
                              onNavigate('crm');
                              clearSearch();
                            }}
                            className="p-1 border border-black dark:border-white bg-white dark:bg-zinc-700 text-black dark:text-white rounded hover:bg-zinc-100 dark:hover:bg-zinc-600 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                            title="Open CRM Card"
                          >
                            <ArrowRight className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => {
                              onSelectLead(l);
                              onNavigate('outreach');
                              clearSearch();
                            }}
                            className="p-1 border border-black dark:border-white bg-[#0F3D91] text-white rounded hover:bg-indigo-700 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                            title="Compose Outreach Email"
                          >
                            <Mail className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Category 2: Discovered Businesses (Not in CRM yet) */}
              {matchedBusinesses.length > 0 && (
                <div className="py-2.5 px-2">
                  <h4 className="text-[9px] font-mono font-black uppercase text-amber-600 dark:text-amber-400 flex items-center gap-1.5 mb-2 px-1">
                    <Globe className="w-3 h-3" /> DISCOVERED OFF-CRM DIRECTORIES ({matchedBusinesses.length})
                  </h4>
                  <div className="space-y-1.5">
                    {matchedBusinesses.map(b => (
                      <div 
                        key={b.id} 
                        className="flex items-center justify-between p-2 rounded-xl border border-transparent hover:border-black dark:hover:border-white bg-amber-50/40 dark:bg-amber-950/5 hover:bg-amber-50 dark:hover:bg-amber-950/25 transition-all text-xs"
                      >
                        <div 
                          className="flex-1 cursor-pointer"
                          onClick={() => {
                            onNavigate('discovery');
                            clearSearch();
                          }}
                        >
                          <p className="font-extrabold text-black dark:text-white flex items-center gap-1.5">
                            {b.name} 
                            <span className="text-[9px] px-1 border border-black dark:border-zinc-700 rounded bg-amber-100 dark:bg-amber-900 text-amber-900 dark:text-amber-100 font-bold uppercase">{b.industry}</span>
                          </p>
                          <p className="text-[10px] text-gray-500 dark:text-zinc-400 font-mono">
                            {b.city}, {b.country} • Opportunity Fit: <span className="text-emerald-600 font-bold">{b.aiOpportunityScore}%</span>
                          </p>
                        </div>
                        <div className="flex gap-1 shrink-0">
                          <button
                            onClick={() => {
                              onNavigate('discovery');
                              clearSearch();
                            }}
                            className="p-1 border border-black dark:border-white bg-white dark:bg-zinc-700 text-black dark:text-white rounded hover:bg-zinc-100 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                            title="Reveal in Directory"
                          >
                            <Eye className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Category 3: CRM Tasks */}
              {matchedTasks.length > 0 && (
                <div className="py-2.5 px-2">
                  <h4 className="text-[9px] font-mono font-black uppercase text-purple-600 dark:text-purple-400 flex items-center gap-1.5 mb-2 px-1">
                    <CheckSquare className="w-3 h-3" /> CRM ACTIVE TASKS & FOLLOWUPS ({matchedTasks.length})
                  </h4>
                  <div className="space-y-1.5">
                    {matchedTasks.map(t => (
                      <div 
                        key={t.id} 
                        className={`flex items-center justify-between p-2 rounded-xl border border-transparent hover:border-black dark:hover:border-white transition-all text-xs ${
                          t.completed ? 'bg-green-50/40 dark:bg-green-950/10 line-through text-gray-400' : 'bg-gray-50 dark:bg-zinc-800/50'
                        }`}
                      >
                        <div 
                          className="flex-1 cursor-pointer"
                          onClick={() => {
                            onSelectLead(t.parentLead);
                            onNavigate('crm');
                            clearSearch();
                          }}
                        >
                          <p className="font-extrabold text-black dark:text-white flex items-center gap-1.5">
                            {t.title}
                          </p>
                          <p className="text-[10px] text-gray-500 dark:text-zinc-400 font-mono">
                            Company: <span className="font-bold text-gray-800 dark:text-zinc-200">{t.parentLead.company}</span> • Due: <span className="font-bold">{t.dueDate}</span>
                          </p>
                        </div>
                        <div>
                          <button
                            onClick={() => handleToggleTask(t, t.parentLead)}
                            className={`p-1 border border-black dark:border-white rounded text-[10px] font-bold flex items-center gap-1 cursor-pointer ${
                              t.completed 
                                ? 'bg-green-600 text-white hover:bg-green-700' 
                                : 'bg-white dark:bg-zinc-700 text-black dark:text-white hover:bg-zinc-100'
                            }`}
                            title={t.completed ? "Mark Incomplete" : "Mark Complete"}
                          >
                            {t.completed ? <CheckCircle2 className="w-3 h-3 text-white" /> : <Check className="w-3 h-3 text-purple-600" />}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Category 4: Campaigns & Emails */}
              {matchedCampaigns.length > 0 && (
                <div className="py-2.5 px-2">
                  <h4 className="text-[9px] font-mono font-black uppercase text-sky-600 dark:text-sky-400 flex items-center gap-1.5 mb-2 px-1">
                    <Mail className="w-3 h-3" /> ACTIVE OUTBOUND CAMPAIGNS ({matchedCampaigns.length})
                  </h4>
                  <div className="space-y-1.5">
                    {matchedCampaigns.map(c => (
                      <div 
                        key={c.id} 
                        className="flex items-center justify-between p-2 rounded-xl border border-transparent hover:border-black dark:hover:border-white bg-gray-50 dark:bg-zinc-800/50 hover:bg-sky-50 dark:hover:bg-sky-950/20 transition-all text-xs"
                      >
                        <div 
                          className="flex-1 cursor-pointer"
                          onClick={() => {
                            onNavigate('outreach');
                            clearSearch();
                          }}
                        >
                          <p className="font-extrabold text-black dark:text-white">
                            {c.name}
                          </p>
                          <p className="text-[10px] text-gray-500 dark:text-zinc-400 font-mono">
                            Target: {c.targetIndustry} ({c.targetRegion}) • Status: <span className="font-black text-sky-600">{c.status}</span>
                          </p>
                        </div>
                        <div className="flex gap-1">
                          <button
                            onClick={() => {
                              onNavigate('outreach');
                              clearSearch();
                            }}
                            className="p-1 border border-black dark:border-white bg-white dark:bg-zinc-700 text-black dark:text-white rounded hover:bg-zinc-100 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Category 5: Proposals */}
              {matchedProposals.length > 0 && (
                <div className="py-2.5 px-2">
                  <h4 className="text-[9px] font-mono font-black uppercase text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 mb-2 px-1">
                    <Briefcase className="w-3 h-3" /> DIGITAL PROPOSALS ({matchedProposals.length})
                  </h4>
                  <div className="space-y-1.5">
                    {matchedProposals.map(p => {
                      const matchedLeadObj = leads.find(l => l.company.toLowerCase() === p.companyName.toLowerCase());
                      return (
                        <div 
                          key={p.id} 
                          className="flex items-center justify-between p-2 rounded-xl border border-transparent hover:border-black dark:hover:border-white bg-gray-50 dark:bg-zinc-800/50 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 transition-all text-xs"
                        >
                          <div 
                            className="flex-1 cursor-pointer"
                            onClick={() => {
                              if (matchedLeadObj) onSelectLead(matchedLeadObj);
                              onNavigate('outreach');
                              clearSearch();
                            }}
                          >
                            <p className="font-extrabold text-black dark:text-white">
                              {p.title}
                            </p>
                            <p className="text-[10px] text-gray-500 dark:text-zinc-400 font-mono">
                              Client: {p.companyName} • Value: <span className="text-emerald-600 font-bold">{p.pricingTotal}</span> • Status: <span className="font-extrabold">{p.status}</span>
                            </p>
                          </div>
                          <div className="flex gap-1">
                            <button
                              onClick={() => {
                                if (matchedLeadObj) onSelectLead(matchedLeadObj);
                                onNavigate('outreach');
                                clearSearch();
                              }}
                              className="p-1 border border-black dark:border-white bg-white dark:bg-zinc-700 text-black dark:text-white rounded hover:bg-zinc-100 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <ExternalLink className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Category 6: Enterprise Business Memory Master Records */}
              {matchedMemory.length > 0 && (
                <div className="py-2.5 px-2">
                  <h4 className="text-[9px] font-mono font-black uppercase text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5 mb-2 px-1">
                    <Brain className="w-3.5 h-3.5 text-indigo-600" /> ENTERPRISE MASTER BUSINESS RECORDS ({matchedMemory.length})
                  </h4>
                  <div className="space-y-1.5">
                    {matchedMemory.map((company: any) => {
                      const matchedLeadObj = leads.find(l => l.company.toLowerCase() === company.companyName.toLowerCase());
                      return (
                        <div 
                          key={company.companyName} 
                          className="flex items-center justify-between p-2 rounded-xl border border-transparent hover:border-black dark:hover:border-white bg-indigo-50/30 dark:bg-zinc-800/30 hover:bg-indigo-50/50 transition-all text-xs"
                        >
                          <div 
                            className="flex-1 cursor-pointer"
                            onClick={() => {
                              if (matchedLeadObj) {
                                onSelectLead(matchedLeadObj);
                                onNavigate('crm');
                              } else {
                                onNavigate('crm');
                              }
                              clearSearch();
                            }}
                          >
                            <p className="font-extrabold text-black dark:text-white flex items-center gap-1">
                              {company.companyName}
                              <span className="text-[10px] text-gray-500 font-mono italic">({company.website})</span>
                            </p>
                            <p className="text-[10px] text-gray-500 dark:text-zinc-400 font-mono">
                              Contact: <span className="font-bold">{company.contactPerson || 'None listed'}</span> • Score: {company.aiOpportunityScore || 80}%
                            </p>
                          </div>
                          <div className="flex gap-1">
                            <button
                              onClick={() => {
                                if (matchedLeadObj) onSelectLead(matchedLeadObj);
                                onNavigate('crm');
                                clearSearch();
                              }}
                              className="p-1 border border-black dark:border-white bg-[#0F3D91] text-white rounded hover:bg-indigo-700 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                              title="Reveal Timeline"
                            >
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Category 7: Intelligence Countries, Cities, Services */}
              {matchedIntelligence.length > 0 && (
                <div className="py-2.5 px-2">
                  <h4 className="text-[9px] font-mono font-black uppercase text-amber-600 dark:text-amber-400 flex items-center gap-1.5 mb-2 px-1">
                    <BarChart3 className="w-3 h-3 text-amber-600" /> GLOBAL INTELLIGENCE REPORTS ({matchedIntelligence.length})
                  </h4>
                  <div className="space-y-1.5">
                    {matchedIntelligence.map((item: any, idx: number) => (
                      <div 
                        key={idx} 
                        className="flex items-center justify-between p-2 rounded-xl border border-transparent hover:border-black dark:hover:border-white bg-amber-50/20 dark:bg-zinc-850 hover:bg-amber-50/40 transition-all text-xs"
                      >
                        <div 
                          className="flex-1 cursor-pointer"
                          onClick={() => {
                            onNavigate('intelligence');
                            clearSearch();
                          }}
                        >
                          <p className="font-extrabold text-black dark:text-white">
                            {item.name}
                            <span className="ml-2 text-[9px] px-1 border border-black dark:border-zinc-700 rounded bg-amber-100 text-amber-900 font-bold uppercase">{item.type}</span>
                          </p>
                          <p className="text-[10px] text-gray-500 dark:text-zinc-400 font-mono">
                            {item.type === 'service' ? item.description : item.type === 'country' ? `Ease index: ${item.easeOfDoingBusiness}` : `Activity score: ${item.businessActivityScore}%`}
                          </p>
                        </div>
                        <div className="flex gap-1">
                          <button
                            onClick={() => {
                              onNavigate('intelligence');
                              clearSearch();
                            }}
                            className="p-1 border border-black dark:border-white bg-white dark:bg-zinc-750 text-black dark:text-white rounded hover:bg-zinc-100 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          )}
        </div>
      )}
    </div>
  );
}
