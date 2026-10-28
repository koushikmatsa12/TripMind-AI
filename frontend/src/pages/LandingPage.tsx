import React from 'react';
import { Link } from 'react-router-dom';
import {
  Compass,
  MapPin,
  Cpu,
  ShieldCheck,
  TrendingUp,
  Users,
  CloudSun,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const LandingPage: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-24 py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Hero Section */}
      <section className="text-center max-w-4xl mx-auto space-y-6 pt-8">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 text-teal-800 dark:text-teal-300 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Production-Ready Multi-Agent AI Travel Planning Platform</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
          Plan realistic trips with{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-600 to-emerald-500">
            verified geographic data
          </span>{' '}
          and multi-agent intelligence.
        </h1>

        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
          TripMind AI coordinates 12 specialized agents with deterministic route optimization, OpenStreetMap places, live weather, and budget arithmetic. Never hallucinates prices, opening hours, or travel times.
        </p>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          {user ? (
            <Link
              to="/dashboard"
              className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-sm shadow-lg shadow-teal-600/30 flex items-center justify-center gap-2 transition-all"
            >
              <span>Go to Your Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <>
              <Link
                to="/register"
                className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-sm shadow-lg shadow-teal-600/30 flex items-center justify-center gap-2 transition-all"
              >
                <span>Start Planning Free</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="w-full sm:w-auto px-6 py-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-bold text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition-all text-center"
              >
                Sign In to Account
              </Link>
            </>
          )}
        </div>
      </section>

      {/* Sourced Data Guarantees vs Synthetic Mocking */}
      <section className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Built on Trust, Not Hallucinations</h2>
          <p className="text-xs text-slate-400 mt-2">
            Every itinerary clearly distinguishes between verified provider inventory, retrieved benchmarks, and user-provided inputs.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-teal-100 dark:bg-teal-900/60 text-teal-600 flex items-center justify-center mb-3">
              <MapPin className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">Real Geographic Coordinates</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
              Attractions, museums, and landmarks are queried from OpenStreetMap and Nominatim with genuine geographic bounding boxes and source records.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/60 text-blue-600 flex items-center justify-center mb-3">
              <Cpu className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">Deterministic Route Optimization</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
              Stops are sequenced using OSRM travel matrices and Google OR-Tools routing solvers. No LLM arithmetic or invented transit times.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/60 text-emerald-600 flex items-center justify-center mb-3">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">Critic & Verification Audits</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
              Every day is audited for hard time overlaps, insufficient buffers, missing mandatory stops, and budget overruns before persistence.
            </p>
          </div>
        </div>
      </section>

      {/* 12-Agent Swarm Overview */}
      <section className="space-y-8">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">The 12-Agent Travel Architecture</h2>
          <p className="text-xs text-slate-400 mt-2">
            Each agent has typed state, explicit responsibilities, and verifiable outputs.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {[
            { name: 'Trip Orchestrator', role: 'Coordinates execution graph, deadlines, retries' },
            { name: 'Destination Research', role: 'Queries real OSM POIs, removes duplicates' },
            { name: 'Preference Ranking', role: 'Transparent multi-criteria interest scoring' },
            { name: 'Route Agent', role: 'Calculates OSRM driving, walking, bicycle matrices' },
            { name: 'Weather Agent', role: 'Fetches Open-Meteo forecasts & climate normals' },
            { name: 'Accommodation Agent', role: 'Analyzes cluster proximity & booking links' },
            { name: 'Transport Agent', role: 'Compares transit passes, rentals, taxi buffers' },
            { name: 'Budget Intelligence', role: 'Deterministic arithmetic & expense tracking' },
            { name: 'Itinerary Planner', role: 'Constructs daily slot plans & rest pauses' },
            { name: 'Critic & Verifier', role: 'Audits schedule feasibility & budget caps' },
            { name: 'Deterministic Engine', role: 'OR-Tools TSP stop sequencing solver' },
            { name: 'Replanning Agent', role: 'Bounded repair loop for detected violations' },
          ].map((ag, i) => (
            <div
              key={i}
              className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm"
            >
              <div className="w-7 h-7 rounded-lg bg-teal-50 dark:bg-teal-950 text-teal-600 font-bold text-xs flex items-center justify-center mb-2">
                {i + 1}
              </div>
              <h4 className="font-bold text-xs text-slate-900 dark:text-white">{ag.name}</h4>
              <p className="text-[11px] text-slate-400 mt-1">{ag.role}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
