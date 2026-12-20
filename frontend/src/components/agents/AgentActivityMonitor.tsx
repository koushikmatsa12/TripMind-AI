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
        <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#FF385C]">
                Execution Run ID:
              </span>
              <code className="text-[11px] px-2 py-0.5 rounded-md bg-[#F7F7F7] dark:bg-zinc-800 text-[#222222] dark:text-zinc-300 font-mono">
                {run.id}
              </code>
            </div>
            <h3 className="text-lg font-bold text-[#222222] dark:text-white mt-1.5 flex items-center gap-2">
              <Cpu className="w-5 h-5 text-[#FF385C]" />
              <span>Multi-Agent Orchestration Pipeline</span>
            </h3>
            <p className="text-xs text-[#717171] dark:text-zinc-400 mt-1 font-medium">
              Stage: <span className="font-semibold capitalize text-[#222222] dark:text-zinc-200">{run.workflow_stage.replace('_', ' ')}</span> &bull; Replanning loops: {run.retry_count} &bull; Feasibility:{' '}
              <span className={`font-semibold ${run.is_feasible ? 'text-[#008A05] dark:text-emerald-400' : 'text-[#FF385C]'}`}>
                {run.is_feasible ? 'Deterministic Verified (100%)' : 'Critical Constraints Active'}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider ${
                run.status === 'completed'
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 text-[#008A05] dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/50'
                  : run.status === 'partially_completed'
                  ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-900/50'
                  : 'bg-[#F7F7F7] dark:bg-zinc-800 text-[#222222] dark:text-zinc-200 border border-[#EBEBEB] dark:border-zinc-700'
              }`}
            >
              {run.status.replace('_', ' ')}
            </span>

            {onTriggerRun && (
              <button
                onClick={onTriggerRun}
                disabled={isRunning}
                className="px-4 py-2 rounded-full bg-[#222222] text-white dark:bg-white dark:text-[#222222] font-semibold text-xs flex items-center gap-1.5 hover:bg-black dark:hover:bg-zinc-200 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRunning ? 'animate-spin' : ''}`} />
                <span>{isRunning ? 'Planning...' : 'Re-run Graph'}</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="p-8 text-center rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 space-y-3">
          <Cpu className="w-8 h-8 text-[#FF385C] mx-auto" />
          <h4 className="font-bold text-sm text-[#222222] dark:text-white">
            No Active Execution Recorded
          </h4>
          <p className="text-xs text-[#717171] dark:text-zinc-400 max-w-sm mx-auto">
            Click Generate Plan to launch the specialized agents and inspect their live execution trace.
          </p>
        </div>
      )}

      {/* Validation Findings Table */}
      {run && run.findings && run.findings.length > 0 && (
        <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800">
          <h4 className="text-sm font-bold text-[#222222] dark:text-white mb-4 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-[#FF385C]" />
            <span>Critic &amp; Verification Audit Findings</span>
          </h4>
          <div className="divide-y divide-[#EBEBEB] dark:divide-zinc-800 text-xs font-medium">
            {run.findings.map((f, i) => (
              <div key={i} className="py-3 flex items-start gap-3">
                {f.severity === 'critical' ? (
                  <ShieldAlert className="w-4 h-4 text-[#FF385C] flex-shrink-0 mt-0.5" />
                ) : f.severity === 'warning' ? (
                  <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                ) : (
                  <Info className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#F7F7F7] dark:bg-zinc-800 text-[#222222] dark:text-zinc-300">
                      {f.rule_code || f.code}
                    </span>
                    <span className="font-semibold text-[#222222] dark:text-white">
                      Day {f.day_number || 'General'}
                    </span>
                  </div>
                  <p className="text-[#717171] dark:text-zinc-400">{f.message}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Persisted Agent Execution Trace Timeline */}
      <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold text-[#222222] dark:text-white flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#008A05] dark:text-emerald-400" />
            <span>Persisted Multi-Agent Event Stream</span>
          </h4>
          <span className="text-[11px] font-medium text-[#717171] dark:text-zinc-400">
            {events.length} Trace Events Recorded
          </span>
        </div>

        <div className="divide-y divide-[#EBEBEB] dark:divide-zinc-800 max-h-96 overflow-y-auto">
          {events.length > 0 ? (
            events.map((ev, i) => (
              <div key={ev.id || i} className="py-3.5 flex items-start gap-3.5 text-xs">
                <div className="w-7 h-7 rounded-full bg-[#F7F7F7] dark:bg-zinc-800 text-[#222222] dark:text-zinc-200 border border-[#EBEBEB] dark:border-zinc-700 flex items-center justify-center flex-shrink-0 font-bold text-[10px]">
                  {i + 1}
                </div>

                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#222222] dark:text-white capitalize">
                      {ev.agent_type.replace('_', ' ')}
                    </span>
                    <span className="text-[10px] text-[#717171] dark:text-zinc-400 font-mono">
                      {new Date(ev.timestamp).toLocaleTimeString()}
                    </span>
                  </div>

                  <p className="text-[#717171] dark:text-zinc-300 font-medium">
                    {ev.message}
                  </p>

                  {/* Sourced Data Attribution Tags */}
                  {ev.data_sources && ev.data_sources.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {ev.data_sources.map((src, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#F7F7F7] dark:bg-zinc-800 text-[#222222] dark:text-zinc-300 border border-[#EBEBEB] dark:border-zinc-700"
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
            <div className="py-12 text-center text-xs text-[#717171] dark:text-zinc-400">
              No events in current pipeline trace.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
