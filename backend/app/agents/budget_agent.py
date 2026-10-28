"""Budget Agent."""
import logging
import time
from uuid import uuid4

from app.agents.state import WorkflowState
from app.schemas.agent import AgentEvent, AgentStatus, AgentType
from app.schemas.budget import BudgetAnalysis, BudgetCategory, CategoryEstimate
from app.schemas.itinerary import PriceStatus

logger = logging.getLogger("tripmind.agent.budget")


class BudgetAgent:
    def execute(self, state: WorkflowState) -> WorkflowState:
        t0 = time.time()
        event_id = str(uuid4())

        days = max(1, (state.trip.end_date - state.trip.start_date).days + 1)
        travelers = max(1, state.trip.travelers_count)
        total_budget = state.trip.total_budget
        is_inr = state.trip.currency.upper() == "INR"

        # 1. Activities cost sum from scheduled days
        activity_cost = 0.0
        for day in state.days:
            for act in day.activities:
                activity_cost += act.cost_amount * travelers

        # 2. Accommodation cost
        accommodation_cost = 0.0
        if state.accommodation_options:
            accommodation_cost = state.accommodation_options[0].total_estimated_cost
        else:
            # Fallback benchmark
            nights = max(1, days - 1)
            base_nightly = 2800.0 if is_inr else 110.0
            accommodation_cost = base_nightly * nights * max(1, (travelers + 1) // 2)

        # 3. Transport cost (intercity + local)
        local_unit = 150.0 if is_inr else 10.0
        intercity_unit = 1200.0 if is_inr else 40.0
        local_transport_cost = local_unit * days * travelers
        intercity_transport_cost = intercity_unit * travelers  # Indicative transit/train/fuel benchmark

        # 4. Food benchmark (per person per day)
        food_per_person_day = 850.0 if is_inr else 35.0
        food_cost = food_per_person_day * days * travelers

        # 5. Miscellaneous & shopping benchmark
        misc_cost = (250.0 if is_inr else 15.0) * days
        shopping_cost = (1500.0 if is_inr else 20.0) * travelers

        # 6. Contingency (5% of calculated baseline)
        subtotal = (
            activity_cost + accommodation_cost + local_transport_cost +
            intercity_transport_cost + food_cost + misc_cost + shopping_cost
        )
        contingency_cost = round(subtotal * 0.05, 2)
        total_estimated = round(subtotal + contingency_cost, 2)

        # Build category breakdown
        categories = {
            BudgetCategory.ACCOMMODATION.value: CategoryEstimate(
                category=BudgetCategory.ACCOMMODATION,
                amount=round(accommodation_cost, 2),
                per_person=round(accommodation_cost / travelers, 2),
                per_day=round(accommodation_cost / days, 2),
                price_status=PriceStatus.ESTIMATED,
                is_fixed=True,
                description="Estimated lodging cost for full stay"
            ),
            BudgetCategory.ACTIVITIES.value: CategoryEstimate(
                category=BudgetCategory.ACTIVITIES,
                amount=round(activity_cost, 2),
                per_person=round(activity_cost / travelers, 2),
                per_day=round(activity_cost / days, 2),
                price_status=PriceStatus.ESTIMATED,
                is_fixed=False,
                description="Attractions admission & ticket fees"
            ),
            BudgetCategory.FOOD.value: CategoryEstimate(
                category=BudgetCategory.FOOD,
                amount=round(food_cost, 2),
                per_person=round(food_cost / travelers, 2),
                per_day=round(food_cost / days, 2),
                price_status=PriceStatus.ESTIMATED,
                is_fixed=False,
                description="Daily dining, cafes, and groceries"
            ),
            BudgetCategory.LOCAL_TRANSPORT.value: CategoryEstimate(
                category=BudgetCategory.LOCAL_TRANSPORT,
                amount=round(local_transport_cost, 2),
                per_person=round(local_transport_cost / travelers, 2),
                per_day=round(local_transport_cost / days, 2),
                price_status=PriceStatus.ESTIMATED,
                is_fixed=False,
                description="Metro passes, city buses, and local transit"
            ),
            BudgetCategory.INTERCITY_TRANSPORT.value: CategoryEstimate(
                category=BudgetCategory.INTERCITY_TRANSPORT,
                amount=round(intercity_transport_cost, 2),
                per_person=round(intercity_transport_cost / travelers, 2),
                per_day=round(intercity_transport_cost / days, 2),
                price_status=PriceStatus.ESTIMATED,
                is_fixed=True,
                description="Travel to/from origin and destination"
            ),
            BudgetCategory.CONTINGENCY.value: CategoryEstimate(
                category=BudgetCategory.CONTINGENCY,
                amount=round(contingency_cost, 2),
                per_person=round(contingency_cost / travelers, 2),
                per_day=round(contingency_cost / days, 2),
                price_status=PriceStatus.ESTIMATED,
                is_fixed=False,
                description="5% reserve for unexpected expenses"
            )
        }

        remaining = round(total_budget - total_estimated, 2)
        util_pct = round((total_estimated / total_budget) * 100.0, 1) if total_budget > 0 else 100.0
        over_budget = total_estimated > total_budget

        potential_savings = 0.0
        if over_budget:
            # Suggest savings on accommodation and dining
            potential_savings = round(accommodation_cost * 0.25 + food_cost * 0.15, 2)

        analysis = BudgetAnalysis(
            trip_id=state.trip_id,
            total_budget=round(total_budget, 2),
            total_estimated_cost=total_estimated,
            cost_per_person=round(total_estimated / travelers, 2),
            cost_per_day=round(total_estimated / days, 2),
            remaining_budget=remaining,
            utilization_percentage=util_pct,
            currency=state.trip.currency,
            categories=categories,
            potential_savings=potential_savings,
            actual_spending_total=0.0,
            actual_remaining_budget=round(total_budget, 2),
            over_budget=over_budget
        )

        state.budget_analysis = analysis
        duration_ms = (time.time() - t0) * 1000.0

        curr_sym = "₹" if is_inr else "$"
        event = AgentEvent(
            id=event_id,
            run_id=state.run_id,
            agent_type=AgentType.BUDGET,
            status=AgentStatus.COMPLETED,
            message=f"Calculated budget: total estimated {curr_sym}{total_estimated:,.2f} of {curr_sym}{total_budget:,.2f} ({util_pct}% utilization). Over-budget: {over_budget}.",
            data_sources=["Deterministic Arithmetic Engine", "Hospitality Rates", "Transit Tariffs"],
            duration_ms=round(duration_ms, 1)
        )
        state.events.append(event)
        return state

