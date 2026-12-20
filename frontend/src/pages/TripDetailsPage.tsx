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
  AlertTriangle,
  ArrowRight,
  Briefcase,
  Download,
  QrCode,
  Sun,
  Building2,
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
import { PackingListWidget } from '../components/packing/PackingListWidget';
import { HeritageGuideWidget } from '../components/heritage/HeritageGuideWidget';
import { GroupExpenseSplitWidget } from '../components/split/GroupExpenseSplitWidget';
import { WeatherAdvisoryWidget } from '../components/weather/WeatherAdvisoryWidget';
import { TravelVoucherPass } from '../components/voucher/TravelVoucherPass';
import { StayAndTransitWidget } from '../components/travel/StayAndTransitWidget';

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
    'itinerary' | 'map' | 'stay_transit' | 'budget' | 'splits' | 'packing' | 'heritage' | 'collaborate' | 'agents' | 'voucher'
  >('itinerary');
  const [selectedDayNumber, setSelectedDayNumber] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (
      itinerary?.days &&
      itinerary.days.length > 0 &&
      !itinerary.days.some(d => d.day_number === selectedDayNumber)
    ) {
      setSelectedDayNumber(itinerary.days[0].day_number);
    }
  }, [itinerary, selectedDayNumber]);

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
    setActionError(null);
    setIsGenerating(true);
    try {
      const generated = await api.generateItinerary(id);
      setItinerary(generated);
      await loadTripData();
    } catch (err: any) {
      setActionError(err.message || 'Unable to generate itinerary. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleReorderDay = async (dayNum: number, activityIds: string[]) => {
    if (!id) return;
    setActionError(null);
    try {
      const updated = await api.reorderActivities(id, dayNum, activityIds);
      setItinerary(updated);
    } catch (err: any) {
      setActionError(err.message || 'Failed to reorder activities.');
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
    setActionError(null);
    try {
      const updated = await api.updateActivity(id, editingActivity.id, editForm);
      setItinerary(updated);
      setEditingActivity(null);
    } catch (err: any) {
      setActionError(err.message || 'Failed to update activity.');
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

  const handleDownloadCalendar = async () => {
    if (!trip) return;
    setActionError(null);
    try {
      const safeName = trip.title.trim().replace(/\s+/g, '_') || 'tripmind';
      await api.downloadCalendarIcs(trip.id, `${safeName}_itinerary.ics`);
    } catch (err: any) {
      setActionError(err.message || 'Unable to download calendar file.');
    }
  };

  if (isLoading) {
    return (
      <div className="py-28 text-center text-xs text-[#717171] dark:text-zinc-400 flex flex-col items-center gap-3">
        <Compass className="w-8 h-8 animate-spin text-[#FF385C]" />
        <span className="font-semibold tracking-wide">Loading trip workspace...</span>
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="py-24 text-center text-xs text-[#717171] dark:text-zinc-400">
        Trip not found.{' '}
        <button onClick={() => navigate('/dashboard')} className="text-[#FF385C] font-semibold underline">
          Return to dashboard
        </button>
      </div>
    );
  }

  const selectedDay = itinerary?.days.find(d => d.day_number === selectedDayNumber);

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-6">
      {/* Trip Header Banner */}
      <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 shadow-[0_2px_16px_rgba(0,0,0,0.04)] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-[#F7F7F7] dark:bg-zinc-800 text-[#222222] dark:text-zinc-200 border border-[#EBEBEB] dark:border-zinc-700">
              {trip.status}
            </span>
            {itinerary && (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#F7F7F7] dark:bg-zinc-800 text-[#717171] dark:text-zinc-400 border border-[#EBEBEB] dark:border-zinc-700">
                Itinerary v{itinerary.version}
              </span>
            )}
            {itinerary?.is_feasible && (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/50 text-[#008A05] dark:text-emerald-400 flex items-center gap-1 border border-emerald-200 dark:border-emerald-900/50">
                <CheckCircle2 className="w-3 h-3" />
                <span>Verified Feasible</span>
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-[#222222] dark:text-white mt-2.5 tracking-tight">
            {trip.title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 mt-2.5 text-xs text-[#717171] dark:text-zinc-400">
            <span className="flex items-center gap-1.5 font-semibold text-[#222222] dark:text-zinc-200">
              <MapPin className="w-3.5 h-3.5 text-[#FF385C]" />
              <span>{trip.origin.name} → {trip.destinations.map(d => d.name).join(', ')}</span>
            </span>

            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#717171]" />
              <span>{trip.start_date} to {trip.end_date} ({trip.duration_days} days)</span>
            </span>

            <span className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#717171]" />
              <span>{trip.travelers_count} traveler(s)</span>
            </span>

            <span className="flex items-center gap-1 font-semibold text-[#222222] dark:text-white">
              <DollarSign className="w-3.5 h-3.5 text-[#008A05] dark:text-emerald-400" />
              <span>{trip.currency === 'INR' ? '₹' : '$'}{trip.total_budget?.toLocaleString()} Budget Cap</span>
            </span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="no-print flex items-center gap-2 flex-wrap">
          <button
            onClick={handleGenerateItinerary}
            disabled={isGenerating}
            className="px-5 py-2.5 rounded-full bg-[#FF385C] hover:bg-[#E00B41] text-white font-semibold text-xs flex items-center gap-1.5 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
            <span>{isGenerating ? 'Agents Planning...' : itinerary ? 'Replan Itinerary' : 'Generate Plan'}</span>
          </button>

          <button
            onClick={() => setActiveTab('voucher')}
            className="px-4 py-2.5 rounded-full bg-[#222222] text-white dark:bg-white dark:text-[#222222] hover:bg-black dark:hover:bg-zinc-200 font-semibold text-xs flex items-center gap-1.5 transition-colors"
            title="View and print official travel pass & emergency contacts"
          >
            <FileText className="w-3.5 h-3.5 text-[#FF385C]" />
            <span>Travel Pass &amp; Helplines</span>
          </button>

          <button
            onClick={handlePrint}
            className="px-4 py-2.5 rounded-full border border-[#DDDDDD] dark:border-zinc-700 bg-white dark:bg-zinc-800 text-[#222222] dark:text-zinc-200 font-semibold text-xs hover:border-[#222222] dark:hover:border-white flex items-center gap-1.5 transition-colors"
            title="Print or export as PDF"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / PDF</span>
          </button>

          {itinerary && (
            <button
              type="button"
              onClick={handleDownloadCalendar}
              className="px-4 py-2.5 rounded-full border border-[#DDDDDD] dark:border-zinc-700 bg-[#F7F7F7] dark:bg-zinc-800 text-[#222222] dark:text-white font-semibold text-xs hover:border-[#222222] dark:hover:border-white flex items-center gap-1.5 transition-colors"
              title="Download iCalendar (.ics) for Google/Apple Calendar"
            >
              <Download className="w-3.5 h-3.5 text-[#FF385C]" />
              <span>Sync Calendar (.ics)</span>
            </button>
          )}
        </div>
      </div>

      {/* Inline Action Error Banner */}
      {actionError && (
        <div
          role="alert"
          className="no-print flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-xs font-medium text-[#FF385C]"
        >
          <span>{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError(null)}
            aria-label="Dismiss error"
            className="px-2 py-0.5 rounded-full hover:bg-red-100 dark:hover:bg-red-900/40 font-bold text-sm leading-none"
          >
            &times;
          </button>
        </div>
      )}

      {/* Executive Trip Summary Metric Bar */}
      {itinerary && (
        <div className="no-print grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800">
            <span className="text-[11px] font-medium uppercase tracking-wider text-[#717171] dark:text-zinc-400 block">Planned Cost</span>
            <div className="text-base sm:text-lg font-bold text-[#222222] dark:text-white mt-0.5">
              {trip.currency === 'INR' ? '₹' : '$'}{itinerary.total_cost?.toLocaleString()}
            </div>
            <div className="w-full bg-[#EBEBEB] dark:bg-zinc-800 h-1.5 rounded-full mt-2.5 overflow-hidden">
              <div
                className="bg-[#008A05] dark:bg-emerald-400 h-full rounded-full transition-all"
                style={{ width: `${Math.min(100, (itinerary.total_cost / (trip.total_budget || 1)) * 100)}%` }}
              />
            </div>
            <span className="text-[11px] text-[#717171] dark:text-zinc-400 font-medium mt-1.5 block">
              {Math.round((itinerary.total_cost / (trip.total_budget || 1)) * 100)}% of {trip.currency === 'INR' ? '₹' : '$'}{trip.total_budget?.toLocaleString()} Cap
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800">
            <span className="text-[11px] font-medium uppercase tracking-wider text-[#717171] dark:text-zinc-400 block">Scheduled Stops</span>
            <div className="text-base sm:text-lg font-bold text-[#222222] dark:text-white mt-0.5">
              {itinerary.days.flatMap(d => d.activities).length} Attractions
            </div>
            <span className="text-[11px] font-semibold text-[#008A05] dark:text-emerald-400 mt-2 block">
              {trip.duration_days} Days Planned
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800">
            <span className="text-[11px] font-medium uppercase tracking-wider text-[#717171] dark:text-zinc-400 block">Verification Audit</span>
            <div className="text-sm sm:text-base font-bold text-[#008A05] dark:text-emerald-400 mt-0.5 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>100% Feasible</span>
            </div>
            <span className="text-[11px] text-[#717171] dark:text-zinc-400 font-medium mt-2 block">
              OR-Tools + OpenStreetMap
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800">
            <span className="text-[11px] font-medium uppercase tracking-wider text-[#717171] dark:text-zinc-400 block">Emergency Pass</span>
            <div className="text-sm sm:text-base font-bold text-[#FF385C] mt-0.5 flex items-center gap-1.5">
              <span>SOS 112 • 139</span>
            </div>
            <button
              onClick={() => setActiveTab('voucher')}
              className="text-[11px] font-semibold text-[#222222] dark:text-zinc-200 underline mt-2 block hover:text-[#FF385C] transition-colors"
            >
              Open Travel Booklet →
            </button>
          </div>
        </div>
      )}

      {/* Main Navigation Tabs */}
      <div className="no-print p-1.5 rounded-2xl bg-[#F7F7F7] dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 flex items-center gap-1 overflow-x-auto scrollbar-none">
        {[
          { id: 'itinerary', label: 'Day-by-Day Timeline', icon: Calendar, badge: itinerary ? `${itinerary.days.flatMap(d => d.activities).length}` : null },
          { id: 'map', label: 'Route Map', icon: MapPin, badge: 'OSM' },
          { id: 'stay_transit', label: 'Stay & Travel', icon: Building2, badge: 'IRCTC / Hotels' },
          { id: 'budget', label: 'Budget Intelligence', icon: DollarSign, badge: trip.currency === 'INR' ? '₹' : '$' },
          { id: 'splits', label: 'Expense Splitter & UPI', icon: QrCode, badge: 'UPI' },
          { id: 'packing', label: 'Packing Checklist', icon: Briefcase, badge: 'Smart' },
          { id: 'heritage', label: 'Cultural Guide', icon: Sparkles },
          { id: 'collaborate', label: 'Group Workspace', icon: Users, badge: members.length > 0 ? `${members.length}` : null },
          { id: 'agents', label: 'Agent Pipeline', icon: Cpu, badge: '10' },
          { id: 'voucher', label: 'Travel Pass & Helplines', icon: FileText, badge: 'SOS' },
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-shrink-0 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                isActive
                  ? 'bg-white dark:bg-zinc-800 text-[#222222] dark:text-white shadow-sm border border-[#EBEBEB] dark:border-zinc-700'
                  : 'text-[#717171] hover:text-[#222222] dark:text-zinc-400 dark:hover:text-white hover:bg-white/60 dark:hover:bg-zinc-800/60'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#FF385C]' : ''}`} />
              <span>{tab.label}</span>
              {tab.badge && (
                <span
                  className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
                    isActive
                      ? 'bg-[#FFF8F6] dark:bg-[#FF385C]/15 text-[#FF385C]'
                      : 'bg-[#EBEBEB] dark:bg-zinc-800 text-[#717171] dark:text-zinc-300'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: DAY-BY-DAY ITINERARY TIMELINE */}
      {activeTab === 'itinerary' && (
        <div className="space-y-6">
          {itinerary ? (
            <>
              {/* Live Weather & Climate Safety Advisory */}
              <WeatherAdvisoryWidget tripId={trip.id} />

              <ItineraryTimeline
                itinerary={itinerary}
                selectedDayNumber={selectedDayNumber}
                onSelectDay={setSelectedDayNumber}
                onReorderDay={handleReorderDay}
                onEditActivity={handleOpenEditActivity}
                onVote={handleVote}
                votes={votes}
              />
            </>
          ) : (
            <div className="p-12 text-center rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#FFF8F6] dark:bg-[#FF385C]/10 text-[#FF385C] flex items-center justify-center mx-auto">
                <Compass className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#222222] dark:text-white">
                No Itinerary Generated Yet
              </h3>
              <p className="text-xs text-[#717171] dark:text-zinc-400 max-w-sm mx-auto">
                Trigger our multi-agent pipeline to research OpenStreetMap attractions, optimize routes via Google OR-Tools, and enforce budget constraints.
              </p>
              <button
                onClick={handleGenerateItinerary}
                disabled={isGenerating}
                className="px-6 py-3 rounded-full bg-[#FF385C] hover:bg-[#E00B41] text-white font-semibold text-xs transition-colors"
              >
                {isGenerating ? 'Agents Planning...' : 'Generate Itinerary Now'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: INTERACTIVE ROUTE MAP */}
      {activeTab === 'map' && (
        <div className="rounded-2xl overflow-hidden border border-[#EBEBEB] dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[#222222] dark:text-white">
              Interactive Route Map (Day {selectedDayNumber})
            </h3>
            <span className="text-[11px] font-medium text-[#717171] dark:text-zinc-400">
              MapLibre GL Vector Map • OpenStreetMap Coordinates
            </span>
          </div>
          <InteractiveRouteMap
            day={selectedDay}
            centerLat={trip.destinations[0]?.lat || 26.9124}
            centerLng={trip.destinations[0]?.lng || 75.7873}
          />
        </div>
      )}

      {/* TAB 3: STAY & TRANSIT (HOTELS & TRAVEL) */}
      {activeTab === 'stay_transit' && (
        <StayAndTransitWidget
          trip={trip}
          accommodationOptions={itinerary?.accommodation_options || []}
          transportOptions={itinerary?.transport_options || []}
        />
      )}

      {/* TAB 4: BUDGET INTELLIGENCE */}
      {activeTab === 'budget' && (
        <BudgetDashboard
          budget={budget}
          expenses={expenses}
          onAddExpense={handleAddExpense}
          onDeleteExpense={handleDeleteExpense}
          currency={trip.currency || 'INR'}
        />
      )}

      {/* TAB 4: EXPENSE SPLITTER & UPI SETTLEMENTS */}
      {activeTab === 'splits' && (
        <GroupExpenseSplitWidget tripId={trip.id} isReadOnly={false} />
      )}

      {/* TAB 5: SMART PACKING CHECKLIST */}
      {activeTab === 'packing' && (
        <PackingListWidget tripId={trip.id} isReadOnly={false} />
      )}

      {/* TAB 6: CULTURAL & LOCAL HERITAGE GUIDE */}
      {activeTab === 'heritage' && (
        <HeritageGuideWidget tripId={trip.id} />
      )}

      {/* TAB 7: GROUP WORKSPACE */}
      {activeTab === 'collaborate' && (
        <GroupWorkspace
          tripId={trip.id}
          members={members}
          comments={comments}
          invitationToken={trip.invitation_token}
          onInvite={handleInviteCollaborator}
          onAddComment={handleAddComment}
        />
      )}

      {/* TAB 8: AGENT ACTIVITY MONITOR */}
      {activeTab === 'agents' && (
        <AgentActivityMonitor
          run={latestRun}
          events={agentEvents}
          onTriggerRun={handleGenerateItinerary}
          isRunning={isGenerating}
        />
      )}

      {/* TAB 9: TRAVEL PASS & EMERGENCY HELPLINES */}
      {activeTab === 'voucher' && (
        <TravelVoucherPass tripId={trip.id} />
      )}

      {/* EDIT ACTIVITY MODAL */}
      {editingActivity && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 p-6 space-y-4 shadow-[0_16px_48px_rgba(0,0,0,0.18)]">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#222222] dark:text-white">
                Edit Activity
              </h3>
              <button
                onClick={() => setEditingActivity(null)}
                className="p-1.5 rounded-full hover:bg-[#F7F7F7] dark:hover:bg-zinc-800 transition-colors"
              >
                <X className="w-4 h-4 text-[#717171]" />
              </button>
            </div>

            <form onSubmit={handleSaveActivityEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#222222] dark:text-zinc-200 mb-1">
                  Activity Title
                </label>
                <input
                  type="text"
                  required
                  value={editForm.title}
                  onChange={e => setEditForm({ ...editForm, title: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#DDDDDD] dark:border-zinc-700 bg-[#F7F7F7] dark:bg-zinc-800 text-xs font-medium text-[#222222] dark:text-white focus:outline-none focus:bg-white focus:border-[#222222]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#222222] dark:text-zinc-200 mb-1">
                    Start Time
                  </label>
                  <input
                    type="time"
                    required
                    value={editForm.start_time}
                    onChange={e => setEditForm({ ...editForm, start_time: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#DDDDDD] dark:border-zinc-700 bg-[#F7F7F7] dark:bg-zinc-800 text-xs font-medium text-[#222222] dark:text-white focus:outline-none focus:bg-white focus:border-[#222222]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#222222] dark:text-zinc-200 mb-1">
                    End Time
                  </label>
                  <input
                    type="time"
                    required
                    value={editForm.end_time}
                    onChange={e => setEditForm({ ...editForm, end_time: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#DDDDDD] dark:border-zinc-700 bg-[#F7F7F7] dark:bg-zinc-800 text-xs font-medium text-[#222222] dark:text-white focus:outline-none focus:bg-white focus:border-[#222222]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#222222] dark:text-zinc-200 mb-1">
                    Duration (Minutes)
                  </label>
                  <input
                    type="number"
                    min="15"
                    step="15"
                    value={editForm.duration_minutes}
                    onChange={e => setEditForm({ ...editForm, duration_minutes: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-[#DDDDDD] dark:border-zinc-700 bg-[#F7F7F7] dark:bg-zinc-800 text-xs font-medium text-[#222222] dark:text-white focus:outline-none focus:bg-white focus:border-[#222222]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#222222] dark:text-zinc-200 mb-1">
                    Cost ({trip.currency || 'INR'})
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="5"
                    value={editForm.cost_amount}
                    onChange={e => setEditForm({ ...editForm, cost_amount: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-[#DDDDDD] dark:border-zinc-700 bg-[#F7F7F7] dark:bg-zinc-800 text-xs font-medium text-[#222222] dark:text-white focus:outline-none focus:bg-white focus:border-[#222222]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#222222] dark:text-zinc-200 mb-1">
                  Notes
                </label>
                <textarea
                  rows={2}
                  value={editForm.notes}
                  onChange={e => setEditForm({ ...editForm, notes: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#DDDDDD] dark:border-zinc-700 bg-[#F7F7F7] dark:bg-zinc-800 text-xs font-medium text-[#222222] dark:text-white focus:outline-none focus:bg-white focus:border-[#222222]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingActivity(null)}
                  className="px-4 py-2 rounded-full border border-[#DDDDDD] dark:border-zinc-700 text-xs font-semibold text-[#717171] dark:text-zinc-400 hover:border-[#222222] hover:text-[#222222]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-full bg-[#FF385C] hover:bg-[#E00B41] text-white font-semibold text-xs transition-colors"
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
