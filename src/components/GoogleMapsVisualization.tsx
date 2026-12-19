import React, { useState, useMemo } from 'react';
import { APIProvider, Map, AdvancedMarker, Pin, InfoWindow, useAdvancedMarkerRef } from '@vis.gl/react-google-maps';
import { MapPin, Info, Globe, AlertTriangle, Layers, Navigation } from 'lucide-react';
import { LeadCRM } from '../types';

interface MapsVisualizationProps {
  leads: LeadCRM[];
  onSelectLead?: (lead: LeadCRM) => void;
}

// Coordinate resolvers for Middle East business hubs
const DEFAULT_CENTER = { lat: 25.07, lng: 55.15 }; // Centered near Dubai Marina

export function resolveCoordinates(lead: LeadCRM) {
  if (lead.latitude && lead.longitude) {
    return { lat: lead.latitude, lng: lead.longitude };
  }
  // Deterministic fallback coordinates based on company/city to plot beautifully
  const nameHash = lead.company.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const offsetLat = ((nameHash % 100) - 50) / 1500;
  const offsetLng = ((nameHash % 80) - 40) / 1500;

  const city = (lead.city || '').toLowerCase();
  if (city.includes('riyadh')) {
    return { lat: 24.7136 + offsetLat, lng: 46.6753 + offsetLng };
  } else if (city.includes('abu dhabi')) {
    return { lat: 24.4539 + offsetLat, lng: 54.3773 + offsetLng };
  } else if (city.includes('sharjah')) {
    return { lat: 25.3463 + offsetLat, lng: 55.4209 + offsetLng };
  } else if (city.includes('khobar') || city.includes('dammam')) {
    return { lat: 26.2172 + offsetLat, lng: 50.1971 + offsetLng };
  } else if (city.includes('jeddah')) {
    return { lat: 21.5433 + offsetLat, lng: 39.1728 + offsetLng };
  } else if (city.includes('manama') || lead.country === 'Bahrain') {
    return { lat: 26.2285 + offsetLat, lng: 50.5860 + offsetLng };
  } else if (city.includes('doha') || lead.country === 'Qatar') {
    return { lat: 25.2854 + offsetLat, lng: 51.5310 + offsetLng };
  } else if (city.includes('muscat') || lead.country === 'Oman') {
    return { lat: 23.5859 + offsetLat, lng: 58.4059 + offsetLng };
  }
  // Default to Dubai hubs
  return { lat: 25.2048 + offsetLat, lng: 55.2708 + offsetLng };
}

export default function GoogleMapsVisualization({ leads, onSelectLead }: MapsVisualizationProps) {
  const [selectedLead, setSelectedLead] = useState<LeadCRM | null>(null);
  const [showSandboxKeyAlert, setShowSandboxKeyAlert] = useState(true);

  // Retrieve Google Maps API Key from injected Vite config environment
  const API_KEY =
    process.env.GOOGLE_MAPS_PLATFORM_KEY ||
    (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
    (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
    '';
  
  const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY' && API_KEY.trim().length > 10;

  // Compute color pins based on status
  const getMarkerColors = (status: string) => {
    switch (status) {
      case 'Won': return { bg: '#22C55E', border: '#15803D', text: '#fff' };
      case 'Contacted': return { bg: '#EAB308', border: '#A16207', text: '#000' };
      default: return { bg: '#EF4444', border: '#B91C1C', text: '#fff' }; // New
    }
  };

  const mapLeads = useMemo(() => {
    return leads.map(l => ({
      lead: l,
      coords: resolveCoordinates(l),
      colors: getMarkerColors(l.status)
    }));
  }, [leads]);

  // If there's no valid API Key supplied, render a stunning, fully interactive SVG dashboard map of the Gulf region
  if (!hasValidKey) {
    return (
      <div className="border-[3px] border-black dark:border-white bg-white dark:bg-zinc-900 rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] overflow-hidden flex flex-col h-[480px]">
        
        {/* Header toolbar */}
        <div className="bg-[#0F3D91] dark:bg-indigo-950 p-4 border-b-[3px] border-black text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-green-400 animate-spin-slow" />
            <div>
              <h3 className="font-extrabold text-xs tracking-tight">Geospatial Leads Distribution</h3>
              <p className="text-[8px] font-mono uppercase text-gray-300">Live Simulation Sandbox Mode</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="bg-red-500 text-white font-mono font-bold text-[8px] uppercase px-2 py-0.5 rounded">
              Mock Engine Enabled
            </span>
          </div>
        </div>

        {/* Informative setup instructions block */}
        {showSandboxKeyAlert && (
          <div className="bg-amber-50 dark:bg-amber-950/20 border-b border-amber-200 dark:border-amber-900/60 p-3 flex items-start justify-between gap-2 text-xs">
            <div className="flex items-start gap-2 text-amber-900 dark:text-amber-300">
              <AlertTriangle className="w-4.5 h-4.5 shrink-0 text-amber-500 mt-0.5" />
              <div>
                <p className="font-extrabold text-[11px] uppercase">Using High-Fidelity Vector Map Simulation</p>
                <p className="text-[10px] mt-0.5 text-gray-600 dark:text-zinc-300 leading-normal">
                  No active Google Maps Key found in environment variables. To load native Google Satellite & Street Maps: Open <strong>Settings</strong> (⚙️) → <strong>Secrets</strong> → add <code>GOOGLE_MAPS_PLATFORM_KEY</code> → paste key.
                </p>
              </div>
            </div>
            <button onClick={() => setShowSandboxKeyAlert(false)} className="text-gray-400 hover:text-black font-bold">×</button>
          </div>
        )}

        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x border-b border-zinc-200 dark:border-zinc-800">
          
          {/* Interactive GCC Region Hub Vector Grid */}
          <div className="md:col-span-2 relative bg-zinc-50 dark:bg-zinc-950/20 p-4 flex flex-col justify-center items-center overflow-hidden">
            <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.06] bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:16px_16px]" />
            
            {/* Custom stylized Middle East coast SVG outline map */}
            <svg className="w-full max-w-[340px] h-[240px] text-zinc-200 dark:text-zinc-800 pointer-events-none mb-4" viewBox="0 0 100 80">
              <path 
                d="M 10 10 Q 30 15 45 35 T 70 45 T 90 70 L 90 80 L 10 80 Z" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="1.5" 
                strokeDasharray="2 2"
              />
              <path 
                d="M 35 45 Q 40 40 50 48 T 65 35 T 80 50" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="1"
              />
            </svg>

            {/* Simulated interactive Markers overlay */}
            <div className="absolute inset-0">
              {mapLeads.map((item, index) => {
                // Compute visual responsive percentages from lat/lng values
                const lX = Math.min(Math.max((item.coords.lng - 44) * 5 + 10, 10), 90);
                const lY = Math.min(Math.max((28 - item.coords.lat) * 6 + 15, 15), 85);

                const colors = item.colors;
                const isSelected = selectedLead?.id === item.lead.id;

                return (
                  <button
                    key={index}
                    onClick={() => setSelectedLead(item.lead)}
                    style={{ left: `${lX}%`, top: `${lY}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer focus:outline-none transition-transform hover:scale-125 z-10"
                  >
                    <div className="relative">
                      <MapPin 
                        className="w-6 h-6 drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)] transition-colors" 
                        style={{ color: colors.bg, fill: colors.bg + '30' }}
                      />
                      {isSelected && (
                        <span className="absolute -inset-1.5 rounded-full border-2 border-indigo-600 animate-ping pointer-events-none" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="absolute bottom-3 left-3 bg-white/90 dark:bg-zinc-900/90 p-2.5 rounded-lg border border-black text-[9px] font-mono font-bold space-y-1">
              <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-green-500" /><span>WON STATUS (GREEN)</span></div>
              <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-yellow-500" /><span>CONTACTED STATUS (YELLOW)</span></div>
              <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-red-500" /><span>NEW STATUS (RED)</span></div>
            </div>
          </div>

          {/* Map Side info panel */}
          <div className="p-4 bg-white dark:bg-zinc-900 flex flex-col justify-between text-xs overflow-y-auto">
            {selectedLead ? (
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-extrabold text-[13px]">{selectedLead.company}</h4>
                    <p className="text-[10px] text-gray-500 font-mono mt-0.5">{selectedLead.city}, {selectedLead.country}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${
                    selectedLead.status === 'Won'
                      ? 'bg-green-100 text-green-700'
                      : selectedLead.status === 'Contacted'
                      ? 'bg-yellow-100 text-yellow-700'
                      : 'bg-red-100 text-red-700'
                  }`}>
                    {selectedLead.status}
                  </span>
                </div>

                <div className="p-3 border border-zinc-200 dark:border-zinc-800 rounded-xl bg-zinc-50/50 space-y-2">
                  <div className="flex justify-between text-[10px] font-mono">
                    <span className="text-zinc-400">Industry:</span>
                    <span className="font-bold">{selectedLead.industry}</span>
                  </div>
                  <div className="flex justify-between text-[10px] font-mono">
                    <span className="text-zinc-400">AI Score:</span>
                    <span className="font-bold text-indigo-600">{selectedLead.aiScore || 'N/A'}%</span>
                  </div>
                  <div className="flex justify-between text-[10px] font-mono">
                    <span className="text-zinc-400">Latitude:</span>
                    <span className="font-bold">{resolveCoordinates(selectedLead).lat.toFixed(4)}</span>
                  </div>
                  <div className="flex justify-between text-[10px] font-mono">
                    <span className="text-zinc-400">Longitude:</span>
                    <span className="font-bold">{resolveCoordinates(selectedLead).lng.toFixed(4)}</span>
                  </div>
                </div>

                {onSelectLead && (
                  <button
                    onClick={() => onSelectLead(selectedLead)}
                    className="w-full border-2 border-black bg-indigo-600 hover:bg-indigo-700 text-white py-1.5 rounded-xl font-bold text-[10px] uppercase cursor-pointer text-center"
                  >
                    Focus Client File
                  </button>
                )}
              </div>
            ) : (
              <div className="h-full flex flex-col justify-center items-center text-center text-gray-400 space-y-1 py-8">
                <MapPin className="w-8 h-8 text-zinc-300 dark:text-zinc-700 animate-bounce" />
                <p className="font-bold text-[11px] uppercase">Review Sales Region</p>
                <p className="text-[10px] text-gray-400 leading-relaxed max-w-[180px]">
                  Click on any map pin coordinate marker to check company details, diagnostic scores, and hub positions.
                </p>
              </div>
            )}
          </div>

        </div>

      </div>
    );
  }

  // Native Google Maps API wrapper
  return (
    <div className="border-[3px] border-black dark:border-white bg-white dark:bg-zinc-900 rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] overflow-hidden h-[480px]">
      <APIProvider apiKey={API_KEY} version="weekly">
        <Map
          defaultCenter={DEFAULT_CENTER}
          defaultZoom={11}
          mapId="DEMO_MAP_ID"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{ width: '100%', height: '100%' }}
        >
          {mapLeads.map((item, idx) => (
            <AdvancedMarker 
              key={idx} 
              position={item.coords}
              onClick={() => setSelectedLead(item.lead)}
            >
              <Pin 
                background={item.colors.bg} 
                borderColor={item.colors.border} 
                glyphColor={item.colors.text}
              />
            </AdvancedMarker>
          ))}

          {selectedLead && (
            <InfoWindow 
              position={resolveCoordinates(selectedLead)}
              onCloseClick={() => setSelectedLead(null)}
            >
              <div className="p-1 min-w-[160px] text-xs text-black">
                <strong className="block text-[11px]">{selectedLead.company}</strong>
                <p className="text-[9px] text-gray-500 mt-0.5">{selectedLead.city}, {selectedLead.country}</p>
                <div className="mt-1.5 flex justify-between items-center text-[10px]">
                  <span className="font-bold text-indigo-600">AI score: {selectedLead.aiScore || 70}%</span>
                  <span className="font-mono bg-zinc-150 p-0.5 px-1 rounded text-[8px] uppercase">{selectedLead.status}</span>
                </div>
                {onSelectLead && (
                  <button
                    onClick={() => onSelectLead(selectedLead)}
                    className="w-full mt-2 bg-[#0F3D91] text-white p-1 rounded font-bold text-[9px] uppercase cursor-pointer text-center"
                  >
                    Open Lead File
                  </button>
                )}
              </div>
            </InfoWindow>
          )}
        </Map>
      </APIProvider>
    </div>
  );
}
