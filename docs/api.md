# TripMind AI — REST API Documentation (v1)

Base URL: `/api/v1`

---

## 1. Authentication (`/auth`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Register new user account with Argon2id hashing | No |
| `POST` | `/auth/login` | Authenticate credentials and receive Bearer JWT | No |
| `GET` | `/auth/me` | Retrieve profile and travel preferences | Yes |
| `PATCH` | `/auth/me` | Update profile information or default preferences | Yes |

---

## 2. Trips (`/trips`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/trips/` | Create a new trip specification | Yes |
| `GET` | `/trips/` | List all accessible trips (owned + shared) | Yes |
| `GET` | `/trips/{trip_id}` | Retrieve trip details | Yes |
| `PATCH` | `/trips/{trip_id}` | Update trip fields (Title, dates, budget) | Yes (Editor) |
| `DELETE` | `/trips/{trip_id}` | Delete trip and associated data | Yes (Owner) |

---

## 3. Itineraries (`/itineraries`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/itineraries/{trip_id}/generate` | Run multi-agent orchestrator to generate plan | Yes (Editor) |
| `GET` | `/itineraries/{trip_id}` | Get current (or versioned) itinerary | Yes |
| `PATCH` | `/itineraries/{trip_id}/reorder` | Reorder activities for a day & recalculate OSRM legs | Yes (Editor) |
| `PATCH` | `/itineraries/{trip_id}/activities/{activity_id}` | Edit activity duration, times, cost, or notes | Yes (Editor) |
| `GET` | `/itineraries/{trip_id}/export` | Structured printable data for PDF export | Yes |

---

## 4. Places (`/places`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/places/search?q={query}` | Geocoding search via Nominatim | No |
| `GET` | `/places/nearby?lat={lat}&lng={lng}` | Query attractions and amenities via Overpass | No |

---

## 5. Budget & Expenses (`/budget`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/budget/{trip_id}` | Category breakdown & actual vs planned spending | Yes |
| `POST` | `/budget/{trip_id}/expenses` | Log an actual receipt/expense during travel | Yes (Editor) |
| `GET` | `/budget/{trip_id}/expenses` | List all recorded actual expenses | Yes |
| `DELETE` | `/budget/{trip_id}/expenses/{expense_id}` | Delete an expense entry | Yes (Editor) |

---

## 6. Group Collaboration (`/groups`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/groups/{trip_id}/invite` | Generate secure invitation link and token | Yes (Editor) |
| `POST` | `/groups/join/{token}` | Join trip as collaborator via token | Yes |
| `GET` | `/groups/{trip_id}/members` | List trip collaborators and roles | Yes |
| `POST` | `/groups/{trip_id}/vote` | Upvote/downvote an activity | Yes |
| `GET` | `/groups/{trip_id}/votes` | Summary vote tallies | Yes |
| `POST` | `/groups/{trip_id}/comments` | Post a discussion comment | Yes |
| `GET` | `/groups/{trip_id}/comments` | List discussion comments feed | Yes |

---

## 7. Agent Monitoring (`/agents`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/agents/{trip_id}/latest-run` | Latest workflow stage, status, findings | Yes |
| `GET` | `/agents/{trip_id}/events` | Persisted granular agent execution trace | Yes |
| `GET` | `/agents/providers/health` | Status check for external providers & AI engines | No |
| `GET` | `/health` | Core database connectivity check | No |

