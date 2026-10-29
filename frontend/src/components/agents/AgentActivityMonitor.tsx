import React from 'react';
import {
  CheckCircle2,
  Clock,
  Cpu,
  AlertTriangle,
  ShieldAlert,
  Info,
  Layers,
  Database,
  ExternalLink,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { AgentEvent, AgentRun, ValidationFinding } from '../../types';
import { AgentPipelineFlow } from './AgentPipelineFlow';

interface AgentActivityMonitorProps {
  run?: AgentRun | null;
  events: AgentEvent[];
  onTriggerRun?: () => void;
  isRunning?: boolean;
}

export const AgentActivityMonitor: React.FC<AgentActivityMonitorProps> = ({
  run,
  events,
  onTriggerRun,
  isRunning = false,
}) => {
  return (
    <div className="space-y-6">
      {/* Interactive Topology Visualizer */}
      <AgentPipelineFlow />

      {/* Execution Run Summary Card */}
      {run ? (
        <div className="p-6 rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 shadow-warm-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-tripmind-coral">
                Execution Run ID:
              </span>
              <code className="text-[11px] px-2 py-0.5 rounded-md bg-tripmind-ivory dark:bg-tripmind-charcoal-800 text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300 font-mono">
                {run.id}
              </code>
            </div>
            <h3 className="text-lg font-black text-tripmind-charcoal-900 dark:text-white mt-1.5 flex items-center gap-2">
              <Cpu className="w-5 h-5 text-tripmind-yellow-600 dark:text-tripmind-yellow" />
              <span>Multi-Agent Orchestration Pipeline</span>
            </h3>
            <p className="text-xs text-tripmind-charcoal-500 dark:text-tripmind-charcoal-400 mt-1 font-medium">
              Stage: <span className="font-bold capitalize text-tripmind-charcoal-800 dark:text-tripmind-charcoal-200">{run.workflow_stage.replace('_', ' ')}</span> • Replanning loops: {run.retry_count} • Feasibility:{' '}
              <span className={`font-bold ${run.is_feasible ? 'text-tripmind-forest dark:text-emerald-400' : 'text-tripmind-coral'}`}>
                {run.is_feasible ? 'Deterministic Verified (100%)' : 'Critical Constraints Active'}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider ${
                run.status === 'completed'
                  ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300/40'
                  : run.status === 'partially_completed'
                  ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300/40'
                  : 'bg-tripmind-yellow/20 text-tripmind-charcoal-900 dark:text-tripmind-yellow border border-tripmind-yellow/40'
              }`}
            >
              {run.status.replace('_', ' ')}
            </span>

            {onTriggerRun && (
              <button
                onClick={onTriggerRun}
                disabled={isRunning}
                className="px-4 py-2 rounded-full bg-tripmind-charcoal-900 text-white dark:bg-tripmind-yellow dark:text-tripmind-charcoal-950 font-black text-xs shadow-warm-sm flex items-center gap-1.5 hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRunning ? 'animate-spin' : ''}`} />
                <span>{isRunning ? 'Planning...' : 'Re-run Graph'}</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="p-8 text-center rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 space-y-3">
          <Cpu className="w-8 h-8 text-tripmind-yellow mx-auto" />
          <h4 className="font-black text-sm text-tripmind-charcoal-900 dark:text-white">
            No Active Execution Recorded
          </h4>
          <p className="text-xs text-tripmind-charcoal-400 max-w-sm mx-auto">
            Click Generate Itinerary to launch the 12 specialized agents and inspect their live execution trace.
          </p>
        </div>
      )}

      {/* Validation Findings Table */}
      {run && run.findings && run.findings.length > 0 && (
        <div className="p-6 rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 shadow-warm-sm">
          <h4 className="text-sm font-black text-tripmind-charcoal-900 dark:text-white mb-4 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-tripmind-coral" />
            <span>Critic & Verification Audit Findings</span>
          </h4>
          <div className="divide-y divide-tripmind-ivory-200 dark:divide-tripmind-charcoal-800 text-xs font-semibold">
            {run.findings.map((f, i) => (
              <div key={i} className="py-3 flex items-start gap-3">
                {f.severity === 'critical' ? (
                  <ShieldAlert className="w-4 h-4 text-tripmind-coral flex-shrink-0 mt-0.5" />
                ) : f.severity === 'warning' ? (
                  <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                ) : (
                  <Info className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-tripmind-ivory dark:bg-tripmind-charcoal-800 text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300">
                      {f.rule_code || f.code}
                    </span>
                    <span className="font-bold text-tripmind-charcoal-900 dark:text-white">
                      Day {f.day_number || 'General'}
                    </span>
                  </div>
                  <p className="text-tripmind-charcoal-600 dark:text-tripmind-charcoal-400">{f.message}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Persisted Agent Execution Trace Timeline */}
      <div className="p-6 rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 shadow-warm-sm space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-black text-tripmind-charcoal-900 dark:text-white flex items-center gap-2">
            <Layers className="w-4 h-4 text-tripmind-forest dark:text-emerald-400" />
            <span>Persisted Multi-Agent Event Stream</span>
          </h4>
          <span className="text-[10px] font-bold text-tripmind-charcoal-400">
            {events.length} Trace Events Recorded
          </span>
        </div>

        <div className="divide-y divide-tripmind-ivory-200 dark:divide-tripmind-charcoal-800 max-h-96 overflow-y-auto">
          {events.length > 0 ? (
            events.map((ev, i) => (
              <div key={ev.id || i} className="py-3.5 flex items-start gap-3.5 text-xs">
                <div className="w-8 h-8 rounded-full bg-tripmind-yellow/20 text-tripmind-charcoal-900 dark:text-tripmind-yellow flex items-center justify-center flex-shrink-0 font-bold text-[10px]">
                  {i + 1}
                </div>

                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-tripmind-charcoal-900 dark:text-white capitalize">
                      {ev.agent_type.replace('_', ' ')}
                    </span>
                    <span className="text-[10px] text-tripmind-charcoal-400 font-mono">
                      {new Date(ev.timestamp).toLocaleTimeString()}
                    </span>
                  </div>

                  <p className="text-tripmind-charcoal-600 dark:text-tripmind-charcoal-300 font-medium">
                    {ev.message}
                  </p>

                  {/* Sourced Data Attribution Tags */}
                  {ev.data_sources && ev.data_sources.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {ev.data_sources.map((src, idx) => (
                        <span
                          key={idx}
                          className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-tripmind-ivory dark:bg-tripmind-charcoal-800 text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700"
                        >
                          Source: {src}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="py-12 text-center text-xs text-tripmind-charcoal-400">
              No events in current pipeline trace.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
