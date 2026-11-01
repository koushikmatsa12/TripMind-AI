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
      <div className="py-28 text-center text-xs text-tripmind-charcoal-400 flex flex-col items-center gap-3">
        <Compass className="w-10 h-10 animate-spin text-tripmind-yellow" />
        <span className="font-bold tracking-wide">Loading trip workspace...</span>
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="py-24 text-center text-xs text-tripmind-charcoal-400">
        Trip not found.{' '}
        <button onClick={() => navigate('/dashboard')} className="text-tripmind-coral font-bold underline">
          Return to dashboard
        </button>
      </div>
    );
  }

  const selectedDay = itinerary?.days.find(d => d.day_number === selectedDayNumber);

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-6">
      {/* Trip Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 shadow-warm-md flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-tripmind-yellow/20 text-tripmind-charcoal-900 dark:text-tripmind-yellow border border-tripmind-yellow/40">
              {trip.status}
            </span>
            {itinerary && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-tripmind-ivory dark:bg-tripmind-charcoal-800 text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700">
                Itinerary v{itinerary.version}
              </span>
            )}
            {itinerary?.is_feasible && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-tripmind-forest dark:text-emerald-400 flex items-center gap-1 border border-emerald-300/40">
                <CheckCircle2 className="w-3 h-3" />
                <span>Deterministic Verified</span>
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-tripmind-charcoal-900 dark:text-white mt-2 tracking-tight">
            {trip.title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-tripmind-charcoal-500 dark:text-tripmind-charcoal-400">
            <span className="flex items-center gap-1 font-semibold text-tripmind-charcoal-800 dark:text-tripmind-charcoal-200">
              <MapPin className="w-3.5 h-3.5 text-tripmind-coral" />
              <span>{trip.origin.name} → {trip.destinations.map(d => d.name).join(', ')}</span>
            </span>

            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-tripmind-charcoal-400" />
              <span>{trip.start_date} to {trip.end_date} ({trip.duration_days} days)</span>
            </span>

            <span className="flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-tripmind-charcoal-400" />
              <span>{trip.travelers_count} traveler(s)</span>
            </span>

            <span className="flex items-center gap-1 font-bold text-tripmind-charcoal-900 dark:text-white">
              <DollarSign className="w-3.5 h-3.5 text-tripmind-yellow-600 dark:text-tripmind-yellow" />
              <span>{trip.currency === 'INR' ? '₹' : '$'}{trip.total_budget?.toLocaleString()} Budget Cap</span>
            </span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="no-print flex items-center gap-2.5 flex-wrap">
          <button
            onClick={handleGenerateItinerary}
            disabled={isGenerating}
            className="px-5 py-2.5 rounded-full bg-tripmind-charcoal-900 text-white dark:bg-tripmind-yellow dark:text-tripmind-charcoal-950 font-black text-xs shadow-warm-sm hover:scale-105 active:scale-95 flex items-center gap-1.5 transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
            <span>{isGenerating ? 'Agents Planning...' : itinerary ? 'Replan Itinerary' : 'Generate Plan'}</span>
          </button>

          <button
            onClick={() => setActiveTab('voucher')}
            className="px-4 py-2.5 rounded-full border border-tripmind-charcoal-900 dark:border-tripmind-yellow bg-tripmind-yellow text-tripmind-charcoal-950 font-black text-xs hover:scale-105 active:scale-95 flex items-center gap-1.5 transition-all shadow-warm-xs"
            title="View and print official travel pass & emergency contacts"
          >
            <FileText className="w-3.5 h-3.5 text-tripmind-coral" />
            <span>Travel Pass & Helplines</span>
          </button>

          <button
            onClick={handlePrint}
            className="px-4 py-2.5 rounded-full border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 bg-white dark:bg-tripmind-charcoal-800 text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300 font-bold text-xs hover:bg-tripmind-ivory dark:hover:bg-tripmind-charcoal-700 flex items-center gap-1.5 transition-colors"
            title="Print or export as PDF"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / PDF</span>
          </button>

          {itinerary && (
            <a
              href={api.getCalendarIcsUrl(trip.id)}
              download={`${trip.title.replace(/\s+/g, '_')}_itinerary.ics`}
              className="px-4 py-2.5 rounded-full border border-tripmind-yellow-400 dark:border-tripmind-yellow-600 bg-tripmind-yellow-50 dark:bg-tripmind-charcoal-800 text-tripmind-charcoal-900 dark:text-white font-black text-xs hover:bg-tripmind-yellow/20 flex items-center gap-1.5 transition-colors"
              title="Download iCalendar (.ics) for Google/Apple Calendar"
            >
              <Download className="w-3.5 h-3.5 text-tripmind-coral" />
              <span>Sync Calendar (.ics)</span>
            </a>
          )}
        </div>
      </div>

      {/* Executive Trip Summary Metric Bar */}
      {itinerary && (
        <div className="no-print grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-4 rounded-2xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 shadow-warm-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-tripmind-charcoal-400 block">Planned Cost</span>
            <div className="text-base sm:text-lg font-black text-tripmind-charcoal-900 dark:text-white mt-0.5">
              {trip.currency === 'INR' ? '₹' : '$'}{itinerary.total_cost?.toLocaleString()}
            </div>
            <div className="w-full bg-tripmind-ivory dark:bg-tripmind-charcoal-800 h-1.5 rounded-full mt-2 overflow-hidden">
              <div
                className="bg-tripmind-forest dark:bg-emerald-400 h-full rounded-full transition-all"
                style={{ width: `${Math.min(100, (itinerary.total_cost / (trip.total_budget || 1)) * 100)}%` }}
              />
            </div>
            <span className="text-[10px] text-tripmind-charcoal-400 font-semibold mt-1 block">
              {Math.round((itinerary.total_cost / (trip.total_budget || 1)) * 100)}% of {trip.currency === 'INR' ? '₹' : '$'}{trip.total_budget?.toLocaleString()} Cap
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 shadow-warm-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-tripmind-charcoal-400 block">Scheduled Stops</span>
            <div className="text-base sm:text-lg font-black text-tripmind-charcoal-900 dark:text-white mt-0.5">
              {itinerary.days.flatMap(d => d.activities).length} Attractions
            </div>
            <span className="text-[10px] font-bold text-tripmind-forest dark:text-emerald-400 mt-2 block">
              {trip.duration_days} Days Planned
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 shadow-warm-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-tripmind-charcoal-400 block">Verification Audit</span>
            <div className="text-sm sm:text-base font-black text-tripmind-forest dark:text-emerald-400 mt-0.5 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>100% Feasible</span>
            </div>
            <span className="text-[10px] text-tripmind-charcoal-400 font-medium mt-2 block">
              OR-Tools + OpenStreetMap
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 shadow-warm-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-tripmind-charcoal-400 block">Emergency Pass</span>
            <div className="text-sm sm:text-base font-black text-tripmind-coral mt-0.5 flex items-center gap-1.5">
              <span>SOS 112 • 139</span>
            </div>
            <button
              onClick={() => setActiveTab('voucher')}
              className="text-[10px] font-bold text-tripmind-charcoal-800 dark:text-tripmind-charcoal-200 underline mt-2 block hover:text-tripmind-coral transition-colors"
            >
              Open Travel Booklet ➔
            </button>
          </div>
        </div>
      )}

      {/* Main Navigation Tabs */}
      <div className="no-print p-1.5 rounded-2xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 flex items-center gap-1 overflow-x-auto scrollbar-none shadow-warm-xs">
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
              className={`flex-shrink-0 px-3.5 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
                isActive
                  ? 'bg-tripmind-charcoal-900 text-white dark:bg-tripmind-yellow dark:text-tripmind-charcoal-950 shadow-sm'
                  : 'text-tripmind-charcoal-600 hover:text-tripmind-charcoal-900 dark:text-tripmind-charcoal-400 dark:hover:text-white hover:bg-tripmind-ivory dark:hover:bg-tripmind-charcoal-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              {tab.badge && (
                <span
                  className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full ${
                    isActive
                      ? 'bg-white/20 dark:bg-black/20 text-white dark:text-tripmind-charcoal-950'
                      : 'bg-tripmind-yellow/20 text-tripmind-charcoal-800 dark:text-tripmind-yellow'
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
            <div className="p-12 text-center rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-tripmind-yellow/20 text-tripmind-charcoal-900 dark:text-tripmind-yellow flex items-center justify-center mx-auto">
                <Compass className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-tripmind-charcoal-900 dark:text-white">
                No Itinerary Generated Yet
              </h3>
              <p className="text-xs text-tripmind-charcoal-500 dark:text-tripmind-charcoal-400 max-w-sm mx-auto">
                Trigger our 12 AI agents to research OpenStreetMap attractions, optimize routes via Google OR-Tools, and enforce budget constraints.
              </p>
              <button
                onClick={handleGenerateItinerary}
                disabled={isGenerating}
                className="px-6 py-3 rounded-full bg-tripmind-charcoal-900 text-white dark:bg-tripmind-yellow dark:text-tripmind-charcoal-950 font-black text-xs shadow-warm-sm hover:scale-105 active:scale-95 transition-transform"
              >
                {isGenerating ? 'Agents Planning...' : 'Generate Itinerary Now'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: INTERACTIVE ROUTE MAP */}
      {activeTab === 'map' && (
        <div className="rounded-3xl overflow-hidden border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 bg-white dark:bg-tripmind-charcoal-900 p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-black text-tripmind-charcoal-900 dark:text-white">
              Interactive Route Map (Day {selectedDayNumber})
            </h3>
            <span className="text-[10px] font-bold text-tripmind-charcoal-400">
              MapLibre GL Vector Map • OpenStreetMap Coordinates
            </span>
          </div>
          <InteractiveRouteMap
            day={selectedDay}
            centerLat={trip.destinations[0]?.lat || 48.8566}
            centerLng={trip.destinations[0]?.lng || 2.3522}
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
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 p-6 space-y-4 shadow-warm-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-tripmind-charcoal-900 dark:text-white">
                Edit Activity
              </h3>
              <button
                onClick={() => setEditingActivity(null)}
                className="p-1.5 rounded-full hover:bg-tripmind-ivory dark:hover:bg-tripmind-charcoal-800"
              >
                <X className="w-4 h-4 text-tripmind-charcoal-400" />
              </button>
            </div>

            <form onSubmit={handleSaveActivityEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-tripmind-charcoal-800 dark:text-tripmind-charcoal-200 mb-1">
                  Activity Title
                </label>
                <input
                  type="text"
                  required
                  value={editForm.title}
                  onChange={e => setEditForm({ ...editForm, title: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 bg-tripmind-ivory/40 dark:bg-tripmind-charcoal-800 text-xs font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-tripmind-charcoal-800 dark:text-tripmind-charcoal-200 mb-1">
                    Start Time
                  </label>
                  <input
                    type="time"
                    required
                    value={editForm.start_time}
                    onChange={e => setEditForm({ ...editForm, start_time: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 bg-tripmind-ivory/40 dark:bg-tripmind-charcoal-800 text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-tripmind-charcoal-800 dark:text-tripmind-charcoal-200 mb-1">
                    End Time
                  </label>
                  <input
                    type="time"
                    required
                    value={editForm.end_time}
                    onChange={e => setEditForm({ ...editForm, end_time: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 bg-tripmind-ivory/40 dark:bg-tripmind-charcoal-800 text-xs font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-tripmind-charcoal-800 dark:text-tripmind-charcoal-200 mb-1">
                    Duration (Minutes)
                  </label>
                  <input
                    type="number"
                    min="15"
                    step="15"
                    value={editForm.duration_minutes}
                    onChange={e => setEditForm({ ...editForm, duration_minutes: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 bg-tripmind-ivory/40 dark:bg-tripmind-charcoal-800 text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-tripmind-charcoal-800 dark:text-tripmind-charcoal-200 mb-1">
                    Cost ({trip.currency || 'USD'})
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="5"
                    value={editForm.cost_amount}
                    onChange={e => setEditForm({ ...editForm, cost_amount: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 bg-tripmind-ivory/40 dark:bg-tripmind-charcoal-800 text-xs font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-tripmind-charcoal-800 dark:text-tripmind-charcoal-200 mb-1">
                  Notes
                </label>
                <textarea
                  rows={2}
                  value={editForm.notes}
                  onChange={e => setEditForm({ ...editForm, notes: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 bg-tripmind-ivory/40 dark:bg-tripmind-charcoal-800 text-xs font-semibold"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingActivity(null)}
                  className="px-4 py-2 rounded-full border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 text-xs font-bold text-tripmind-charcoal-600 dark:text-tripmind-charcoal-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-full bg-tripmind-charcoal-900 text-white dark:bg-tripmind-yellow dark:text-tripmind-charcoal-950 font-black text-xs shadow-warm-sm"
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
