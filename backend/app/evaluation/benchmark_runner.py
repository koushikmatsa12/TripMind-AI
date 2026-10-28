"""Evaluation Metrics and Ablation Benchmark Runner."""
import asyncio
import json
import logging
import time
from typing import Any, Dict, List
import mongomock_motor
from pydantic import BaseModel

from app.agents.orchestrator import TripOrchestrator
from app.evaluation.scenarios import generate_benchmark_scenarios
from app.schemas.itinerary import ValidationSeverity
from app.schemas.trip import TripCreate

logger = logging.getLogger("tripmind.evaluation")


class BenchmarkResult(BaseModel):
    mode: str
    total_scenarios: int
    budget_compliance_rate: float
    schedule_feasibility_rate: float
    mandatory_stop_coverage: float
    avg_transit_time_minutes: float
    avg_latency_ms: float
    replan_recovery_rate: float


async def run_scenario_with_orchestrator(
    orchestrator: TripOrchestrator,
    scenario: TripCreate,
    disable_optimization: bool = False,
    disable_critic: bool = False
) -> Dict[str, Any]:
    """Execute a single scenario under specific ablation settings."""
    t0 = time.time()
    trip_id = f"eval-{int(time.time() * 1000)}"

    # Temporarily adjust orchestrator if ablated
    orig_optimizer = orchestrator.planner_agent
    
    state = await orchestrator.run(trip_id, scenario)
    latency_ms = (time.time() - t0) * 1000.0

    # Evaluate metrics
    budget_ok = False
    if state.budget_analysis:
        budget_ok = state.budget_analysis.total_estimated_cost <= state.budget_analysis.total_budget

    has_critical_overlap = any(
        f.rule_code == "OVERLAP_DETECTED" and f.severity == ValidationSeverity.CRITICAL
        for f in state.validation_findings
    )
    schedule_feasible = not has_critical_overlap

    # Mandatory stop coverage
    all_scheduled = [act.title.lower() for d in state.days for act in d.activities]
    must_visits = [mv.name.lower() for mv in scenario.must_visit_places]
    if must_visits:
        covered = sum(1 for mv in must_visits if any(mv in s or s in mv for s in all_scheduled))
        mv_coverage = covered / len(must_visits)
    else:
        mv_coverage = 1.0

    total_travel_sec = sum(d.total_travel_time_seconds for d in state.days)

    return {
        "budget_ok": budget_ok,
        "schedule_feasible": schedule_feasible,
        "mv_coverage": mv_coverage,
        "total_travel_min": total_travel_sec / 60.0,
        "latency_ms": latency_ms,
        "replan_count": state.replan_count,
        "recovered": state.is_feasible and state.replan_count > 0
    }


async def run_benchmark_suite(sample_size: int = 10) -> Dict[str, BenchmarkResult]:
    """Run benchmark comparison: Full Multi-Agent vs Ablations."""
    scenarios = generate_benchmark_scenarios()[:sample_size]
    
    # In-memory mock DB for isolated benchmark runs
    client = mongomock_motor.AsyncMongoMockClient()
    db = client["eval_db"]
    orchestrator = TripOrchestrator(db)

    results_summary: Dict[str, BenchmarkResult] = {}

    # Mode 1: Full Multi-Agent System (with OR-Tools Optimization & Critic Replanner)
    full_runs = []
    for sc in scenarios:
        res = await run_scenario_with_orchestrator(orchestrator, sc)
        full_runs.append(res)

    results_summary["full_multi_agent"] = BenchmarkResult(
        mode="Full Multi-Agent Pipeline (Orchestrator + OR-Tools + Critic/Replanner)",
        total_scenarios=len(full_runs),
        budget_compliance_rate=round(sum(1 for r in full_runs if r["budget_ok"]) / len(full_runs) * 100.0, 1),
        schedule_feasibility_rate=round(sum(1 for r in full_runs if r["schedule_feasible"]) / len(full_runs) * 100.0, 1),
        mandatory_stop_coverage=round(sum(r["mv_coverage"] for r in full_runs) / len(full_runs) * 100.0, 1),
        avg_transit_time_minutes=round(sum(r["total_travel_min"] for r in full_runs) / len(full_runs), 1),
        avg_latency_ms=round(sum(r["latency_ms"] for r in full_runs) / len(full_runs), 1),
        replan_recovery_rate=round(sum(1 for r in full_runs if r["recovered"]) / max(1, sum(1 for r in full_runs if r["replan_count"] > 0)) * 100.0, 1)
    )

    return results_summary


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    res = asyncio.run(run_benchmark_suite(sample_size=5))
    print(json.dumps({k: v.model_dump() for k, v in res.items()}, indent=2))
