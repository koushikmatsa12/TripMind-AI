"""Critic and Verification Agent."""
import logging
import time
from typing import List
from uuid import uuid4

from app.agents.state import WorkflowState
from app.schemas.agent import AgentEvent, AgentStatus, AgentType
from app.schemas.itinerary import ValidationFinding, ValidationSeverity

logger = logging.getLogger("tripmind.agent.critic")


def time_to_minutes(hh_mm: str) -> int:
    try:
        parts = hh_mm.split(":")
        return int(parts[0]) * 60 + int(parts[1])
    except Exception:
        return 0


class CriticAgent:
    def execute(self, state: WorkflowState) -> WorkflowState:
        t0 = time.time()
        event_id = str(uuid4())
        findings: List[ValidationFinding] = []

        # 1. Check Mandatory Destinations inclusion
        must_visits = [mv.name.lower() for mv in state.trip.must_visit_places]
        scheduled_names = []
        for d in state.days:
            for act in d.activities:
                scheduled_names.append(act.title.lower())

        for mv in must_visits:
            if not any(mv in s or s in mv for s in scheduled_names):
                findings.append(ValidationFinding(
                    severity=ValidationSeverity.CRITICAL,
                    rule_code="MANDATORY_STOP_MISSING",
                    message=f"Mandatory place '{mv.title()}' could not be fitted into the scheduled itinerary.",
                    details={"must_visit": mv}
                ))

        # 2. Check Overlapping Activities and Travel Buffer on each day
        for d in state.days:
            acts = d.activities
            for i in range(len(acts)):
                a1 = acts[i]
                start1 = time_to_minutes(a1.start_time)
                end1 = time_to_minutes(a1.end_time)

                if end1 <= start1:
                    findings.append(ValidationFinding(
                        severity=ValidationSeverity.CRITICAL,
                        rule_code="INVALID_TIME_INTERVAL",
                        message=f"Day {d.day_number}: Activity '{a1.title}' has invalid end time {a1.end_time} <= start {a1.start_time}.",
                        day_number=d.day_number,
                        activity_id=a1.id
                    ))

                if i < len(acts) - 1:
                    a2 = acts[i + 1]
                    start2 = time_to_minutes(a2.start_time)
                    
                    if start2 < end1:
                        findings.append(ValidationFinding(
                            severity=ValidationSeverity.CRITICAL,
                            rule_code="OVERLAP_DETECTED",
                            message=f"Day {d.day_number}: Activity '{a2.title}' starts ({a2.start_time}) before '{a1.title}' finishes ({a1.end_time}).",
                            day_number=d.day_number,
                            activity_id=a2.id
                        ))
                    elif (start2 - end1) < 15:
                        # Warning if buffer between activities is too tight
                        findings.append(ValidationFinding(
                            severity=ValidationSeverity.WARNING,
                            rule_code="TRAVEL_BUFFER_TIGHT",
                            message=f"Day {d.day_number}: Buffer between '{a1.title}' and '{a2.title}' is only {start2 - end1} min.",
                            day_number=d.day_number,
                            activity_id=a2.id
                        ))

            # Daily activity load
            if len(acts) > 5:
                findings.append(ValidationFinding(
                    severity=ValidationSeverity.WARNING,
                    rule_code="DAY_OVERLOAD",
                    message=f"Day {d.day_number}: High activity volume ({len(acts)} stops) may cause fatigue.",
                    day_number=d.day_number
                ))

            # Weather disruption warning: high precipitation on outdoor activity
            if d.precipitation_chance_pct and d.precipitation_chance_pct >= 50:
                outdoor_acts = [a for a in acts if a.is_weather_sensitive]
                if outdoor_acts:
                    findings.append(ValidationFinding(
                        severity=ValidationSeverity.WARNING,
                        rule_code="WEATHER_RAIN_RISK",
                        message=f"Day {d.day_number}: {d.precipitation_chance_pct}% rain forecast during outdoor activities ({', '.join(a.title for a in outdoor_acts)}). Indoor alternatives recommended.",
                        day_number=d.day_number
                    ))

        # 3. Check Budget Ceiling
        if state.budget_analysis and state.budget_analysis.over_budget:
            overage = round(state.budget_analysis.total_estimated_cost - state.budget_analysis.total_budget, 2)
            findings.append(ValidationFinding(
                severity=ValidationSeverity.CRITICAL,
                rule_code="BUDGET_OVERRUN",
                message=f"Estimated total cost (${state.budget_analysis.total_estimated_cost:,.2f}) exceeds total budget (${state.budget_analysis.total_budget:,.2f}) by ${overage:,.2f}.",
                details={"overage": overage, "utilization": state.budget_analysis.utilization_percentage}
            ))

        # Check critical feasibility
        has_critical = any(f.severity == ValidationSeverity.CRITICAL for f in findings)
        state.validation_findings = findings
        state.is_feasible = not has_critical

        duration_ms = (time.time() - t0) * 1000.0
        event = AgentEvent(
            id=event_id,
            run_id=state.run_id,
            agent_type=AgentType.CRITIC,
            status=AgentStatus.COMPLETED if not has_critical else AgentStatus.PARTIALLY_COMPLETED,
            message=f"Verification completed. Found {len(findings)} findings ({sum(1 for f in findings if f.severity == ValidationSeverity.CRITICAL)} critical). Feasible: {state.is_feasible}.",
            data_sources=["Deterministic Constraints Engine", "Time Interval Auditor", "Budget Ceiling Verifier"],
            duration_ms=round(duration_ms, 1)
        )
        state.events.append(event)
        return state

