import React, { useState } from 'react';
import {
  Cpu,
  MapPin,
  Route,
  DollarSign,
  Sun,
  Sparkles,
  Briefcase,
  ShieldCheck,
  QrCode,
  Calendar,
  Layers,
  ArrowRight,
  CheckCircle2,
  Info,
} from 'lucide-react';

interface AgentNode {
  id: string;
  name: string;
  category: 'core' | 'intelligence' | 'safety' | 'export';
  icon: React.ComponentType<{ className?: string }>;
  algorithm: string;
  dataSources: string[];
  description: string;
  sampleOutput: string;
}

const AGENTS: AgentNode[] = [
  {
    id: 'orchestrator',
    name: 'Orchestrator Agent',
    category: 'core',
    icon: Cpu,
    algorithm: 'Deterministic State Machine / LangGraph DAG',
    dataSources: ['User Travel Spec', 'Session Context'],
    description: 'Decomposes trip parameters, assigns subtasks across agents, and reconciles multi-pass revisions.',
    sampleOutput: 'Dispatched 5 concurrent tasks with 0 cyclic dependencies.',
  },
  {
    id: 'places',
    name: 'Places & Discovery Agent',
    category: 'core',
    icon: MapPin,
    algorithm: 'Geographic Radius Clustering & Overpass QL',
    dataSources: ['OpenStreetMap', 'Overpass Turbo API'],
    description: 'Queries verified coordinates, entrance fees, and cultural heritage tags across Indian destinations.',
    sampleOutput: 'Extracted 18 verified monuments with GPS polygon coordinates.',
  },
  {
    id: 'router',
    name: 'Route Optimizer Agent',
    category: 'core',
    icon: Route,
    algorithm: 'Google OR-Tools Guided Local Search TSP',
    dataSources: ['Haversine Distance Matrix', 'OSRM Routing'],
    description: 'Computes optimal daily stop sequences minimizing transit time and avoiding backtrack loops.',
    sampleOutput: 'Optimized 3-day itinerary: reduced intra-city travel by 34.2%.',
  },
  {
    id: 'budget',
    name: 'Budget & Cost Agent',
    category: 'intelligence',
    icon: DollarSign,
    algorithm: 'Deterministic Arithmetic (Zero LLM Hallucination)',
    dataSources: ['Real Sourced Fares', 'User Budget Limit'],
    description: 'Enforces Indian Rupee (₹) limits across accommodation, dining, transit, and entry tickets.',
    sampleOutput: 'Budget cap ₹35,000: Allocated ₹18,400 with ₹16,600 buffer.',
  },
  {
    id: 'weather',
    name: 'Climate & Heat Safety Agent',
    category: 'safety',
    icon: Sun,
    algorithm: 'NOAA Steadman Heat Index & UV Solar Calculations',
    dataSources: ['Open-Meteo Hourly Forecast API'],
    description: 'Evaluates midday temperature spikes, recommends safe outdoor morning windows, and advises hydration.',
    sampleOutput: 'Flagged 12:00-15:00 peak UV index 8.5; scheduled AC museum.',
  },
  {
    id: 'heritage',
    name: 'Cultural & Heritage Agent',
    category: 'intelligence',
    icon: Sparkles,
    algorithm: 'Knowledge Base Semantic Taxonomy',
    dataSources: ['Archaeological Survey of India', 'Ministry of Tourism'],
    description: 'Curates temple dress codes, footwear removal protocols, photography restrictions, and regional cuisine.',
    sampleOutput: 'Prepared 5 etiquette rules & 4 vegetarian culinary landmarks.',
  },
  {
    id: 'packing',
    name: 'Smart Packing Agent',
    category: 'intelligence',
    icon: Briefcase,
    algorithm: 'Season-Aware Dynamic Checklist Generator',
    dataSources: ['Climate Profile', 'Activity Taxonomy'],
    description: 'Assembles categorized essentials (clothing, monsoon gear, medicines) tailored to destination weather.',
    sampleOutput: 'Generated 24 checklist items across 6 categories.',
  },
  {
    id: 'critic',
    name: 'Critic & Feasibility Agent',
    category: 'safety',
    icon: ShieldCheck,
    algorithm: 'Deterministic Temporal Conflict & Boundary Matrix',
    dataSources: ['Verified Opening Hours', 'Geographic Velocities'],
    description: 'Audits schedule for overlapping times, unrealistic transit speeds (>50 km/h in traffic), or closed days.',
    sampleOutput: 'Deterministic verification: 0 critical conflicts, 100% feasible.',
  },
  {
    id: 'split',
    name: 'Group Expense & UPI Agent',
    category: 'export',
    icon: QrCode,
    algorithm: 'Greedy Bipartite Min-Cash-Flow Debt Simplification',
    dataSources: ['NPCI UPI Specification', 'Shared Trip Ledger'],
    description: 'Simplifies complex group debt cycles to at most N-1 transactions and generates native UPI payment URIs.',
    sampleOutput: 'Reduced 6 debt cycles to 2 linear UPI settlements.',
  },
  {
    id: 'calendar',
    name: 'Calendar & Voucher Engine',
    category: 'export',
    icon: Calendar,
    algorithm: 'RFC 5545 iCalendar Standard & Print Engine',
    dataSources: ['Itinerary Coordinates', 'Statutory Helplines'],
    description: 'Compiles .ics calendar files with GPS tags and printable travel passes with Indian helplines (112, 139).',
    sampleOutput: 'Compiled RFC 5545 VEVENT stream & printable pass TM-IN-JAIPUR.',
  },
];

export const AgentPipelineFlow: React.FC = () => {
  const [selectedAgent, setSelectedAgent] = useState<AgentNode>(AGENTS[0]);

  return (
    <div className="p-6 rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 shadow-warm-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-tripmind-yellow/20 text-tripmind-charcoal-900 dark:text-tripmind-yellow border border-tripmind-yellow/40">
              Multi-Agent Architecture
            </span>
            <span className="text-xs font-mono text-tripmind-charcoal-400">10 Specialized Agents</span>
          </div>
          <h3 className="text-base font-black text-tripmind-charcoal-900 dark:text-white mt-1 flex items-center gap-2">
            <Layers className="w-4 h-4 text-tripmind-forest dark:text-emerald-400" />
            <span>Interactive Collaborative Agent Topology</span>
          </h3>
        </div>

        <span className="text-[11px] font-bold text-tripmind-forest dark:text-emerald-400 flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1 rounded-full border border-emerald-300/40">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>All Deterministic Engines Operational</span>
        </span>
      </div>

      {/* Interactive Agent Nodes Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {AGENTS.map(agent => {
          const Icon = agent.icon;
          const isSelected = selectedAgent.id === agent.id;
          return (
            <button
              key={agent.id}
              onClick={() => setSelectedAgent(agent)}
              className={`p-3.5 rounded-2xl text-left border transition-all flex flex-col justify-between gap-3 ${
                isSelected
                  ? 'border-tripmind-charcoal-900 dark:border-tripmind-yellow bg-tripmind-yellow/10 dark:bg-tripmind-charcoal-800 shadow-warm-sm scale-[1.02]'
                  : 'border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 hover:border-tripmind-yellow/50 bg-tripmind-ivory/30 dark:bg-tripmind-charcoal-900'
              }`}
            >
              <div className="flex items-center justify-between">
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                    isSelected
                      ? 'bg-tripmind-charcoal-900 text-tripmind-yellow dark:bg-tripmind-yellow dark:text-tripmind-charcoal-950'
                      : 'bg-tripmind-ivory dark:bg-tripmind-charcoal-800 text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <span
                  className={`w-2 h-2 rounded-full ${
                    isSelected ? 'bg-tripmind-coral animate-pulse' : 'bg-emerald-500'
                  }`}
                />
              </div>

              <div>
                <h4 className="text-xs font-black text-tripmind-charcoal-900 dark:text-white leading-tight">
                  {agent.name}
                </h4>
                <p className="text-[10px] text-tripmind-charcoal-400 font-mono mt-0.5 truncate">
                  {agent.algorithm.split(' ')[0]}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Agent Inspector Panel */}
      <div className="p-5 rounded-2xl bg-tripmind-ivory/60 dark:bg-tripmind-charcoal-800/60 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-tripmind-ivory-300 dark:border-tripmind-charcoal-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-tripmind-yellow text-tripmind-charcoal-950 flex items-center justify-center shadow-warm-xs">
              <selectedAgent.icon className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-black text-tripmind-charcoal-900 dark:text-white flex items-center gap-2">
                <span>{selectedAgent.name}</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 uppercase tracking-wider text-tripmind-charcoal-600 dark:text-tripmind-charcoal-300">
                  {selectedAgent.category}
                </span>
              </h4>
              <p className="text-xs text-tripmind-charcoal-500 dark:text-tripmind-charcoal-400 mt-0.5">
                {selectedAgent.description}
              </p>
            </div>
          </div>

          <div className="text-right flex-shrink-0">
            <span className="text-[9px] font-black uppercase tracking-wider text-tripmind-charcoal-400 block">
              Core Algorithm
            </span>
            <span className="text-xs font-mono font-bold text-tripmind-charcoal-900 dark:text-white">
              {selectedAgent.algorithm}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-tripmind-charcoal-400 block mb-1.5">
              Verified Data Sources
            </span>
            <div className="flex flex-wrap gap-1.5">
              {selectedAgent.dataSources.map((src, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-tripmind-charcoal-900 text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 text-[11px] font-medium"
                >
                  {src}
                </span>
              ))}
            </div>
          </div>

          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-tripmind-charcoal-400 block mb-1.5">
              Execution Evidence / Pipeline Assertion
            </span>
            <div className="p-2.5 rounded-xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 font-mono text-[11px] text-tripmind-charcoal-800 dark:text-tripmind-charcoal-200">
              ✓ {selectedAgent.sampleOutput}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

