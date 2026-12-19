import React, { useState, useEffect } from 'react';
import * as d3 from 'd3';
import { 
  FunnelChart, Funnel, Cell, Tooltip as RechartsTooltip, ResponsiveContainer, LabelList
} from 'recharts';
import { CountryIntelligence, CityIntelligence, ServiceIntelligence, LeadCRM } from '../types';
import { 
  Users, Target, TrendingUp, Award, ArrowUpRight, CheckCircle2, 
  Clock, AlertCircle, Sparkles, Building, MapPin, Briefcase, Activity,
  Globe, Filter, Info
} from 'lucide-react';
import GoogleMapsVisualization from './GoogleMapsVisualization';
import { getApiHeaders } from '../lib/api';

const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  '';
const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY';

interface DashboardProps {
  leads: LeadCRM[];
  countries: CountryIntelligence[];
  cities: CityIntelligence[];
  services: ServiceIntelligence[];
  onNavigate: (view: string) => void;
  onSelectLead: (lead: LeadCRM) => void;
  onUpdateLead?: (lead: LeadCRM) => void;
}

// Custom mini-vector Sparkline chart component for rendering trends with zero dependencies
function Sparkline({ data, color }: { data: number[]; color: string }) {
  if (!data || data.length === 0) return null;
  
  // Pad single value data points so we can draw a line
  const series = data.length === 1 ? [data[0], data[0]] : data;
  
  const max = Math.max(...series);
  const min = Math.min(...series);
  const range = max - min === 0 ? 1 : max - min;
  
  const width = 110;
  const height = 36;
  const padding = 3;
  
  const points = series.map((val, idx) => {
    const x = (idx / (series.length - 1)) * (width - padding * 2) + padding;
    const y = height - ((val - min) / range) * (height - padding * 2) - padding;
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="flex items-center">
      <svg width={width} height={height} className="overflow-visible">
        <polyline
          fill="none"
          stroke={color}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points}
        />
        {/* Terminal dot */}
        <circle
          cx={(width - padding * 2) + padding}
          cy={height - ((series[series.length - 1] - min) / range) * (height - padding * 2) - padding}
          r="3.5"
          fill={color}
          stroke="currentColor"
          strokeWidth="1.5"
          className="text-white dark:text-zinc-900"
        />
      </svg>
    </div>
  );
}

// Helper to resolve coordinates based on country and city
const resolveCoordinates = (country: string, city: string) => {
  const normalizedCountry = (country || '').toLowerCase();
  const normalizedCity = (city || '').toLowerCase();

  if (normalizedCity.includes('dubai') || normalizedCountry.includes('united arab emirates') || normalizedCountry.includes('uae') || normalizedCountry.includes('are')) {
    return { lat: 25.2048, lng: 55.2708, label: 'Dubai, UAE' };
  }
  if (normalizedCity.includes('london') || normalizedCountry.includes('united kingdom') || normalizedCountry.includes('uk') || normalizedCountry.includes('gb')) {
    return { lat: 51.5074, lng: -0.1278, label: 'London, UK' };
  }
  if (normalizedCity.includes('san francisco') || normalizedCity.includes('sf') || normalizedCountry.includes('united states') || normalizedCountry.includes('us')) {
    return { lat: 37.7749, lng: -122.4194, label: 'San Francisco, US' };
  }
  if (normalizedCity.includes('singapore') || normalizedCountry.includes('singapore') || normalizedCountry.includes('sg')) {
    return { lat: 1.3521, lng: 103.8198, label: 'Singapore' };
  }
  if (normalizedCity.includes('sydney') || normalizedCountry.includes('australia') || normalizedCountry.includes('au')) {
    return { lat: -33.8688, lng: 151.2093, label: 'Sydney, AU' };
  }
  if (normalizedCity.includes('toronto') || normalizedCountry.includes('canada') || normalizedCountry.includes('ca')) {
    return { lat: 43.6532, lng: -79.3832, label: 'Toronto, CA' };
  }
  if (normalizedCity.includes('riyadh') || normalizedCountry.includes('saudi arabia') || normalizedCountry.includes('sa')) {
    return { lat: 24.7136, lng: 46.6753, label: 'Riyadh, KSA' };
  }
  if (normalizedCity.includes('berlin') || normalizedCity.includes('munich') || normalizedCountry.includes('germany') || normalizedCountry.includes('de')) {
    return { lat: 52.5200, lng: 13.4050, label: 'Berlin, DE' };
  }
  // Default fallback coordinates around the equator/central meridian
  return { lat: 20.0, lng: 15.0, label: `${city || 'Global Hub'}, ${country || ''}` };
};

// Simplified coordinate projection that maps lat/lng onto a standard SVG width & height beautifully
const projectCoords = (lat: number, lng: number, width: number, height: number) => {
  // Longitude ranges from -180 to 180. Map linearly to 0...width
  const x = ((lng + 180) * (width / 360)) + 10;
  
  // Latitude ranges from -90 to 90. Use standard Mercator math with a scaling factor
  const latRad = (lat * Math.PI) / 180;
  const mercN = Math.log(Math.tan((Math.PI / 4) + (latRad / 2)));
  let y = (height / 2) - ((width * mercN) / (2 * Math.PI));
  
  // Clamp coordinates inside padding bounds
  if (y < 15) y = 15;
  if (y > height - 15) y = height - 15;
  
  return { x, y };
};

// High-fidelity dot matrix representing the continents
const continentDots = [
  // North America
  [45, -125], [50, -120], [55, -115], [60, -110], [50, -110], [45, -105], [40, -115], [35, -120], [38, -110], [32, -115],
  [55, -100], [50, -95], [45, -90], [40, -95], [35, -90], [30, -95], [25, -100], [48, -85], [42, -80], [38, -82],
  [34, -80], [30, -82], [55, -80], [50, -75], [45, -70], [42, -73], [40, -74], [47, -65], [60, -75], [65, -80],
  // South America
  [10, -75], [5, -70], [0, -75], [0, -65], [-5, -70], [-5, -60], [-10, -65], [-10, -55], [-15, -60], [-15, -50],
  [-20, -65], [-20, -55], [-20, -45], [-25, -60], [-25, -50], [-30, -65], [-30, -55], [-35, -62], [-40, -65], [-45, -68], [-50, -70],
  // Europe
  [65, -15], [64, -20], [60, -10], [58, -5], [55, -3], [52, -2], [50, -5], [56, 10], [52, 5], [50, 8], [48, 2], [44, -5],
  [40, -4], [38, -8], [42, 12], [45, 10], [40, 15], [38, 16], [38, 22], [40, 20], [44, 25], [48, 20], [52, 21], [58, 20], [60, 25],
  // Africa
  [35, -5], [32, -8], [30, 0], [32, 10], [34, 20], [31, 30], [25, -10], [25, 0], [24, 12], [26, 25], [28, 33], [22, 30],
  [18, -15], [16, -5], [15, 5], [14, 15], [12, 25], [10, 38], [8, -10], [6, 0], [5, 10], [4, 20], [6, 32], [4, 40],
  [0, 10], [0, 22], [1, 30], [-5, 12], [-5, 25], [-5, 38], [-10, 15], [-10, 28], [-10, 40], [-15, 14], [-15, 25], [-15, 35],
  [-20, 18], [-20, 30], [-25, 20], [-25, 30], [-30, 25], [-32, 28], [-20, 45], [-25, 46],
  // Asia / Middle East
  [30, 35], [28, 42], [24, 45], [20, 40], [15, 48], [15, 45], [25, 55], [24, 48], [26, 52], [35, 45], [38, 55], [42, 50],
  [48, 48], [55, 40], [58, 50], [60, 60], [62, 70], [65, 80], [68, 90], [70, 100], [66, 110], [68, 120], [70, 130], [65, 140], [60, 150],
  [55, 60], [50, 70], [52, 85], [54, 95], [56, 105], [58, 115], [55, 125], [56, 135], [54, 145], [55, 155], [50, 160],
  [45, 75], [42, 80], [44, 90], [46, 100], [45, 110], [48, 115], [44, 120], [45, 130], [46, 140], [44, 150], [40, 116], [38, 125],
  [35, 78], [32, 85], [30, 90], [33, 98], [35, 105], [34, 112], [32, 120], [30, 115], [35, 135], [36, 140], [40, 142],
  [25, 80], [22, 72], [20, 85], [15, 80], [10, 78], [22, 90], [18, 95], [16, 105], [14, 100], [22, 102], [20, 110], [18, 115],
  [22, 114], [24, 120], [10, 105], [5, 102], [2, 110], [-5, 115], [-2, 120], [5, 125], [10, 123], [12, 121], [8, 135], [1, 140],
  // Australia
  [-20, 118], [-22, 125], [-25, 115], [-28, 120], [-30, 116], [-32, 122], [-20, 135], [-21, 145], [-25, 130], [-24, 140], [-23, 148],
  [-28, 132], [-29, 140], [-27, 146], [-32, 135], [-34, 140], [-33, 150], [-38, 144], [-42, 146], [-38, 175], [-42, 172]
];

export default function DashboardView({ 
  leads, 
  countries, 
  cities, 
  services, 
  onNavigate,
  onSelectLead,
  onUpdateLead
}: DashboardProps) {
  
  const [briefing, setBriefing] = useState<any>(null);
  const [loadingBriefing, setLoadingBriefing] = useState(false);

  const fetchBriefing = async () => {
    try {
      setLoadingBriefing(true);
      const res = await fetch('/api/daily-briefing', {
        headers: getApiHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        setBriefing(data);
      }
    } catch (err) {
      console.error('Error loading daily briefing:', err);
    } finally {
      setLoadingBriefing(false);
    }
  };

  useEffect(() => {
    fetchBriefing();
  }, [leads]);

  // Calculations

  // Upcoming active generated tasks across all leads
  const allUpcomingTasks = leads.flatMap(lead => 
    (lead.tasks || []).map(task => ({
      ...task,
      leadCompany: lead.company,
      leadContact: lead.contactPerson,
      leadId: lead.id,
      lead
    }))
  ).filter(t => !t.completed)
   .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

  const totalLeadsCount = leads.length;
  const newLeadsCount = leads.filter(l => l.status === 'New').length;
  const qualifiedLeadsCount = leads.filter(l => l.status === 'Qualified' || l.status === 'Meeting Scheduled').length;
  const opportunitiesCount = leads.filter(l => ['Meeting Scheduled', 'Proposal Sent', 'Negotiation'].includes(l.status)).length;
  
  // Revenue Forecast
  const revenueForecast = leads
    .filter(l => l.status !== 'Lost')
    .reduce((sum, l) => {
      // Weight probability based on stage
      let prob = 0.1;
      if (l.status === 'Contacted') prob = 0.25;
      if (l.status === 'Qualified') prob = 0.50;
      if (l.status === 'Meeting Scheduled') prob = 0.65;
      if (l.status === 'Proposal Sent') prob = 0.80;
      if (l.status === 'Negotiation') prob = 0.90;
      if (l.status === 'Won') prob = 1.0;
      return sum + (l.revenuePotential * prob);
    }, 0);

  const wonDealsCount = leads.filter(l => l.status === 'Won').length;
  const winRate = totalLeadsCount > 0 ? Math.round((wonDealsCount / totalLeadsCount) * 100) : 0;

  // Best Performers (based on watchlists or mock values)
  const bestCountry = 'United Arab Emirates (AE)';
  const bestCity = 'Dubai';
  const bestService = 'AI Automation Services';

  // State
  const [activeTab, setActiveTab] = useState<'all' | 'high_priority'>('all');
  const [minScoreFilter, setMinScoreFilter] = useState<number>(0);
  const [showWonOnly, setShowWonOnly] = useState<boolean>(false);

  // AI recommendations
  const aiRecommendations = [
    {
      id: 'r1',
      title: 'Target real estate agencies in Dubai immediately',
      description: 'Our market analysis shows Dubai real estate sector has a Digital Maturity Score of 90/100, but local business density for Custom Mobile App is sparse. High project values average $32,000.',
      actionLabel: 'Explore Dubai',
      targetView: 'markets'
    },
    {
      id: 'r2',
      title: 'High priority lead follow-up',
      description: 'Lead "Al-Farah Luxury Real Estate" (Karim Al-Mansoori) is in "Meeting Scheduled" stage with $35,000 potential. Follow-up is set for tomorrow.',
      actionLabel: 'Open CRM',
      targetView: 'crm'
    },
    {
      id: 'r3',
      title: 'SEO Audit outreach candidate identified',
      description: '"Apex Digital Logistics" website is ranking poorly in local listings. Send the simulated PDF Website Audit directly to David Vance to trigger an automation proposal.',
      actionLabel: 'Audit Site',
      targetView: 'audit'
    }
  ];

  // Activities
  const recentActivities = [
    { id: 'act1', type: 'Proposal Sent', text: 'Sent technical proposal to Sarah Jenkins (The Artisan Bakery Co.)', date: 'Today, 10:45 AM' },
    { id: 'act2', type: 'Lead Added', text: 'Imported Al-Farah Luxury Real Estate into CRM Pipeline from business discovery', date: 'Yesterday, 4:15 PM' },
    { id: 'act3', type: 'Meeting Completed', text: 'First discovery call with David Vance (Apex Logistics) completed', date: 'June 28, 2026' },
    { id: 'act4', type: 'Task Completed', text: 'Website performance audit created for oceanichub-example.com', date: 'June 27, 2026' }
  ];

  // CRM Pipeline Sparkline Datasets
  const totalRevenuePipeline = leads.reduce((sum, l) => sum + l.revenuePotential, 0);
  const activeLeadCount = leads.filter(l => l.status !== 'Lost' && l.status !== 'Won').length;
  
  const validAiScores = leads.map(l => l.aiScore);
  const averageAiScore = validAiScores.length > 0 
    ? Math.round(validAiScores.reduce((sum, s) => sum + s, 0) / validAiScores.length) 
    : 0;

  // Let's generate running sparkline data trends based on current leads
  const revenueTrend = leads.length >= 3 
    ? leads.map((_, i) => leads.slice(0, i + 1).reduce((acc, curr) => acc + curr.revenuePotential, 0)) 
    : [15000, 30000, 52000, 68000, 95000, totalRevenuePipeline || 120000];

  const activeLeadsTrend = leads.length >= 3 
    ? leads.map((_, i) => leads.slice(0, i + 1).filter(l => l.status !== 'Lost').length) 
    : [2, 3, 5, 4, 6, activeLeadCount || 8];

  const aiScoresTrend = leads.length >= 3 
    ? leads.map((_, i) => {
        const slice = leads.slice(0, i + 1);
        return Math.round(slice.reduce((acc, curr) => acc + curr.aiScore, 0) / slice.length);
      }) 
    : [65, 72, 78, 80, 84, averageAiScore || 81];

  return (
    <div className="space-y-8">
      {/* Clean Minimalism Hero Header */}
      <div className="border-[3px] border-black dark:border-white bg-[#EAF4FF] dark:bg-zinc-900 p-8 rounded-2xl relative overflow-hidden transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]">
        <div className="max-w-2xl relative z-10 space-y-3">
          <div className="inline-flex items-center gap-2 border-[2px] border-black dark:border-white bg-white dark:bg-zinc-800 px-3 py-1 rounded-full text-xs font-bold font-mono text-[#0F3D91] dark:text-indigo-400">
            <Sparkles className="w-3.5 h-3.5" /> AI OP-ENGINE IS ACTIVE
          </div>
          <h1 className="text-4xl font-extrabold text-black dark:text-white tracking-tight leading-tight">
            International Sales Operating System
          </h1>
          <p className="text-gray-700 dark:text-zinc-300 text-sm md:text-base font-medium max-w-xl">
            Discover profitable global markets, score client websites instantly with AI, and manage your high-value outreach pipeline.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <button 
              onClick={() => onNavigate('discovery')}
              className="border-[2px] border-black dark:border-white bg-white dark:bg-zinc-800 hover:bg-gray-100 dark:hover:bg-zinc-700 text-black dark:text-white px-4 py-2 rounded-xl font-bold transition-all flex items-center gap-2 text-xs cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,1)]"
            >
              <Building className="w-4 h-4 text-[#0F3D91] dark:text-indigo-400" /> Discover Businesses
            </button>
            <button 
              onClick={() => onNavigate('website-audit')}
              className="border-[2px] border-black dark:border-white bg-white dark:bg-zinc-800 hover:bg-gray-100 dark:hover:bg-zinc-700 text-black dark:text-white px-4 py-2 rounded-xl font-bold transition-all flex items-center gap-2 text-xs cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,1)]"
            >
              <Target className="w-4 h-4 text-[#0F3D91] dark:text-indigo-400" /> Audit any Website
            </button>
          </div>
        </div>
        {/* Abstract background shapes */}
        <div className="absolute right-[-20px] bottom-[-20px] w-64 h-64 border-[6px] border-black dark:border-white rounded-full opacity-10 pointer-events-none"></div>
      </div>

      {/* Proactive AI Daily Briefing Component */}
      <div className="border-[3px] border-black dark:border-white bg-gradient-to-br from-indigo-50/60 to-purple-50/60 dark:from-zinc-900 dark:to-zinc-950 p-6 rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b-2 border-black dark:border-zinc-700 pb-3 gap-3">
          <div className="flex items-center gap-2.5">
            <div className="border-[2px] border-black dark:border-zinc-700 bg-white dark:bg-zinc-800 p-2 rounded-xl">
              <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400 animate-pulse" />
            </div>
            <div>
              <h3 className="text-lg font-black text-indigo-950 dark:text-white">Proactive Morning Briefing</h3>
              <p className="text-xs text-indigo-900/60 dark:text-zinc-400 font-semibold">AI-synthesized sales intelligence & follow-up recommendations</p>
            </div>
          </div>
          <button 
            onClick={fetchBriefing}
            disabled={loadingBriefing}
            className="border-[2px] border-black dark:border-white bg-white dark:bg-zinc-800 hover:bg-gray-100 dark:hover:bg-zinc-700 p-2 rounded-xl text-xs font-bold font-mono transition-all flex items-center gap-1.5 cursor-pointer shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] dark:shadow-[1px_1px_0px_0px_rgba(255,255,255,1)] disabled:opacity-50"
          >
            {loadingBriefing ? 'SYNCHRONIZING...' : 'REFRESH'}
          </button>
        </div>

        {loadingBriefing ? (
          <div className="py-8 text-center space-y-3 font-mono">
            <div className="w-8 h-8 border-4 border-[#0F3D91] dark:border-indigo-400 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-xs font-bold text-gray-500">Orchestrating multi-agent database check & pipeline forecast...</p>
          </div>
        ) : briefing ? (
          <div className="space-y-4">
            {/* Summary bubble */}
            <div className="border-[2px] border-black dark:border-zinc-700 bg-white dark:bg-zinc-850 p-4 rounded-xl relative shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,0.05)]">
              <span className="absolute -top-2.5 left-4 border border-black dark:border-white bg-indigo-600 text-white font-mono text-[9px] font-bold px-2 py-0.5 rounded-full uppercase">Today's Focus</span>
              <p className="text-xs md:text-sm text-gray-800 dark:text-zinc-200 leading-relaxed font-semibold italic mt-1">
                "{briefing.summary}"
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Follow-ups column */}
              <div className="border-[2px] border-black dark:border-zinc-700 bg-white/60 dark:bg-zinc-800/20 p-4 rounded-xl space-y-2">
                <h4 className="text-[10px] font-mono font-black text-indigo-900 dark:text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" /> High-Priority Follow-ups
                </h4>
                <div className="space-y-2">
                  {briefing.followUpsDue?.length > 0 ? (
                    briefing.followUpsDue.map((f: any, idx: number) => (
                      <div key={idx} className="border border-black dark:border-zinc-700 bg-white dark:bg-zinc-800 p-2.5 rounded-xl flex justify-between items-center text-xs shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] dark:shadow-none">
                        <div>
                          <p className="font-extrabold text-black dark:text-white">{f.company}</p>
                          <p className="text-[10px] text-gray-500 font-mono">{f.task} ({f.contact})</p>
                        </div>
                        <span className="text-[10px] font-bold text-red-600 dark:text-red-400 font-mono uppercase bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 px-1.5 py-0.5 rounded">
                          {f.priority || 'High'}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-gray-500 font-mono italic">No outstanding follow-ups flagged for today.</p>
                  )}
                </div>
              </div>

              {/* Opportunities column */}
              <div className="border-[2px] border-black dark:border-zinc-700 bg-white/60 dark:bg-zinc-800/20 p-4 rounded-xl space-y-2">
                <h4 className="text-[10px] font-mono font-black text-[#0F3D91] dark:text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5" /> Trending Opportunities
                </h4>
                <div className="space-y-2">
                  {briefing.trendingMarketOpportunities?.map((o: any, idx: number) => (
                    <div key={idx} className="border border-black dark:border-zinc-700 bg-white dark:bg-zinc-800 p-2.5 rounded-xl text-xs shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] dark:shadow-none space-y-1">
                      <p className="font-extrabold text-black dark:text-white flex items-center justify-between">
                        {o.title}
                        <span className="inline-block w-2 h-2 rounded-full bg-indigo-500"></span>
                      </p>
                      <p className="text-[10px] text-gray-600 dark:text-zinc-400 leading-normal">{o.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recommended action advice */}
            <div className="border-[2px] border-black dark:border-zinc-700 bg-indigo-950 dark:bg-zinc-900 text-indigo-100 p-3.5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-none">
              <div className="space-y-0.5">
                <p className="text-[9px] font-mono font-extrabold text-indigo-400 uppercase tracking-widest">Recommended Strategic Action</p>
                <p className="text-xs font-bold text-white">{briefing.recommendedAction}</p>
              </div>
              <button 
                onClick={() => onNavigate('crm')}
                className="border border-white bg-indigo-800 hover:bg-indigo-700 text-white font-bold text-xs px-3.5 py-1.5 rounded-lg transition-all self-start sm:self-auto cursor-pointer"
              >
                Execute Now
              </button>
            </div>
          </div>
        ) : (
          <p className="text-xs text-gray-500 font-mono text-center py-4">Briefing details unavailable. Press Refresh to load.</p>
        )}
      </div>

      {/* Dynamic CRM Pipeline Analytics Sparklines Summary Card */}
      <div className="border-[3px] border-black dark:border-white bg-[#F0FDFA] dark:bg-zinc-900/45 p-6 rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b-2 border-black dark:border-zinc-700 pb-3 gap-2">
          <div>
            <h3 className="text-lg font-black text-teal-950 dark:text-teal-400 flex items-center gap-2">
              <Activity className="w-5 h-5 text-teal-600 dark:text-teal-400 animate-pulse" />
              CRM Pipeline Analytics Summary Hub
            </h3>
            <p className="text-xs text-teal-900 dark:text-zinc-300 font-semibold">
              Real-time sales velocity metrics powered by live lead index data.
            </p>
          </div>
          <span className="border-[2px] border-black dark:border-white bg-white dark:bg-zinc-800 text-black dark:text-white font-mono text-[10px] font-bold px-2.5 py-1 rounded-xl uppercase self-start sm:self-auto shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
            Telemetry Live
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Total Revenue Pipeline */}
          <div className="border-[2px] border-black dark:border-zinc-700 bg-white dark:bg-zinc-800/60 p-4 rounded-xl flex items-center justify-between gap-4 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,0.1)]">
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold text-gray-400 dark:text-zinc-400 uppercase tracking-wider block">Total Revenue Pipeline</span>
              <p className="text-2xl font-black text-black dark:text-white font-mono">${totalRevenuePipeline.toLocaleString()}</p>
              <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-bold block">✓ Combined deal capacity</span>
            </div>
            <div className="flex flex-col items-end gap-1">
              <Sparkline data={revenueTrend} color="#0D9488" />
              <span className="text-[9px] font-mono font-bold text-gray-400 dark:text-zinc-500">running forecast</span>
            </div>
          </div>

          {/* Card 2: Active Lead Count */}
          <div className="border-[2px] border-black dark:border-zinc-700 bg-white dark:bg-zinc-800/60 p-4 rounded-xl flex items-center justify-between gap-4 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,0.1)]">
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold text-gray-400 dark:text-zinc-400 uppercase tracking-wider block">Active Lead Count</span>
              <p className="text-2xl font-black text-black dark:text-white font-mono">{activeLeadCount} Leads</p>
              <span className="text-[10px] font-mono text-indigo-600 dark:text-indigo-400 font-bold block">✓ Excludes lost deals</span>
            </div>
            <div className="flex flex-col items-end gap-1">
              <Sparkline data={activeLeadsTrend} color="#4F46E5" />
              <span className="text-[9px] font-mono font-bold text-gray-400 dark:text-zinc-500">lead volume path</span>
            </div>
          </div>

          {/* Card 3: Average AI Score */}
          <div className="border-[2px] border-black dark:border-zinc-700 bg-white dark:bg-zinc-800/60 p-4 rounded-xl flex items-center justify-between gap-4 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,0.1)]">
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold text-gray-400 dark:text-zinc-400 uppercase tracking-wider block">Average AI Score</span>
              <p className="text-2xl font-black text-black dark:text-white font-mono">{averageAiScore}%</p>
              <span className="text-[10px] font-mono text-amber-600 dark:text-amber-400 font-bold block">✓ Prospect fitness ratio</span>
            </div>
            <div className="flex flex-col items-end gap-1">
              <Sparkline data={aiScoresTrend} color="#D97706" />
              <span className="text-[9px] font-mono font-bold text-gray-400 dark:text-zinc-500">qualification trend</span>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Leads */}
        <div 
          onClick={() => onNavigate('crm')}
          className="border-[3px] border-black dark:border-white bg-[#EAF4FF] dark:bg-zinc-900 p-6 rounded-2xl hover:translate-y-[-2px] transition-all cursor-pointer flex justify-between items-start shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] dark:shadow-[3px_3px_0px_0px_rgba(255,255,255,1)]"
        >
          <div className="space-y-2">
            <p className="font-mono text-xs font-bold text-[#0F3D91] dark:text-indigo-400 uppercase tracking-wider">Total Leads</p>
            <p className="text-3xl font-extrabold text-black dark:text-white">{totalLeadsCount}</p>
            <p className="text-xs font-semibold text-green-700 dark:text-green-400 flex items-center gap-1">
              <ArrowUpRight className="w-3.5 h-3.5" /> +12.4% this month
            </p>
          </div>
          <div className="border-[2px] border-black dark:border-white bg-white dark:bg-zinc-800 p-3 rounded-xl text-black dark:text-white">
            <Users className="w-6 h-6 text-[#0F3D91] dark:text-indigo-400" />
          </div>
        </div>

        {/* Qualified Leads */}
        <div 
          onClick={() => onNavigate('crm')}
          className="border-[3px] border-black dark:border-white bg-white dark:bg-zinc-900 p-6 rounded-2xl hover:translate-y-[-2px] transition-all cursor-pointer flex justify-between items-start shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] dark:shadow-[3px_3px_0px_0px_rgba(255,255,255,1)]"
        >
          <div className="space-y-2">
            <p className="font-mono text-xs font-bold text-gray-500 dark:text-zinc-400 uppercase tracking-wider">Qualified Leads</p>
            <p className="text-3xl font-extrabold text-black dark:text-white">{qualifiedLeadsCount}</p>
            <p className="text-xs font-semibold text-gray-500 dark:text-zinc-400 font-mono">
              Stage conversion: 58%
            </p>
          </div>
          <div className="border-[2px] border-black dark:border-white bg-[#EAF4FF] dark:bg-zinc-800 p-3 rounded-xl text-black dark:text-white">
            <Target className="w-6 h-6 text-[#0F3D91] dark:text-[#EAF4FF]" />
          </div>
        </div>

        {/* Revenue Forecast */}
        <div 
          onClick={() => onNavigate('analytics')}
          className="border-[3px] border-black dark:border-white bg-[#0F3D91] dark:bg-zinc-800 text-white p-6 rounded-2xl hover:translate-y-[-2px] transition-all cursor-pointer flex justify-between items-start shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] dark:shadow-[3px_3px_0px_0px_rgba(255,255,255,1)]"
        >
          <div className="space-y-2">
            <p className="font-mono text-xs font-bold text-white/85 dark:text-zinc-400 uppercase tracking-wider">Pipeline Yield</p>
            <p className="text-3xl font-extrabold text-white">${Math.round(revenueForecast).toLocaleString()}</p>
            <p className="text-xs font-semibold text-green-300 dark:text-green-400 flex items-center gap-1">
              <ArrowUpRight className="w-3.5 h-3.5" /> Prob weighted value
            </p>
          </div>
          <div className="border-[2px] border-black dark:border-white bg-[#4169E1] dark:bg-zinc-700 p-3 rounded-xl">
            <TrendingUp className="w-6 h-6 text-white" />
          </div>
        </div>

        {/* Win Rate */}
        <div 
          onClick={() => onNavigate('analytics')}
          className="border-[3px] border-black dark:border-white bg-[#4169E1] dark:bg-indigo-950 text-white p-6 rounded-2xl hover:translate-y-[-2px] transition-all cursor-pointer flex justify-between items-start shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] dark:shadow-[3px_3px_0px_0px_rgba(255,255,255,1)]"
        >
          <div className="space-y-2">
            <p className="font-mono text-xs font-bold text-white/85 dark:text-zinc-400 uppercase tracking-wider">CRM Win Rate</p>
            <p className="text-3xl font-extrabold text-white">{winRate}%</p>
            <p className="text-xs font-semibold text-green-200 dark:text-green-400 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Industry top 10%
            </p>
          </div>
          <div className="border-[2px] border-black dark:border-white bg-[#0F3D91] dark:bg-zinc-800 p-3 rounded-xl">
            <Award className="w-6 h-6 text-white" />
          </div>
        </div>
      </div>

      {/* Interactive Operations & Pipeline Intelligence Layer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Geographic Heat Map Widget (Google Maps Platform) - Spans 7 cols */}
        <div className="lg:col-span-7 flex flex-col">
          <GoogleMapsVisualization 
            leads={leads.filter(lead => lead.aiScore >= minScoreFilter && (!showWonOnly || lead.status === 'Won'))}
            onSelectLead={(lead) => {
              onSelectLead(lead);
              onNavigate('crm');
            }}
          />
        </div>

        {/* Sales Pipeline Funnel (Recharts) - Spans 5 cols */}
        <div className="lg:col-span-5 border-[3px] border-black dark:border-white bg-white dark:bg-zinc-900 rounded-2xl p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] flex flex-col justify-between space-y-4">
          <div className="border-b-2 border-black dark:border-zinc-700 pb-3">
            <h3 className="text-base font-black text-[#0F3D91] dark:text-indigo-400 flex items-center gap-1.5 uppercase font-mono">
              <TrendingUp className="w-5 h-5 text-[#0F3D91] dark:text-indigo-400" /> Sales Pipeline Funnel
            </h3>
            <p className="text-[10px] text-gray-500 dark:text-zinc-400 font-bold uppercase">Dynamic pipeline stage yield tracking via Recharts</p>
          </div>

          {/* Recharts Funnel Chart Viewport */}
          <div className="h-[250px] relative flex items-center justify-center bg-gray-50 dark:bg-zinc-950 p-2.5 border-2 border-black rounded-xl">
            {leads.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <FunnelChart>
                  <RechartsTooltip 
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-white dark:bg-zinc-800 border-2 border-black p-3.5 rounded-xl shadow-md font-mono text-[10px] text-black dark:text-white space-y-1">
                            <p className="font-extrabold text-[#0F3D91] dark:text-indigo-400 uppercase border-b border-gray-100 dark:border-zinc-700 pb-1">{data.name}</p>
                            <p>Active Volume: <strong>{data.value} Lead{data.value !== 1 ? 's' : ''}</strong></p>
                            <p>Estimated Yield: <strong className="text-emerald-600 dark:text-emerald-400">${data.yieldVal.toLocaleString()}</strong></p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Funnel
                    dataKey="value"
                    data={[
                      { value: leads.filter(l => l.status === 'New').length, name: '1. New Prospect', yieldVal: leads.filter(l => l.status === 'New').reduce((s, x) => s + x.revenuePotential, 0), fill: '#6366F1' },
                      { value: leads.filter(l => l.status === 'Contacted').length, name: '2. Contacted', yieldVal: leads.filter(l => l.status === 'Contacted').reduce((s, x) => s + x.revenuePotential, 0), fill: '#3B82F6' },
                      { value: leads.filter(l => ['Qualified', 'Meeting Scheduled'].includes(l.status)).length, name: '3. Qualified / Sync', yieldVal: leads.filter(l => ['Qualified', 'Meeting Scheduled'].includes(l.status)).reduce((s, x) => s + x.revenuePotential, 0), fill: '#06B6D4' },
                      { value: leads.filter(l => ['Proposal Sent', 'Negotiation'].includes(l.status)).length, name: '4. In Negotiation', yieldVal: leads.filter(l => ['Proposal Sent', 'Negotiation'].includes(l.status)).reduce((s, x) => s + x.revenuePotential, 0), fill: '#F59E0B' },
                      { value: leads.filter(l => l.status === 'Won').length, name: '5. Closed Won', yieldVal: leads.filter(l => l.status === 'Won').reduce((s, x) => s + x.revenuePotential, 0), fill: '#10B981' }
                    ].filter(stage => stage.value >= 0)}
                    isAnimationActive
                  >
                    <LabelList 
                      position="right" 
                      fill="currentColor" 
                      dataKey="name" 
                      className="text-[9px] font-bold font-mono text-black dark:text-white" 
                    />
                  </Funnel>
                </FunnelChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-xs text-gray-400 font-mono italic">No CRM pipeline data loaded.</p>
            )}
          </div>

          {/* Quick Conversion Statistics bottom block */}
          <div className="grid grid-cols-2 gap-3.5 text-center text-xs font-mono">
            <div className="bg-gray-50 dark:bg-zinc-900 border-2 border-black p-2 rounded-xl">
              <span className="text-[8px] text-gray-400 uppercase font-bold block">Closing Speed</span>
              <p className="font-extrabold text-[#0F3D91] dark:text-indigo-300">14.2 Days Avg</p>
            </div>
            <div className="bg-gray-50 dark:bg-zinc-900 border-2 border-black p-2 rounded-xl">
              <span className="text-[8px] text-gray-400 uppercase font-bold block">Qualified to Close Ratio</span>
              <p className="font-extrabold text-green-600 dark:text-green-400">76.8% Success</p>
            </div>
          </div>
        </div>

      </div>

      {/* Best Performers Stats Banner */}
      <div className="border-[3px] border-black dark:border-white bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] dark:shadow-[3px_3px_0px_0px_rgba(255,255,255,1)]">
        <div className="border-b-[3px] border-black dark:border-zinc-700 bg-[#EAF4FF] dark:bg-zinc-800 px-6 py-3 font-mono text-xs font-bold text-black dark:text-white uppercase tracking-wider">
          💡 Market Intelligence Diagnostics
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 divide-y-[3px] md:divide-y-0 md:divide-x-[3px] divide-black dark:divide-zinc-700">
          <div className="p-6 flex items-center gap-4">
            <div className="border-[2px] border-black dark:border-zinc-700 bg-[#EAF4FF] dark:bg-zinc-800 p-2.5 rounded-xl text-[#0F3D91] dark:text-indigo-400">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-500 dark:text-zinc-400 font-mono">TOP TARGET MARKET</p>
              <p className="text-sm font-extrabold text-black dark:text-white">{bestCountry}</p>
            </div>
          </div>
          <div className="p-6 flex items-center gap-4">
            <div className="border-[2px] border-black dark:border-zinc-700 bg-[#EAF4FF] dark:bg-zinc-800 p-2.5 rounded-xl text-[#0F3D91] dark:text-indigo-400">
              <Building className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-500 dark:text-zinc-400 font-mono">TOP GROWTH CITY</p>
              <p className="text-sm font-extrabold text-black dark:text-white">{bestCity}</p>
            </div>
          </div>
          <div className="p-6 flex items-center gap-4">
            <div className="border-[2px] border-black dark:border-zinc-700 bg-[#EAF4FF] dark:bg-zinc-800 p-2.5 rounded-xl text-[#0F3D91] dark:text-indigo-400">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-500 dark:text-zinc-400 font-mono">HIGH-MARGIN SERVICE</p>
              <p className="text-sm font-extrabold text-black dark:text-white">{bestService}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Dashboard Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Hand: AI Intelligence Recommendations */}
        <div className="lg:col-span-8 space-y-6">
          <div className="border-[3px] border-black dark:border-white bg-white dark:bg-zinc-900 rounded-2xl p-6 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] dark:shadow-[3px_3px_0px_0px_rgba(255,255,255,1)]">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 mb-6">
              <h2 className="text-xl font-extrabold text-[#0F3D91] dark:text-indigo-400 flex items-center gap-2">
                <Sparkles className="w-5 h-5" /> AI Opportunity Recommendations
              </h2>
              <div className="flex border-[2px] border-black dark:border-zinc-700 rounded-xl overflow-hidden font-mono text-xs max-w-max">
                <button 
                  onClick={() => setActiveTab('all')}
                  className={`px-3 py-1.5 font-bold transition-all cursor-pointer ${activeTab === 'all' ? 'bg-[#0F3D91] dark:bg-indigo-600 text-white' : 'bg-white dark:bg-zinc-800 text-black dark:text-zinc-300'}`}
                >
                  All Alerts
                </button>
                <button 
                  onClick={() => setActiveTab('high_priority')}
                  className={`px-3 py-1.5 font-bold transition-all cursor-pointer ${activeTab === 'high_priority' ? 'bg-[#0F3D91] dark:bg-indigo-600 text-white' : 'bg-white dark:bg-zinc-800 text-black dark:text-zinc-300'}`}
                >
                  High Priority
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {aiRecommendations
                .filter(rec => activeTab === 'all' || rec.id === 'r2')
                .map((rec) => (
                  <div 
                    key={rec.id} 
                    className="border-[2px] border-black dark:border-zinc-700 p-5 rounded-2xl bg-[#EAF4FF] dark:bg-zinc-800/50 relative hover:translate-x-[2px] transition-transform"
                  >
                    <div className="space-y-2 pr-24">
                      <h3 className="font-extrabold text-black dark:text-white text-sm md:text-base flex items-center gap-2">
                        <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#22C55E] border border-black dark:border-white"></span>
                        {rec.title}
                      </h3>
                      <p className="text-xs md:text-sm text-gray-700 dark:text-zinc-300 leading-relaxed font-medium">
                        {rec.description}
                      </p>
                    </div>
                    <button 
                      onClick={() => onNavigate(rec.targetView)}
                      className="absolute right-5 top-5 border-[2px] border-black dark:border-zinc-600 bg-white dark:bg-zinc-900 hover:bg-gray-100 dark:hover:bg-zinc-800 text-black dark:text-white px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer"
                    >
                      {rec.actionLabel}
                    </button>
                  </div>
                ))}
            </div>
          </div>

          {/* CRM High Priority Opportunity Lead Cards */}
          <div className="border-[3px] border-black dark:border-white bg-white dark:bg-zinc-900 rounded-2xl p-6 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] dark:shadow-[3px_3px_0px_0px_rgba(255,255,255,1)]">
            <h2 className="text-xl font-extrabold text-[#0F3D91] dark:text-indigo-400 mb-4 flex items-center gap-2">
              <Target className="w-5 h-5" /> Top Sales Pipeline Opportunities
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {leads.slice(0, 2).map((lead) => (
                <div 
                  key={lead.id}
                  onClick={() => {
                    onSelectLead(lead);
                    onNavigate('crm');
                  }}
                  className="border-[2px] border-black dark:border-zinc-700 p-4 rounded-2xl bg-white dark:bg-zinc-850 hover:bg-[#EAF4FF]/30 dark:hover:bg-zinc-800/40 cursor-pointer transition-all space-y-3 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-black dark:text-white text-sm">{lead.company}</h4>
                      <p className="text-xs text-gray-500 dark:text-zinc-400 font-mono">{lead.city}, {lead.country}</p>
                    </div>
                    <span className="border-[2px] border-black dark:border-zinc-600 bg-[#EAF4FF] dark:bg-zinc-700 text-[#0F3D91] dark:text-indigo-300 px-2 py-0.5 rounded-xl text-xs font-mono font-bold">
                      {lead.aiScore}%
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <div>
                      <span className="text-gray-500 dark:text-zinc-400 font-mono">Value: </span>
                      <span className="font-extrabold text-black dark:text-white">${lead.revenuePotential.toLocaleString()}</span>
                    </div>
                    <span className="border border-black dark:border-zinc-600 bg-green-100 dark:bg-green-950/50 text-green-800 dark:text-green-300 px-2.5 py-0.5 rounded-xl text-[10px] font-bold">
                      {lead.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Hand: Activity Streams and Upcoming Tasks */}
        <div className="lg:col-span-4 space-y-6">
          {/* Recent Operations log */}
          <div className="border-[3px] border-black dark:border-white bg-white dark:bg-zinc-900 rounded-2xl p-6 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] dark:shadow-[3px_3px_0px_0px_rgba(255,255,255,1)]">
            <h2 className="text-lg font-extrabold text-[#0F3D91] dark:text-indigo-400 mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5" /> Sales Activity Stream
            </h2>
            <div className="space-y-4">
              {recentActivities.map((act) => (
                <div key={act.id} className="border-b border-gray-100 dark:border-zinc-800 pb-3 last:border-b-0 last:pb-0 space-y-1">
                  <div className="flex justify-between text-[11px] font-mono text-gray-400 dark:text-zinc-500 font-bold">
                    <span>{act.type}</span>
                    <span>{act.date}</span>
                  </div>
                  <p className="text-xs text-gray-700 dark:text-zinc-300 font-medium">
                    {act.text}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Dedicated Upcoming Tasks Section */}
          <div className="border-[3px] border-black dark:border-white bg-white dark:bg-zinc-900 rounded-2xl p-6 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] dark:shadow-[3px_3px_0px_0px_rgba(255,255,255,1)]">
            <h2 className="text-lg font-extrabold text-[#0F3D91] dark:text-indigo-400 mb-4 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-500" /> Upcoming Tasks
            </h2>
            
            {allUpcomingTasks.length === 0 ? (
              <div className="border-[2px] border-dashed border-gray-300 dark:border-zinc-800 rounded-xl py-6 flex flex-col items-center justify-center text-center px-4">
                <p className="text-xs text-gray-400 font-mono italic">No pending tasks.</p>
                <p className="text-[10px] text-gray-400 font-mono mt-1">Try saying "remind me to call David in 3 days" to the AI Companion!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {allUpcomingTasks.map((task) => (
                  <div 
                    key={task.id}
                    className="border-[2px] border-black dark:border-zinc-700 p-3.5 rounded-2xl bg-white dark:bg-zinc-850 hover:bg-[#EAF4FF]/40 dark:hover:bg-zinc-800/80 cursor-pointer transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-start gap-3"
                    onClick={() => {
                      onSelectLead(task.lead);
                      onNavigate('crm');
                    }}
                  >
                    <input 
                      type="checkbox"
                      checked={task.completed}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => {
                        e.stopPropagation();
                        if (onUpdateLead) {
                          const updatedLead = {
                            ...task.lead,
                            tasks: task.lead.tasks.map(t => t.id === task.id ? { ...t, completed: true } : t)
                          };
                          onUpdateLead(updatedLead);
                        }
                      }}
                      className="mt-1 w-4 h-4 border-2 border-black dark:border-zinc-600 rounded cursor-pointer accent-[#0F3D91] shrink-0"
                    />
                    <div className="flex-1 min-w-0 space-y-1">
                      <p className="text-xs font-extrabold text-black dark:text-white truncate">{task.title}</p>
                      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10px] font-mono text-gray-500 dark:text-zinc-400">
                        <span className="uppercase font-bold text-indigo-600 dark:text-indigo-400 truncate max-w-[120px]">{task.leadCompany}</span>
                        <span>•</span>
                        <span>Due: {task.dueDate}</span>
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-lg text-[8px] font-mono font-bold border shrink-0 ${
                      task.priority === 'High' ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/20' :
                      task.priority === 'Medium' ? 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/20' :
                      'bg-gray-50 text-gray-600 border-gray-200 dark:bg-zinc-800'
                    }`}>
                      {task.priority}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Upcoming CRM Followups */}
          <div className="border-[3px] border-black dark:border-white bg-white dark:bg-zinc-900 rounded-2xl p-6 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] dark:shadow-[3px_3px_0px_0px_rgba(255,255,255,1)]">
            <h2 className="text-lg font-extrabold text-[#0F3D91] dark:text-indigo-400 mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5" /> Upcoming Follow-ups
            </h2>
            <div className="space-y-3">
              {leads.map((lead) => (
                <div 
                  key={lead.id}
                  onClick={() => {
                    onSelectLead(lead);
                    onNavigate('crm');
                  }}
                  className="flex items-center justify-between border-[2px] border-black dark:border-zinc-700 p-3.5 rounded-2xl bg-gray-50 dark:bg-zinc-800/40 hover:bg-[#EAF4FF]/40 dark:hover:bg-zinc-800/80 cursor-pointer transition-all shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                >
                  <div className="space-y-1">
                    <p className="text-xs font-extrabold text-black dark:text-white">{lead.contactPerson}</p>
                    <p className="text-[10px] font-mono text-gray-500 dark:text-zinc-400 uppercase">{lead.company}</p>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="text-xs font-mono font-bold text-[#0F3D91] dark:text-indigo-400">{lead.followUpDate}</p>
                    <p className="text-[10px] text-gray-400 dark:text-zinc-500 font-bold">{lead.status}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

