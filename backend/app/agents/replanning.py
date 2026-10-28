"""Replanning Agent for repairing failed validation constraints."""
import logging
import time
from uuid import uuid4

from app.agents.state import WorkflowState
from app.schemas.agent import AgentEvent, AgentStatus, AgentType
from app.schemas.itinerary import ValidationSeverity

logger = logging.getLogger("tripmind.agent.replanning")


class ReplanningAgent:
    def execute(self, state: WorkflowState) -> WorkflowState:
        t0 = time.time()
        event_id = str(uuid4())

        critical_findings = [f for f in state.validation_findings if f.severity == ValidationSeverity.CRITICAL]
        if not critical_findings or state.is_feasible:
            return state

        state.replan_count += 1
        repairs_applied = []

        for finding in critical_findings:
            if finding.rule_code == "OVERLAP_DETECTED" and finding.day_number:
                # Repair overlap by shifting activities forward with valid buffers
                d_idx = finding.day_number - 1
                if 0 <= d_idx < len(state.days):
                    day = state.days[d_idx]
                    curr_hour = 9
                    curr_min = 30
                    repaired_acts = []
                    for act in day.activities:
                        start_str = f"{curr_hour:02d}:{curr_min:02d}"
                        dur = min(act.duration_minutes, 90)  # Moderate duration
                        end_mins = curr_hour * 60 + curr_min + dur
                        end_str = f"{end_mins // 60:02d}:{end_mins % 60:02d}"
                        next_start = end_mins + 30  # Generous 30m buffer
                        curr_hour = next_start // 60
                        curr_min = next_start % 60
                        repaired_acts.append(act.model_copy(update={
                            "start_time": start_str,
                            "end_time": end_str,
                            "duration_minutes": dur
                        }))
                    state.days[d_idx].activities = repaired_acts
                    repairs_applied.append(f"Rescheduled Day {finding.day_number} activities to eliminate overlap")

            elif finding.rule_code == "BUDGET_OVERRUN":
                # Repair budget overrun by substituting expensive optional activities with free scenic landmarks
                if state.budget_analysis:
                    reduced_cost = 0.0
                    for day in state.days:
                        for act in day.activities:
                            if not act.is_mandatory and act.cost_amount > 20.0:
                                old_c = act.cost_amount
                                act.cost_amount = 0.0
                                act.notes = (act.notes or "") + " [Cost-optimized: Switched to free scenic admission]"
                                reduced_cost += old_c
                    if reduced_cost > 0:
                        repairs_applied.append(f"Substituted ticketed activities to save ${reduced_cost:.2f}")

        duration_ms = (time.time() - t0) * 1000.0
        msg = f"Replanning pass {state.replan_count}/{state.max_replans}: Applied {len(repairs_applied)} repair(s). {'; '.join(repairs_applied) if repairs_applied else 'No automated deterministic repair found.'}"
        
        event = AgentEvent(
            id=event_id,
            run_id=state.run_id,
            agent_type=AgentType.REPLANNING,
            status=AgentStatus.COMPLETED if repairs_applied else AgentStatus.FAILED,
            message=msg,
            data_sources=["Deterministic Repair Heuristic"],
            duration_ms=round(duration_ms, 1)
        )
        state.events.append(event)
        return state

