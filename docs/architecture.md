# TripMind AI — System Architecture

## 1. Executive Summary
TripMind AI is an evidence-backed, multi-agent travel planning platform designed to synthesize real-world geographic data, deterministic route optimization, budget intelligence, live and historical weather observations, and group collaboration into verified day-by-day itineraries.

---

## 2. Architecture Diagram

```mermaid
graph TD
    Client["React 18 + Vite + TypeScript (SPA)"]
    Gateway["FastAPI Gateway (v1 REST API)"]
    Auth["Argon2id + JWT Engine"]
    DB[("MongoDB Community / Atlas")]
    Cache[("MongoDB TTL Cache")]
    
    Client --> Gateway
    Gateway --> Auth
    Gateway --> DB
    Gateway --> Cache
    
    subgraph MultiAgentCore["Multi-Agent Orchestration Subsystem"]
        Orchestrator["Trip Orchestrator"]
        DestResearch["Destination Research Agent"]
        Preference["Preference Agent"]
        RouteAgent["Route Agent"]
        WeatherAgent["Weather Agent"]
        AccommAgent["Accommodation Agent"]
        TransportAgent["Transport Agent"]
        BudgetAgent["Budget Agent"]
        PlannerAgent["Itinerary Planner Agent"]
        Engine["Deterministic Optimization Engine (OR-Tools)"]
        Critic["Critic & Verification Agent"]
        Replanner["Replanning Agent"]
        
        Orchestrator --> DestResearch
        Orchestrator --> Preference
        Orchestrator --> WeatherAgent
        Orchestrator --> AccommAgent
        Orchestrator --> TransportAgent
        Orchestrator --> PlannerAgent
        PlannerAgent --> Engine
        Orchestrator --> BudgetAgent
        Orchestrator --> Critic
        Critic -->|Violations Found| Replanner
        Replanner -->|Bounded Loop| Critic
    end
    
    subgraph ExternalAdapters["Real-World Data Adapters"]
        DestResearch --> Nominatim["OSM Nominatim API"]
        DestResearch --> Overpass["Overpass QL API"]
        RouteAgent --> OSRM["OSRM Route & Matrix API"]
        WeatherAgent --> OpenMeteo["Open-Meteo Weather & Climate"]
    end
    
    Gateway --> MultiAgentCore
```

---

## 3. Core Component Responsibilities

### Frontend Layer
- **Framework**: React 18 with TypeScript in strict type checking mode.
- **Routing & State**: React Router v6 with TanStack Query (React Query) for asynchronous caching and server-state synchronization.
- **Component System**: Accessible Tailwind CSS design system with custom light and dark color schemes, high contrast, subtle borders, and zero decorative bloat.
- **Geographic Visualization**: MapLibre GL JS rendering vector markers, numbered stop markers, and road polyline routes.
- **Analytics & DnD**: Recharts for category-level budget utilization and `@hello-pangea/dnd` for smooth drag-and-drop itinerary reordering.

### Backend Layer
- **Framework**: FastAPI (Python 3.13) leveraging asynchronous ASGI coroutines.
- **Validation**: Pydantic v2 schemas validating request inputs and serialization envelopes.
- **Database Access**: PyMongo and Motor `AsyncIOMotorClient` with automated index creation and resilient testing fallback via `mongomock-motor`.
- **Optimization**: Google OR-Tools constraint routing solver running traveling salesperson optimization to eliminate geographic backtracking.

---

## 4. Non-Functional Attributes
- **Predictable Latency**: Deterministic route calculations execute in under 50ms per leg; cached place searches return in under 5ms.
- **No Synthetic Hallucinations**: Sourced records strictly carry a `verification_status` flag (`verified`, `retrieved`, `estimated`, `user_provided`, `unavailable`).
- **Resilience**: Every external HTTP call (Nominatim, OSRM, Open-Meteo) has bounded timeouts (6-9s), automatic retries, and transparent fallbacks.

