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
} from 'lucide-react';
import { DayPlan, Itinerary, ItineraryActivity, ValidationFinding } from '../../types';

interface ItineraryTimelineProps {
  itinerary: Itinerary;
  selectedDayNumber: number;
  onSelectDay: (dayNum: number) => void;
  onReorderDay: (dayNum: number, activityIds: string[]) => Promise<void>;
  onEditActivity: (activity: ItineraryActivity) => void;
  isReadOnly?: boolean;
}

export const ItineraryTimeline: React.FC<ItineraryTimelineProps> = ({
  itinerary,
  selectedDayNumber,
  onSelectDay,
  onReorderDay,
  onEditActivity,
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
              className={`flex-shrink-0 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 border ${
                isSelected
                  ? 'bg-teal-600 text-white border-teal-600 shadow-sm shadow-teal-600/30'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-teal-500/50'
              }`}
            >
              <span>Day {d.day_number}</span>
              <span className="text-xs opacity-80 font-normal">
                {new Date(d.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
              </span>
              {hasDayWarning && <AlertTriangle className="w-3.5 h-3.5 text-amber-300" />}
            </button>
          );
        })}
      </div>

      {/* Day Header & Weather Forecast Bar */}
      {currentDay && (
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span>Day {currentDay.day_number}:</span>
              <span className="font-medium text-slate-600 dark:text-slate-300">{currentDay.theme}</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {currentDay.activities.length} stops planned • Total transit: ~
              {Math.round(currentDay.total_travel_time_seconds / 60)} min (
              {(currentDay.total_travel_distance_meters / 1000).toFixed(1)} km)
            </p>
          </div>

          {currentDay.weather_summary && (
            <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200/50 dark:border-teal-800/40 text-xs text-teal-800 dark:text-teal-200">
              <CloudSun className="w-4 h-4 text-teal-600 dark:text-teal-400 flex-shrink-0" />
              <div>
                <span className="font-semibold">{currentDay.weather_summary}</span>
                {currentDay.temperature_high_c !== undefined && (
                  <span className="ml-1 opacity-80">
                    ({currentDay.temperature_high_c}°C / {currentDay.temperature_low_c}°C)
                  </span>
                )}
                {currentDay.precipitation_chance_pct ? (
                  <span className="ml-1 text-indigo-600 dark:text-indigo-400 font-medium">
                    • {currentDay.precipitation_chance_pct}% rain
                  </span>
                ) : null}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Day Validation Warnings */}
      {dayFindings.length > 0 && (
        <div className="space-y-2">
          {dayFindings.map((f, idx) => (
            <div
              key={idx}
              className={`p-3 rounded-xl border flex items-start gap-2.5 text-xs ${
                f.severity === 'critical'
                  ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
                  : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200'
              }`}
            >
              {f.severity === 'critical' ? (
                <ShieldAlert className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              )}
              <div>
                <span className="font-bold uppercase tracking-wider text-[10px] mr-1.5">{f.rule_code}:</span>
                <span>{f.message}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Draggable Activity Timeline */}
      {currentDay && (
        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId={`day-${currentDay.day_number}`} isDropDisabled={isReadOnly}>
            {provided => (
              <div
                {...provided.droppableProps}
                ref={provided.innerRef}
                className={`space-y-4 ${isUpdating ? 'opacity-60 pointer-events-none' : ''}`}
              >
                {currentDay.activities.map((act, index) => {
                  const leg = currentDay.legs[index];

                  return (
                    <React.Fragment key={act.id}>
                      <Draggable draggableId={act.id} index={index} isDragDisabled={isReadOnly}>
                        {(dragProvided, snapshot) => (
                          <div
                            ref={dragProvided.innerRef}
                            {...dragProvided.draggableProps}
                            className={`p-4 rounded-2xl border transition-all ${
                              snapshot.isDragging
                                ? 'bg-teal-50 dark:bg-slate-800 border-teal-500 shadow-xl scale-[1.02]'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-sm'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-start gap-3">
                                {!isReadOnly && (
                                  <div
                                    {...dragProvided.dragHandleProps}
                                    className="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-grab active:cursor-grabbing mt-0.5"
                                  >
                                    <GripVertical className="w-4 h-4" />
                                  </div>
                                )}

                                <div className="w-7 h-7 rounded-full bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-bold text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                                  {index + 1}
                                </div>

                                <div>
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <h4 className="font-bold text-slate-900 dark:text-white text-base">
                                      {act.title}
                                    </h4>
                                    {act.is_mandatory && (
                                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300/40">
                                        Must-Visit
                                      </span>
                                    )}
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 capitalize">
                                      {act.category.replace('_', ' ')}
                                    </span>
                                  </div>

                                  <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-slate-500 dark:text-slate-400">
                                    <span className="flex items-center gap-1 font-semibold text-teal-600 dark:text-teal-400">
                                      <Clock className="w-3.5 h-3.5" />
                                      {act.start_time} – {act.end_time} ({act.duration_minutes}m)
                                    </span>

                                    <span className="flex items-center gap-1">
                                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                                      {act.address || 'Central Landmark'}
                                    </span>

                                    <span className="flex items-center gap-1 font-medium">
                                      <DollarSign className="w-3.5 h-3.5 text-slate-400" />
                                      {act.cost_amount > 0 ? (
                                        <span>
                                          ${act.cost_amount.toFixed(2)}{' '}
                                          <span className="text-[10px] uppercase text-slate-400">
                                            ({act.price_status})
                                          </span>
                                        </span>
                                      ) : (
                                        <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Free admission</span>
                                      )}
                                    </span>
                                  </div>

                                  {act.notes && (
                                    <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 italic bg-slate-50 dark:bg-slate-800/40 p-2 rounded-lg">
                                      {act.notes}
                                    </p>
                                  )}

                                  {/* Sourced Provenance Tag */}
                                  {act.provenance && (
                                    <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-slate-400">
                                      <CheckCircle2 className="w-3.5 h-3.5 text-teal-500" />
                                      <span>Source: {act.provenance.source_provider}</span>
                                      {act.provenance.source_url && (
                                        <a
                                          href={act.provenance.source_url}
                                          target="_blank"
                                          rel="noreferrer"
                                          className="text-teal-600 hover:underline flex items-center gap-0.5 ml-1"
                                        >
                                          <span>verify</span>
                                          <ExternalLink className="w-2.5 h-2.5" />
                                        </a>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>

                              {!isReadOnly && (
                                <button
                                  onClick={() => onEditActivity(act)}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                  title="Edit activity"
                                >
                                  <Edit2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </Draggable>

                      {/* Travel Leg connector between stops */}
                      {leg && index < currentDay.activities.length - 1 && (
                        <div className="my-1.5 ml-10 pl-4 border-l-2 border-dashed border-teal-500/40 py-2 flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                          <div className="w-6 h-6 rounded-full bg-teal-50 dark:bg-teal-950/60 border border-teal-300/40 flex items-center justify-center text-teal-600 dark:text-teal-400">
                            <Navigation className="w-3 h-3 rotate-45" />
                          </div>
                          <span>
                            {Math.round(leg.duration_seconds / 60)} min drive / transit (
                            {(leg.distance_meters / 1000).toFixed(1)} km) to next stop
                          </span>
                        </div>
                      )}
                    </React.Fragment>
                  );
                })}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      )}
    </div>
  );
};
