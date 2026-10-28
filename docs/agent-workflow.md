# TripMind AI — Multi-Agent Workflow Specification

## 1. Multi-Agent Workflow State Transition

```mermaid
stateDiagram-v2
    [*] --> Initialized: User Submits Trip Requirements
    Initialized --> DestinationResearch: Trip Orchestrator Dispatches
    DestinationResearch --> PreferenceRanking: Discovered POIs & Must-Visits
    PreferenceRanking --> ConcurrentContextResearch: Scored & Filtered Places
    
    state ConcurrentContextResearch {
        [*] --> WeatherFetch
        [*] --> AccommodationBenchmark
        [*] --> TransportEvaluation
        WeatherFetch --> DoneContext
        AccommodationBenchmark --> DoneContext
        TransportEvaluation --> DoneContext
    }
    
    ConcurrentContextResearch --> ItineraryPlanning: Real Context Ready
    ItineraryPlanning --> DeterministicOptimization: Day Stop Buckets Created
    DeterministicOptimization --> BudgetIntelligence: Sequenced Routes & Legs
    BudgetIntelligence --> CriticVerification: Cost Breakdown Computed
    
    state CriticVerification {
        [*] --> AuditTimeOverlaps
        [*] --> AuditTravelBuffers
        [*] --> AuditBudgetCeilings
        [*] --> AuditMandatoryStops
    }
    
    CriticVerification --> PersistedItinerary: No Critical Violations
    CriticVerification --> ReplanningLoop: Critical Issues Detected
    
    state ReplanningLoop {
        [*] --> ApplyDeterministicRepairs
        ApplyDeterministicRepairs --> ReAuditCritic
    }
    
    ReplanningLoop --> PersistedItinerary: Repaired within Max Replans
    ReplanningLoop --> PartialItineraryWarning: Max Retries Exceeded
    
    PersistedItinerary --> [*]
    PartialItineraryWarning --> [*]
```

---

## 2. Agent Responsibilities & Data Contracts

### 1. Trip Orchestrator Agent
- **Inputs**: `TripCreate` request specification.
- **Outputs**: `WorkflowState` containing day schedules, cost estimates, validation findings, and event traces.
- **Constraints**: Bounded timeouts, unique correlation `run_id`, non-recursive execution.

### 2. Destination Research Agent
- **Inputs**: Destination coordinates and radius (meters).
- **Outputs**: Deduplicated list of `PlaceCreate` records.
- **Provider**: OpenStreetMap Overpass QL API and Nominatim.

### 3. Preference Agent
- **Inputs**: Discovered places, travel styles, interests, accessibility constraints, must-visits (+100 score bonus), exclusions (-1000 score penalty).
- **Outputs**: Ranked `ScoredPlace` array with human-readable preference explanations.

### 4. Route Agent
- **Inputs**: Coordinates of origin and destination stops.
- **Outputs**: `RouteLeg` with driving/walking distance in meters, duration in seconds, and geometry polyline.
- **Provider**: OSRM Project Routing API with haversine urban road-network model fallback.

### 5. Weather Agent
- **Inputs**: Coordinates and date range.
- **Outputs**: `WeatherDayInfo` map (high/low temperature, precipitation probability %, weather summary).
- **Provider**: Open-Meteo Forecast API (0–16 days) or Open-Meteo Climate Archive (>16 days).

### 6. Accommodation Agent
- **Inputs**: Duration, traveler count, budget tier, preferred type (hotel, apartment, boutique, hostel).
- **Outputs**: `AccommodationOption` list with room count assumptions and authentic booking search URLs (Booking.com / Google Hotels).

### 7. Transport Agent
- **Inputs**: Origin, destination, travelers count, preferred modes.
- **Outputs**: Multi-day transit pass options, rental car estimates, and rideshare comparisons.

### 8. Budget Agent
- **Inputs**: Scheduled activity admission fees, accommodation options, transit costs, dining benchmarks.
- **Outputs**: `BudgetAnalysis` with total cost, per-person per-day breakdown, utilization %, and overrun flags.

### 9. Itinerary Planner Agent
- **Inputs**: Ranked candidate places, pace level (relaxed: 2, moderate: 3, fast: 4 stops/day).
- **Outputs**: Day plans with non-overlapping slot times, lunch breaks, and rest periods.

### 10. Critic & Verification Agent
- **Inputs**: Generated day plans and budget analysis.
- **Outputs**: Typed `ValidationFinding` records with severity levels (`CRITICAL`, `WARNING`, `INFO`).
- **Rules Verified**:
  - `OVERLAP_DETECTED`: Activity start before previous activity end.
  - `TRAVEL_BUFFER_TIGHT`: Less than 15 minutes between consecutive distant stops.
  - `BUDGET_OVERRUN`: Total cost exceeds user budget ceiling.
  - `MANDATORY_STOP_MISSING`: User must-visit attraction not scheduled.
  - `DAY_OVERLOAD`: More than 5 activities on a single day.
  - `WEATHER_RAIN_RISK`: High rain forecast on outdoor activity.

### 11. Deterministic Optimization Engine
- **Algorithm**: Google OR-Tools Traveling Salesperson Problem (TSP) solver / Guided Local Search.
- **Objective Function**: Minimize $\sum_{i,j} d(i,j)$ subject to time windows and mandatory stop inclusion.

### 12. Replanning Agent
- **Inputs**: Critical findings from Critic.
- **Actions**: Shifts start times to eliminate overlaps, substitutes expensive optional activities with free scenic stops, or suggests indoor alternatives during rain storms.
- **Limit**: Strictly bounded to 3 iterations.

