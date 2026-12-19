import React, { useState } from 'react';
import { 
  MapPin, Search, ExternalLink, Sparkles, Navigation, 
  Building2, Star, CheckCircle, Plus, Globe, ArrowUpRight,
  Compass, Loader2, AlertCircle
} from 'lucide-react';
import { LeadCRM } from '../types';

interface GroundingReview {
  reviewText: string;
}

interface GroundingPlace {
  maps?: {
    uri?: string;
    title?: string;
    placeAnswerSources?: {
      reviewSnippets?: GroundingReview[];
    };
  };
  web?: {
    uri?: string;
    title?: string;
  };
}

interface MapsGroundingExplorerProps {
  onImportLead?: (lead: Partial<LeadCRM>) => void;
  defaultCity?: string;
  defaultCountry?: string;
}

export default function MapsGroundingExplorer({
  onImportLead,
  defaultCity = 'Dubai',
  defaultCountry = 'United Arab Emirates'
}: MapsGroundingExplorerProps) {
  const [query, setQuery] = useState(`Commercial property brokerages and luxury real estate agencies in ${defaultCity}`);
  const [isLoading, setIsLoading] = useState(false);
  const [responseReply, setResponseReply] = useState<string | null>(null);
  const [groundingChunks, setGroundingChunks] = useState<GroundingPlace[]>([]);
  const [searchQueries, setSearchQueries] = useState<string[]>([]);
  const [importedUris, setImportedUris] = useState<Set<string>>(new Set());
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSearch = async (overrideQuery?: string) => {
    const q = overrideQuery || query;
    if (!q.trim()) return;

    setIsLoading(true);
    setErrorMsg(null);

    // Coordinate hints for Google Maps grounding tool
    let latitude = 25.2048;
    let longitude = 55.2708;
    if (q.toLowerCase().includes('san francisco') || q.toLowerCase().includes('california')) {
      latitude = 37.7749;
      longitude = -122.4194;
    } else if (q.toLowerCase().includes('london')) {
      latitude = 51.5074;
      longitude = -0.1278;
    } else if (q.toLowerCase().includes('singapore')) {
      latitude = 1.3521;
      longitude = 103.8198;
    }

    try {
      const res = await fetch('/api/ai/maps-grounding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q, latitude, longitude })
      });

      if (!res.ok) {
        throw new Error(`Maps grounding request failed: ${res.statusText}`);
      }

      const data = await res.json();
      setResponseReply(data.reply || '');
      setGroundingChunks(data.groundingChunks || []);
      setSearchQueries(data.searchQueries || []);
    } catch (err: any) {
      console.error('Maps Grounding search error:', err);
      setErrorMsg(err.message || 'Failed to query Google Maps grounding intelligence.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleImportToCRM = (place: GroundingPlace) => {
    const title = place.maps?.title || 'Commercial Business Lead';
    const uri = place.maps?.uri || '';
    if (uri) {
      setImportedUris(prev => new Set(prev).add(uri));
    }

    if (onImportLead) {
      onImportLead({
        company: title,
        contactPerson: 'Commercial Director',
        website: uri || 'https://google.com/maps',
        industry: query.toLowerCase().includes('estate') ? 'Real Estate' : query.toLowerCase().includes('logistic') ? 'Logistics' : 'Technology',
        country: defaultCountry,
        city: defaultCity,
        revenuePotential: 22000,
        aiScore: 88,
        priority: 'High',
        status: 'New',
        notes: [
          {
            id: `note_${Date.now()}`,
            content: `Discovered and verified via Gemini 3.8 Flash with Google Maps Grounding. Verified link: ${uri}`,
            date: new Date().toISOString().split('T')[0],
            author: 'Tahhir Ibraheem'
          }
        ]
      });
    }
  };

  const samplePresets = [
    { label: 'Dubai Marina Real Estate', q: 'Top luxury real estate agencies and brokerages near Dubai Marina, UAE' },
    { label: 'London Tech Agencies', q: 'Leading digital agencies and web design studios in Soho and Shoreditch London' },
    { label: 'SF Logistics & Freight', q: 'Freight forwarders and commercial supply chain headquarters in San Francisco, CA' },
    { label: 'Singapore FinTech Hubs', q: 'FinTech consultancies and enterprise SaaS offices in Raffles Place Singapore' }
  ];

  return (
    <div className="border-3 border-black dark:border-zinc-700 bg-white dark:bg-zinc-900 rounded-2xl p-5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.05)] space-y-5">
      
      {/* Header with Google Maps Grounding badge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-black/10 dark:border-zinc-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 dark:bg-blue-500 text-white flex items-center justify-center border-2 border-black dark:border-zinc-700 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-extrabold text-base text-black dark:text-white">
                Google Maps Grounding Intelligence
              </h3>
              <span className="bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 text-[10px] font-mono font-black px-2 py-0.5 rounded border border-emerald-400">
                gemini-3.8-flash (googleMaps)
              </span>
            </div>
            <p className="text-xs text-gray-600 dark:text-zinc-400">
              Query real-world geographic places and businesses with live Maps grounding, review snippets, and verifiable URLs.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono font-bold text-gray-500 dark:text-zinc-400">
          <MapPin className="w-4 h-4 text-red-500" />
          <span>Active Focus: {defaultCity}, {defaultCountry}</span>
        </div>
      </div>

      {/* Preset Suggestions */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-[11px] font-mono font-bold uppercase text-gray-500 dark:text-zinc-400">
          Instant Probes:
        </span>
        {samplePresets.map((preset, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => {
              setQuery(preset.q);
              handleSearch(preset.q);
            }}
            className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg border-2 border-black dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 hover:bg-blue-50 dark:hover:bg-zinc-700 transition-all text-black dark:text-zinc-200 cursor-pointer shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] active:translate-y-[1px]"
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Query Search Form */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Search Google Maps for venues, agencies, or logistics hubs..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-black dark:border-zinc-700 bg-white dark:bg-zinc-950 font-sans text-xs font-semibold text-black dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,0.05)]"
          />
        </div>
        <button
          type="button"
          onClick={() => handleSearch()}
          disabled={isLoading}
          className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-mono font-black text-xs px-5 py-2.5 rounded-xl border-2 border-black dark:border-zinc-700 transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center gap-2 cursor-pointer active:translate-y-[1px]"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Grounding with Maps...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Ground with Google Maps</span>
            </>
          )}
        </button>
      </div>

      {errorMsg && (
        <div className="bg-red-50 dark:bg-red-950/30 border-2 border-red-500/40 p-3 rounded-xl text-xs text-red-700 dark:text-red-400 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Results Section */}
      {(responseReply || groundingChunks.length > 0) && (
        <div className="space-y-4 pt-2">
          
          {/* Grounded Google Maps Links (MANDATORY REQUIREMENT) */}
          {groundingChunks.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-black uppercase tracking-wider text-blue-700 dark:text-blue-400 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-red-500" />
                  Verified Google Maps Places ({groundingChunks.length})
                </span>
                <span className="text-[10px] font-mono text-gray-500 dark:text-zinc-400">
                  Direct live Maps URLs & Place Sources
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {groundingChunks.map((chunk, idx) => {
                  const place = chunk.maps;
                  if (!place) return null;
                  const isImported = place.uri ? importedUris.has(place.uri) : false;
                  const snippet = place.placeAnswerSources?.reviewSnippets?.[0]?.reviewText;

                  return (
                    <div 
                      key={idx}
                      className="border-2 border-black dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800/80 rounded-xl p-3.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,0.05)] flex flex-col justify-between gap-3 hover:border-blue-500 transition-all"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-bold text-xs text-black dark:text-white line-clamp-2">
                            {place.title || 'Verified Place Target'}
                          </h4>
                          <span className="p-1 rounded bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 shrink-0">
                            <Building2 className="w-3.5 h-3.5" />
                          </span>
                        </div>

                        {snippet && (
                          <p className="text-[11px] text-gray-600 dark:text-zinc-300 italic line-clamp-2 border-l-2 border-amber-500 pl-2">
                            "{snippet}"
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-black/10 dark:border-zinc-700">
                        {/* Direct Maps Link */}
                        {place.uri && (
                          <a
                            href={place.uri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg bg-white dark:bg-zinc-900 border border-black/20 dark:border-zinc-700 text-blue-600 dark:text-blue-400 font-mono text-[11px] font-bold hover:bg-blue-50 dark:hover:bg-zinc-800 transition-all text-center"
                          >
                            <span>Open on Maps</span>
                            <ArrowUpRight className="w-3 h-3" />
                          </a>
                        )}

                        {/* Import to CRM button */}
                        <button
                          type="button"
                          onClick={() => handleImportToCRM(chunk)}
                          disabled={isImported}
                          className={`inline-flex items-center gap-1 py-1.5 px-2.5 rounded-lg font-mono text-[11px] font-black border transition-all cursor-pointer ${
                            isImported 
                              ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border-emerald-400 cursor-default' 
                              : 'bg-emerald-600 hover:bg-emerald-700 text-white border-black dark:border-zinc-700 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]'
                          }`}
                        >
                          {isImported ? (
                            <>
                              <CheckCircle className="w-3 h-3" />
                              <span>Added</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3 h-3" />
                              <span>Add Lead</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Markdown Content Output */}
          {responseReply && (
            <div className="bg-gray-50 dark:bg-zinc-950 p-4 rounded-xl border-2 border-black/20 dark:border-zinc-800 font-sans text-xs text-gray-800 dark:text-zinc-200 leading-relaxed space-y-2 whitespace-pre-wrap">
              {responseReply}
            </div>
          )}

        </div>
      )}

    </div>
  );
}
