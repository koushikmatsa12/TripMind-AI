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
} from 'lucide-react';
import { AgentEvent, AgentRun, ValidationFinding } from '../../types';

interface AgentActivityMonitorProps {
  run?: AgentRun | null;
  events: AgentEvent[];
}

export const AgentActivityMonitor: React.FC<AgentActivityMonitorProps> = ({ run, events }) => {
  return (
    <div className="space-y-6">
      {/* Execution Run Summary Card */}
      {run && (
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
                Execution Run ID:
              </span>
              <code className="text-xs px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                {run.id}
              </code>
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1.5 flex items-center gap-2">
              <Cpu className="w-5 h-5 text-teal-500" />
              <span>Multi-Agent Planning Pipeline</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Stage: <span className="font-semibold capitalize text-slate-700 dark:text-slate-300">{run.workflow_stage.replace('_', ' ')}</span> • Replanning loops: {run.retry_count} • Feasibility:{' '}
              <span className={`font-semibold ${run.is_feasible ? 'text-emerald-600' : 'text-rose-600'}`}>
                {run.is_feasible ? 'Deterministic Verified' : 'Critical Constraints Active'}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider ${
                run.status === 'completed'
                  ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300/40'
                  : run.status === 'partially_completed'
                  ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-300/40'
                  : 'bg-teal-100 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-300/40'
              }`}
            >
              {run.status.replace('_', ' ')}
            </span>
          </div>
        </div>
      )}

      {/* Validation Findings Table */}
      {run && run.findings && run.findings.length > 0 && (
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-500" />
            <span>Critic & Verification Audit Findings</span>
          </h4>
          <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            {run.findings.map((f, i) => (
              <div key={i} className="py-2.5 flex items-start gap-3">
                {f.severity === 'critical' ? (
                  <ShieldAlert className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
                ) : f.severity === 'warning' ? (
                  <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                ) : (
                  <Info className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold uppercase tracking-wider text-[10px] text-slate-500">
                      {f.rule_code}
                    </span>
                    <span
                      className={`text-[9px] uppercase font-bold px-1.5 py-0.2 rounded ${
                        f.severity === 'critical'
                          ? 'bg-rose-100 text-rose-700'
                          : f.severity === 'warning'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-blue-100 text-blue-700'
                      }`}
                    >
                      {f.severity}
                    </span>
                    {f.day_number && (
                      <span className="text-[10px] text-slate-400">Day {f.day_number}</span>
                    )}
                  </div>
                  <p className="mt-1 text-slate-700 dark:text-slate-300 font-medium">{f.message}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Persisted Agent Execution Events Stream */}
      <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <Layers className="w-4 h-4 text-teal-600" />
          <span>Agent Execution Trace & Evidence Provenance</span>
        </h4>

        {events.length > 0 ? (
          <div className="space-y-4">
            {events.map((ev, idx) => (
              <div
                key={ev.id || idx}
                className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-xs flex items-start gap-3"
              >
                <div className="w-6 h-6 rounded-full bg-teal-100 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center font-bold text-[10px] flex-shrink-0 mt-0.5">
                  {idx + 1}
                </div>

                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 dark:text-white capitalize">
                        {ev.agent_type.replace('_', ' ')} Agent
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                          ev.status === 'completed'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300'
                        }`}
                      >
                        {ev.status}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-[11px] text-slate-400">
                      <Clock className="w-3 h-3" />
                      <span>{ev.duration_ms ? `${ev.duration_ms.toFixed(0)}ms` : 'instant'}</span>
                      <span>•</span>
                      <span>{new Date(ev.timestamp).toLocaleTimeString()}</span>
                    </div>
                  </div>

                  <p className="mt-1.5 text-slate-700 dark:text-slate-300 font-medium">{ev.message}</p>

                  {/* Sourced Providers Badges */}
                  {ev.data_sources && ev.data_sources.length > 0 && (
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] text-slate-400 font-semibold uppercase">Sources:</span>
                      {ev.data_sources.map((src, sIdx) => (
                        <span
                          key={sIdx}
                          className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400"
                        >
                          <Database className="w-2.5 h-2.5 text-teal-500" />
                          <span>{src}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-8 text-center text-xs text-slate-400">
            No agent events recorded yet for this trip.
          </div>
        )}
      </div>
    </div>
  );
};
