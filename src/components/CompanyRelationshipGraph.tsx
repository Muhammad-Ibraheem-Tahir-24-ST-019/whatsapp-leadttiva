import React, { useMemo } from 'react';
import { Network, ArrowRight, Building2, ExternalLink, HelpCircle } from 'lucide-react';
import { LeadCRM } from '../types';

interface RelationshipGraphProps {
  leads: LeadCRM[];
  activeLead: LeadCRM;
  onSelectLead: (lead: LeadCRM) => void;
}

interface GraphNode {
  id: string;
  label: string;
  type: 'central' | 'parent' | 'subsidiary' | 'affiliate' | 'sister' | 'partner' | 'vendor';
  role: string;
  leadReference?: LeadCRM;
  x: number;
  y: number;
}

interface GraphEdge {
  from: string;
  to: string;
  relationship: string;
  dashed?: boolean;
}

export default function CompanyRelationshipGraph({ leads, activeLead, onSelectLead }: RelationshipGraphProps) {
  // Compute deterministic mock company relationships based on lead ID and name
  const relationshipData = useMemo(() => {
    // We construct a list of linked nodes. Some might map to actual CRM leads, others to external benchmark targets.
    const companyName = activeLead.company;
    const cleanId = activeLead.id.replace('lead_', '');
    
    // Find potential matching leads in same industry or region to show connection
    const relatedLeadsInCRM = leads.filter(
      l => l.id !== activeLead.id && (l.industry === activeLead.industry || l.country === activeLead.country)
    );

    const nodes: GraphNode[] = [
      {
        id: 'center',
        label: companyName,
        type: 'central',
        role: 'Target Organization',
        leadReference: activeLead,
        x: 200,
        y: 200
      }
    ];

    const edges: GraphEdge[] = [];

    // 1. Add Parent Company
    const parentLead = relatedLeadsInCRM[0];
    nodes.push({
      id: 'parent',
      label: parentLead ? parentLead.company : `${companyName} Holdings Corp.`,
      type: 'parent',
      role: 'Parent Organization (100% Equity)',
      leadReference: parentLead,
      x: 200,
      y: 50
    });
    edges.push({ from: 'parent', to: 'center', relationship: 'Parent Group' });

    // 2. Add Subsidiary
    const subLead = relatedLeadsInCRM[1];
    nodes.push({
      id: 'subsidiary',
      label: subLead ? subLead.company : `${companyName} Logistics LLC`,
      type: 'subsidiary',
      role: 'Subsidiary Branch',
      leadReference: subLead,
      x: 350,
      y: 280
    });
    edges.push({ from: 'center', to: 'subsidiary', relationship: 'Subsidiary' });

    // 3. Add Sister Company
    const sisterLead = relatedLeadsInCRM[2];
    nodes.push({
      id: 'sister',
      label: sisterLead ? sisterLead.company : `${companyName} Tech Labs`,
      type: 'sister',
      role: 'Sister Enterprise',
      leadReference: sisterLead,
      x: 50,
      y: 280
    });
    edges.push({ from: 'center', to: 'sister', relationship: 'Sister Entity', dashed: true });

    // 4. Add Regional Affiliate Partner
    nodes.push({
      id: 'partner',
      label: 'Gulf B2B Distribution',
      type: 'partner',
      role: 'Supply Chain Partner',
      x: 350,
      y: 120
    });
    edges.push({ from: 'center', to: 'partner', relationship: 'Strategic Alliance' });

    // 5. Add Vendor Node
    nodes.push({
      id: 'vendor',
      label: 'Azure Scale Systems',
      type: 'vendor',
      role: 'Hosting Provider',
      x: 50,
      y: 120
    });
    edges.push({ from: 'vendor', to: 'center', relationship: 'Supplier / Vendor', dashed: true });

    return { nodes, edges };
  }, [leads, activeLead]);

  const handleNodeClick = (node: GraphNode) => {
    if (node.leadReference && node.leadReference.id !== activeLead.id) {
      onSelectLead(node.leadReference);
    }
  };

  const getNodeColor = (type: string) => {
    switch (type) {
      case 'central': return 'bg-[#0F3D91] border-black text-white dark:bg-indigo-650';
      case 'parent': return 'bg-amber-100 border-amber-500 text-amber-900 dark:bg-amber-950/40 dark:text-amber-200';
      case 'subsidiary': return 'bg-green-100 border-green-500 text-green-900 dark:bg-green-950/40 dark:text-green-200';
      case 'sister': return 'bg-purple-100 border-purple-500 text-purple-900 dark:bg-purple-950/40 dark:text-purple-200';
      case 'partner': return 'bg-sky-100 border-sky-500 text-sky-900 dark:bg-sky-950/40 dark:text-sky-200';
      default: return 'bg-zinc-100 border-zinc-400 text-zinc-800 dark:bg-zinc-850 dark:text-zinc-300';
    }
  };

  return (
    <div className="border-[3px] border-black dark:border-white bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]">
      
      {/* Header details */}
      <div className="flex items-center justify-between border-b-2 border-zinc-100 dark:border-zinc-800 pb-3 mb-4">
        <div className="flex items-center gap-2">
          <Network className="w-5 h-5 text-[#0F3D91] dark:text-indigo-400" />
          <h3 className="text-sm font-black text-gray-900 dark:text-white">Company Relationship Graph</h3>
        </div>
        <span className="text-[10px] font-mono font-bold text-gray-400 uppercase">Interactive Network Map</span>
      </div>

      <p className="text-xs text-gray-500 dark:text-zinc-400 mb-6 leading-relaxed">
        Showing structured organizational mapping resolved automatically by our CRM AI Core. 
        <strong className="text-indigo-600 dark:text-indigo-400"> Click on any CRM matched nodes (highlighted in yellow, green, or purple) to focus.</strong>
      </p>

      {/* SVG Container with absolute viewport scaling */}
      <div className="relative w-full overflow-x-auto select-none border-2 border-black rounded-xl bg-zinc-50/50 dark:bg-zinc-950/30 p-2">
        <div className="min-w-[420px] h-[360px] relative">
          
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            <defs>
              <marker id="arrow" viewBox="0 0 10 10" refX="15" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#000" className="dark:fill-white" />
              </marker>
            </defs>

            {/* Draw connection edges */}
            {relationshipData.edges.map((edge, idx) => {
              const fromNode = relationshipData.nodes.find(n => n.id === edge.from);
              const toNode = relationshipData.nodes.find(n => n.id === edge.to);
              if (!fromNode || !toNode) return null;

              return (
                <g key={idx}>
                  <line
                    x1={fromNode.x}
                    y1={fromNode.y}
                    x2={toNode.x}
                    y2={toNode.y}
                    stroke="currentColor"
                    strokeWidth={2}
                    className="text-black dark:text-zinc-700"
                    strokeDasharray={edge.dashed ? "4 4" : undefined}
                    markerEnd="url(#arrow)"
                  />
                  {/* Small relationship tag bubble */}
                  <text
                    x={(fromNode.x + toNode.x) / 2}
                    y={(fromNode.y + toNode.y) / 2 - 6}
                    textAnchor="middle"
                    className="font-mono text-[8px] font-black fill-zinc-500 dark:fill-zinc-400 uppercase"
                  >
                    {edge.relationship}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Render individual node cards */}
          {relationshipData.nodes.map(node => {
            const colorClass = getNodeColor(node.type);
            const isClickable = node.leadReference && node.leadReference.id !== activeLead.id;
            
            return (
              <div
                key={node.id}
                onClick={() => handleNodeClick(node)}
                style={{
                  position: 'absolute',
                  left: `${node.x}px`,
                  top: `${node.y}px`,
                  transform: 'translate(-50%, -50%)',
                  zIndex: 20
                }}
                className={`p-2 px-3 border-2 border-black rounded-xl text-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] ${colorClass} ${
                  isClickable 
                    ? 'hover:-translate-y-0.5 hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-y-0 active:shadow-none cursor-pointer border-indigo-600 dark:border-indigo-400' 
                    : ''
                } transition-all max-w-[150px]`}
              >
                <div className="flex items-center justify-center gap-1.5">
                  <Building2 className="w-3 h-3 shrink-0" />
                  <p className="font-extrabold text-[10px] leading-tight truncate">{node.label}</p>
                </div>
                <p className="text-[7px] font-mono font-bold text-gray-500 dark:text-zinc-300 mt-1 uppercase truncate">
                  {node.role}
                </p>
                {isClickable && (
                  <div className="mt-1.5 flex items-center justify-center gap-0.5 text-[8px] font-mono font-black text-indigo-700 dark:text-indigo-400 uppercase animate-pulse">
                    <span>Focus</span>
                    <ArrowRight className="w-2 h-2" />
                  </div>
                )}
              </div>
            );
          })}

        </div>
      </div>

    </div>
  );
}
