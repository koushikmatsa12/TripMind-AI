# TripMind AI — Testing Strategy

## 1. Test Architecture

The testing suite covers unit, integration, and failure-injection tests across all layers:
- **Backend Tests**: Located in `backend/tests/` running via `pytest` and `pytest-asyncio`.
- **Database Isolation**: Uses `mongomock_motor.AsyncMongoMockClient` to execute isolated in-memory tests without requiring a running local MongoDB instance.
- **Frontend Verification**: Production build verification via `npm run build` with strict TypeScript compilation.

---

## 2. Test Execution Commands

### Running Backend Tests
```bash
cd backend
.\venv\Scripts\pytest -v tests
```

### Running Backend Tests with Coverage
```bash
cd backend
.\venv\Scripts\pytest -v --cov=app tests
```

### Running Frontend Type Check and Build
```bash
cd frontend
npx tsc --noEmit
npm run build
```

---

## 3. Verified Test Coverage

| Test Module | Coverage Scope | Verified Result |
| :--- | :--- | :--- |
| `test_auth.py` | Argon2id password hashing, register, login, JWT decode, duplicate email rejection | **PASSED** (100%) |
| `test_trips.py` | Trip creation, retrieval, listing, editing, deletion, date validator | **PASSED** (100%) |
| `test_external_services.py` | Haversine distance, OSRM routing, Open-Meteo forecasts/climate, Nominatim fallback | **PASSED** (100%) |
| `test_optimization.py` | OR-Tools Traveling Salesperson Problem stop sequencing | **PASSED** (100%) |
| `test_critic.py` | Time interval overlap audit, tight buffer warning, mandatory stop audit | **PASSED** (100%) |
| `test_agents.py` | End-to-end multi-agent orchestrator, event emission, MongoDB persistence | **PASSED** (100%) |
| `test_budget.py` | Arithmetic calculations, per-day breakdowns, actual expense tracking | **PASSED** (100%) |
| `test_groups.py` | Invitation tokens, member joining, activity voting, comments feed | **PASSED** (100%) |

