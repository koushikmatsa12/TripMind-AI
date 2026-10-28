import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import {
  Compass,
  Calendar,
  Users,
  DollarSign,
  MapPin,
  RefreshCw,
  Printer,
  Share2,
  Cpu,
  Layers,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  X,
  FileText,
} from 'lucide-react';
import { api } from '../services/api';
import {
  ActivityVoteSummary,
  AgentEvent,
  AgentRun,
  BudgetAnalysis,
  Expense,
  GroupMember,
  Itinerary,
  ItineraryActivity,
  Trip,
  TripComment,
} from '../types';
import { ItineraryTimeline } from '../components/itinerary/ItineraryTimeline';
import { InteractiveRouteMap } from '../components/map/InteractiveRouteMap';
import { BudgetDashboard } from '../components/budget/BudgetDashboard';
import { GroupWorkspace } from '../components/group/GroupWorkspace';
import { AgentActivityMonitor } from '../components/agents/AgentActivityMonitor';

export const TripDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [trip, setTrip] = useState<Trip | null>(null);
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [budget, setBudget] = useState<BudgetAnalysis | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [comments, setComments] = useState<TripComment[]>([]);
  const [votes, setVotes] = useState<ActivityVoteSummary[]>([]);
  const [latestRun, setLatestRun] = useState<AgentRun | null>(null);
  const [agentEvents, setAgentEvents] = useState<AgentEvent[]>([]);

  const [activeTab, setActiveTab] = useState<
    'itinerary' | 'map' | 'budget' | 'collaborate' | 'agents'
  >('itinerary');
  const [selectedDayNumber, setSelectedDayNumber] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);

  // Edit Activity Modal State
  const [editingActivity, setEditingActivity] = useState<ItineraryActivity | null>(null);
  const [editForm, setEditForm] = useState({
    title: '',
    start_time: '',
    end_time: '',
    duration_minutes: 60,
    cost_amount: 0,
    notes: '',
  });

  const loadTripData = async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const t = await api.getTrip(id);
      setTrip(t);

      // Load current itinerary
      try {
        const itin = await api.getItinerary(id);
        setItinerary(itin);
      } catch {
        setItinerary(null);
      }

      // Load budget analysis
      try {
        const b = await api.getBudgetAnalysis(id);
        setBudget(b);
      } catch {
        setBudget(null);
      }

      // Load expenses
      try {
        const exp = await api.listExpenses(id);
        setExpenses(exp);
      } catch {
        setExpenses([]);
      }

      // Load group members
      try {
        const m = await api.listMembers(id);
        setMembers(m);
      } catch {
        setMembers([]);
      }

      // Load comments
      try {
        const c = await api.listComments(id);
        setComments(c);
      } catch {
        setComments([]);
      }

      // Load votes
      try {
        const v = await api.listVotes(id);
        setVotes(v);
      } catch {
        setVotes([]);
      }

      // Load agent run & events
      try {
        const r = await api.getLatestAgentRun(id);
        setLatestRun(r);
      } catch {
        setLatestRun(null);
      }

      try {
        const ev = await api.listAgentEvents(id);
        setAgentEvents(ev);
      } catch {
        setAgentEvents([]);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTripData();
  }, [id]);

  // Handle auto-generation query param from Wizard
  useEffect(() => {
    if (searchParams.get('generate') === 'true' && id && !itinerary && !isGenerating && !isLoading) {
      handleGenerateItinerary();
    }
  }, [searchParams, id, itinerary, isGenerating, isLoading]);

  const handleGenerateItinerary = async () => {
    if (!id) return;
    setIsGenerating(true);
    try {
      const generated = await api.generateItinerary(id);
      setItinerary(generated);
      await loadTripData();
    } catch (err: any) {
      alert(err.message || 'Generation failed');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleReorderDay = async (dayNum: number, activityIds: string[]) => {
    if (!id) return;
    try {
      const updated = await api.reorderActivities(id, dayNum, activityIds);
      setItinerary(updated);
    } catch (err: any) {
      alert(err.message || 'Failed to reorder');
    }
  };

  const handleOpenEditActivity = (act: ItineraryActivity) => {
    setEditingActivity(act);
    setEditForm({
      title: act.title,
      start_time: act.start_time,
      end_time: act.end_time,
      duration_minutes: act.duration_minutes,
      cost_amount: act.cost_amount,
      notes: act.notes || '',
    });
  };

  const handleSaveActivityEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !editingActivity) return;
    try {
      const updated = await api.updateActivity(id, editingActivity.id, editForm);
      setItinerary(updated);
      setEditingActivity(null);
    } catch (err: any) {
      alert(err.message || 'Failed to update activity');
    }
  };

  const handleAddExpense = async (expenseData: any) => {
    if (!id) return;
    await api.addExpense(id, expenseData);
    const updatedExpenses = await api.listExpenses(id);
    setExpenses(updatedExpenses);
    const updatedBudget = await api.getBudgetAnalysis(id);
    setBudget(updatedBudget);
  };

  const handleDeleteExpense = async (expenseId: string) => {
    if (!id) return;
    await api.deleteExpense(id, expenseId);
    setExpenses(expenses.filter(e => e.id !== expenseId));
    const updatedBudget = await api.getBudgetAnalysis(id);
    setBudget(updatedBudget);
  };

  const handleInviteCollaborator = async (email: string, role: string) => {
    if (!id) throw new Error('No trip ID');
    return api.inviteToTrip(id, email, role);
  };

  const handleAddComment = async (content: string) => {
    if (!id) return;
    const newComment = await api.addComment(id, content, selectedDayNumber);
    setComments([...comments, newComment]);
  };

  const handleVote = async (activityId: string, vote: number) => {
    if (!id) return;
    await api.voteActivity(id, activityId, vote);
    const updatedVotes = await api.listVotes(id);
    setVotes(updatedVotes);
  };

  const handlePrint = () => {
    window.print();
  };

  if (isLoading) {
    return (
      <div className="py-24 text-center text-xs text-slate-400 flex flex-col items-center gap-2">
        <Compass className="w-8 h-8 animate-spin text-teal-600" />
        <span>Loading trip workspace...</span>
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="py-20 text-center text-xs text-slate-400">
        Trip not found. <button onClick={() => navigate('/dashboard')} className="text-teal-600 font-bold underline">Return to dashboard</button>
      </div>
    );
  }

  const selectedDay = itinerary?.days.find(d => d.day_number === selectedDayNumber);

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-6">
      {/* Trip Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-200/50 dark:border-teal-800/40">
              {trip.status}
            </span>
            {itinerary && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                Itinerary v{itinerary.version}
              </span>
            )}
            {itinerary?.is_feasible && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center gap-1 border border-emerald-300/40">
                <CheckCircle2 className="w-3 h-3" />
                <span>Deterministic Verified</span>
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-2 tracking-tight">
            {trip.title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-teal-500" />
              <span>{trip.origin.name} → {trip.destinations.map(d => d.name).join(', ')}</span>
            </span>

            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>{trip.start_date} to {trip.end_date} ({trip.duration_days} days)</span>
            </span>

            <span className="flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-slate-400" />
              <span>{trip.travelers_count} traveler(s)</span>
            </span>

            <span className="flex items-center gap-1 font-semibold text-slate-800 dark:text-slate-200">
              <DollarSign className="w-3.5 h-3.5 text-slate-400" />
              <span>${trip.total_budget?.toLocaleString()} Budget Cap</span>
            </span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="no-print flex items-center gap-2.5 flex-wrap">
          <button
            onClick={handleGenerateItinerary}
            disabled={isGenerating}
            className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs shadow-sm shadow-teal-600/30 flex items-center gap-1.5 transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
            <span>{isGenerating ? 'Agents Planning...' : itinerary ? 'Replan Itinerary' : 'Generate Plan'}</span>
          </button>

          <button
            onClick={handlePrint}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 font-semibold text-xs hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 transition-colors"
            title="Print or export as PDF"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / PDF</span>
          </button>
        </div>
      </div>

      {/* Main Navigation Tabs */}
      <div className="no-print border-b border-slate-200 dark:border-slate-800 flex items-center gap-1 sm:gap-2 overflow-x-auto scrollbar-none">
        {[
          { id: 'itinerary', label: 'Day-by-Day Timeline', icon: Calendar },
          { id: 'map', label: 'Interactive Route Map', icon: MapPin },
          { id: 'budget', label: 'Budget Intelligence', icon: DollarSign },
          { id: 'collaborate', label: 'Group Workspace', icon: Users },
          { id: 'agents', label: 'Agent Activity & Trace', icon: Cpu },
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-shrink-0 px-4 py-3 text-xs font-bold transition-all flex items-center gap-2 border-b-2 -mb-px ${
                isActive
                  ? 'border-teal-600 text-teal-600 dark:text-teal-400'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      <div>
        {activeTab === 'itinerary' && (
          <div>
            {itinerary ? (
              <ItineraryTimeline
                itinerary={itinerary}
                selectedDayNumber={selectedDayNumber}
                onSelectDay={setSelectedDayNumber}
                onReorderDay={handleReorderDay}
                onEditActivity={handleOpenEditActivity}
              />
            ) : (
              <div className="py-16 text-center max-w-sm mx-auto p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                <Compass className="w-8 h-8 text-teal-600 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Ready to plan</h3>
                <p className="text-xs text-slate-400 mt-1 mb-5">
                  Launch the multi-agent system to synthesize places, routes, weather, and budget into a verified itinerary.
                </p>
                <button
                  onClick={handleGenerateItinerary}
                  disabled={isGenerating}
                  className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs shadow-sm flex items-center justify-center gap-1.5 mx-auto"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{isGenerating ? 'Planning...' : 'Generate Itinerary'}</span>
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'map' && (
          <div className="space-y-4">
            <InteractiveRouteMap
              day={selectedDay}
              destinations={trip.destinations}
              className="h-[520px] w-full rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm"
            />
          </div>
        )}

        {activeTab === 'budget' && budget && (
          <BudgetDashboard
            budget={budget}
            expenses={expenses}
            onAddExpense={handleAddExpense}
            onDeleteExpense={handleDeleteExpense}
          />
        )}

        {activeTab === 'collaborate' && (
          <GroupWorkspace
            tripId={trip.id}
            members={members}
            comments={comments}
            votes={votes}
            onInvite={handleInviteCollaborator}
            onAddComment={handleAddComment}
            onVote={handleVote}
          />
        )}

        {activeTab === 'agents' && (
          <AgentActivityMonitor run={latestRun} events={agentEvents} />
        )}
      </div>

      {/* Edit Activity Modal */}
      {editingActivity && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">Edit Itinerary Stop</h3>
              <button
                onClick={() => setEditingActivity(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveActivityEdit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Activity Title
                </label>
                <input
                  type="text"
                  value={editForm.title}
                  onChange={e => setEditForm({ ...editForm, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Start Time
                  </label>
                  <input
                    type="time"
                    value={editForm.start_time}
                    onChange={e => setEditForm({ ...editForm, start_time: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    End Time
                  </label>
                  <input
                    type="time"
                    value={editForm.end_time}
                    onChange={e => setEditForm({ ...editForm, end_time: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Duration (Minutes)
                  </label>
                  <input
                    type="number"
                    min="15"
                    step="15"
                    value={editForm.duration_minutes}
                    onChange={e => setEditForm({ ...editForm, duration_minutes: parseInt(e.target.value) || 60 })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Cost ($)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={editForm.cost_amount}
                    onChange={e => setEditForm({ ...editForm, cost_amount: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Notes & Details
                </label>
                <textarea
                  rows={2}
                  value={editForm.notes}
                  onChange={e => setEditForm({ ...editForm, notes: e.target.value })}
                  placeholder="Additional tips or booking reference..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingActivity(null)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
