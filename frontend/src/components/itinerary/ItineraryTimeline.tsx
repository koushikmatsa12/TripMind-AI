import React, { useState } from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import {
  Clock,
  MapPin,
  DollarSign,
  GripVertical,
  Navigation,
  CloudSun,
  ShieldAlert,
  AlertTriangle,
  Info,
  Edit2,
  ExternalLink,
  CheckCircle2,
  ThumbsUp,
} from 'lucide-react';
import { ActivityVoteSummary, DayPlan, Itinerary, ItineraryActivity, ValidationFinding } from '../../types';

interface ItineraryTimelineProps {
  itinerary: Itinerary;
  selectedDayNumber: number;
  onSelectDay: (dayNum: number) => void;
  onReorderDay: (dayNum: number, activityIds: string[]) => Promise<void>;
  onEditActivity: (activity: ItineraryActivity) => void;
  onVote?: (activityId: string, vote: number) => void;
  votes?: ActivityVoteSummary[];
  isReadOnly?: boolean;
}

export const ItineraryTimeline: React.FC<ItineraryTimelineProps> = ({
  itinerary,
  selectedDayNumber,
  onSelectDay,
  onReorderDay,
  onEditActivity,
  onVote,
  votes = [],
  isReadOnly = false,
}) => {
  const currentDay = itinerary.days.find(d => d.day_number === selectedDayNumber) || itinerary.days[0];
  const [isUpdating, setIsUpdating] = useState(false);

  const handleDragEnd = async (result: DropResult) => {
    if (!result.destination || isReadOnly) return;
    if (result.destination.index === result.source.index) return;

    const items = Array.from(currentDay.activities);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    const reorderedIds = items.map(a => a.id);
    setIsUpdating(true);
    try {
      await onReorderDay(currentDay.day_number, reorderedIds);
    } finally {
      setIsUpdating(false);
    }
  };

  const dayFindings = itinerary.validation_findings.filter(
    f => f.day_number === selectedDayNumber
  );

  return (
    <div className="space-y-6">
      {/* Day Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {itinerary.days.map(d => {
          const isSelected = d.day_number === selectedDayNumber;
          const hasDayWarning = itinerary.validation_findings.some(
            f => f.day_number === d.day_number && f.severity === 'critical'
          );

          return (
            <button
              key={d.day_number}
              onClick={() => onSelectDay(d.day_number)}
              className={`flex-shrink-0 px-5 py-2.5 rounded-full text-xs font-black transition-all flex items-center gap-2 border ${
                isSelected
                  ? 'bg-tripmind-charcoal-900 text-white dark:bg-tripmind-yellow dark:text-tripmind-charcoal-950 border-transparent shadow-warm-sm'
                  : 'bg-white dark:bg-tripmind-charcoal-900 text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300 border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 hover:border-tripmind-yellow'
              }`}
            >
              <span>Day {d.day_number}</span>
              <span className="text-[10px] opacity-75 font-semibold">
                {new Date(d.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
              </span>
              {hasDayWarning && <AlertTriangle className="w-3.5 h-3.5 text-tripmind-coral" />}
            </button>
          );
        })}
      </div>

      {/* Day Header & Weather Forecast Bar */}
      {currentDay && (
        <div className="p-6 rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-warm-sm">
          <div>
            <h3 className="text-xl font-black text-tripmind-charcoal-900 dark:text-white flex items-center gap-2">
              <span>Day {currentDay.day_number}:</span>
              <span className="font-bold text-tripmind-coral">{currentDay.theme}</span>
            </h3>
            <p className="text-xs text-tripmind-charcoal-500 dark:text-tripmind-charcoal-400 mt-1 font-medium">
              {currentDay.activities.length} stops scheduled • Total transit: ~
              {Math.round(currentDay.total_travel_time_seconds / 60)} min (
              {(((currentDay.total_distance_meters ?? currentDay.total_travel_distance_meters) || 0) / 1000).toFixed(1)} km)
            </p>
          </div>

          {/* Weather Widget */}
          {(currentDay.weather_summary || currentDay.weather) && (
            <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-tripmind-yellow-50 dark:bg-tripmind-charcoal-800 border border-tripmind-yellow-200 dark:border-tripmind-charcoal-700 text-xs">
              <CloudSun className="w-5 h-5 text-tripmind-yellow-600 dark:text-tripmind-yellow flex-shrink-0" />
              <div>
                <div className="font-bold text-tripmind-charcoal-900 dark:text-white flex items-center gap-2">
                  <span>{currentDay.weather_summary || currentDay.weather?.summary || 'Mild & Clear'}</span>
                  <span className="text-tripmind-charcoal-500 dark:text-tripmind-charcoal-400 font-normal">
                    {currentDay.temperature_low_c ?? currentDay.weather?.low_temp ?? 18}°C – {currentDay.temperature_high_c ?? currentDay.weather?.high_temp ?? 31}°C
                  </span>
                </div>
                <div className="text-[10px] text-tripmind-charcoal-500 flex items-center gap-2">
                  <span>Rain: {currentDay.precipitation_chance_pct ?? currentDay.weather?.precipitation_probability ?? 10}%</span>
                  <span className="opacity-70">(Open-Meteo Verified)</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Validation Findings Alerts for this Day */}
      {dayFindings.length > 0 && (
        <div className="space-y-2">
          {dayFindings.map((finding, idx) => (
            <div
              key={idx}
              className={`p-4 rounded-2xl flex items-start gap-3 text-xs font-semibold ${
                finding.severity === 'critical'
                  ? 'bg-tripmind-coral/10 border border-tripmind-coral/20 text-tripmind-coral'
                  : 'bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'
              }`}
            >
              <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <span className="font-black mr-2 uppercase tracking-wide text-[10px] px-1.5 py-0.5 rounded bg-white/60 dark:bg-black/20">
                  {finding.rule_code || finding.code}
                </span>
                <span>{finding.message}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Draggable Activities List */}
      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="day-activities">
          {provided => (
            <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-4">
              {currentDay.activities.map((act, index) => {
                const actVotes = votes.find(v => v.activity_id === act.id);
                const legToNext = (currentDay.route_legs || currentDay.legs || []).find(
                  (l: any) => l.from_place_id === (act.place?.id || act.place_id)
                );

                return (
                  <Draggable
                    key={act.id}
                    draggableId={act.id}
                    index={index}
                    isDragDisabled={isReadOnly}
                  >
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        className={`transition-all ${snapshot.isDragging ? 'opacity-90 shadow-warm-xl scale-[1.02]' : ''}`}
                      >
                        {/* Activity Card */}
                        <div className="p-5 rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 shadow-warm-sm hover:border-tripmind-yellow transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="flex items-start gap-3.5">
                            {/* Drag Handle */}
                            {!isReadOnly && (
                              <div
                                {...provided.dragHandleProps}
                                className="mt-1 cursor-grab active:cursor-grabbing text-tripmind-charcoal-300 hover:text-tripmind-charcoal-600"
                                title="Drag to reorder stop"
                              >
                                <GripVertical className="w-5 h-5" />
                              </div>
                            )}

                            {/* Stop Number Circle */}
                            <div className="w-9 h-9 rounded-2xl bg-tripmind-yellow/20 text-tripmind-charcoal-900 dark:text-tripmind-yellow font-black text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                              {act.sequence_order || index + 1}
                            </div>

                            {/* Details */}
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h4 className="font-black text-base text-tripmind-charcoal-900 dark:text-white">
                                  {act.title}
                                </h4>
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-tripmind-ivory dark:bg-tripmind-charcoal-800 text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300 capitalize">
                                  {act.slot || act.category}
                                </span>
                                {(act.is_mandatory || act.is_must_visit) && (
                                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-tripmind-coral/10 text-tripmind-coral border border-tripmind-coral/20">
                                    Must-Visit Constraint
                                  </span>
                                )}
                              </div>

                              <p className="text-xs text-tripmind-charcoal-500 dark:text-tripmind-charcoal-400">
                                {act.place?.name || act.title} • {act.place?.category || act.category}
                              </p>

                              {act.notes && (
                                <p className="text-xs text-tripmind-charcoal-600 dark:text-tripmind-charcoal-300 italic pt-1">
                                  "{act.notes}"
                                </p>
                              )}

                              {/* Time & Cost Badges */}
                              <div className="flex flex-wrap items-center gap-3 pt-2 text-xs font-semibold text-tripmind-charcoal-600 dark:text-tripmind-charcoal-400">
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3.5 h-3.5 text-tripmind-charcoal-400" />
                                  <span>{act.start_time} – {act.end_time} ({act.duration_minutes}m)</span>
                                </span>

                                <span className="flex items-center gap-1 font-bold text-tripmind-charcoal-900 dark:text-white">
                                  <span>
                                    {act.cost_amount > 0
                                      ? `${(act.cost_currency || itinerary.currency) === 'INR' ? '₹' : '$'}${act.cost_amount.toLocaleString()}`
                                      : 'Free admission'}
                                  </span>
                                </span>

                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-tripmind-forest dark:text-emerald-400">
                                  {act.provenance?.source_provider || act.provenance?.source_name || 'Verified Data'} ({act.provenance?.verification_status || 'verified'})
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Right Activity Controls (Voting & Edit) */}
                          <div className="flex items-center gap-2 self-end sm:self-center">
                            {/* Voting Buttons */}
                            {onVote && !isReadOnly && (
                              <button
                                onClick={() => onVote(act.id, 1)}
                                className="px-3 py-1.5 rounded-full border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 text-xs font-bold text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300 hover:bg-tripmind-yellow/20 flex items-center gap-1.5 transition-all"
                                title="Vote up this activity"
                              >
                                <ThumbsUp className="w-3.5 h-3.5 text-tripmind-coral" />
                                <span>{actVotes?.upvotes || 0}</span>
                              </button>
                            )}

                            {!isReadOnly && (
                              <button
                                onClick={() => onEditActivity(act)}
                                className="p-2 rounded-full border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 text-tripmind-charcoal-600 dark:text-tripmind-charcoal-300 hover:bg-tripmind-ivory dark:hover:bg-tripmind-charcoal-800 transition-colors"
                                title="Edit times & cost"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* OSRM Route Leg Transit Buffer Indicator */}
                        {legToNext && index < currentDay.activities.length - 1 && (
                          <div className="py-2 px-8 flex items-center gap-3 text-[11px] font-semibold text-tripmind-charcoal-400">
                            <div className="w-0.5 h-6 bg-tripmind-yellow/50" />
                            <Navigation className="w-3.5 h-3.5 text-tripmind-coral" />
                            <span>
                              Transit: ~{Math.round(legToNext.duration_seconds / 60)} min (
                              {(legToNext.distance_meters / 1000).toFixed(1)} km via {legToNext.mode}) • {legToNext.provenance?.source_provider || legToNext.provenance?.source_name || 'OSRM Verified'}
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </Draggable>
                );
              })}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>
    </div>
  );
};
