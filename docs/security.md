# TripMind AI — Security Architecture

## 1. Authentication & Hashing
- **Algorithm**: Argon2id via `argon2-cffi`.
  - Memory cost: 65,536 KiB (64 MiB)
  - Time cost: 3 iterations
  - Parallelism: 4 threads
  - Salt length: 16 bytes
- **Session Tokens**: JSON Web Tokens (JWT) signed with HMAC-SHA256 (`HS256`).
- **Token Claims**: Subject (`sub`: user ObjectId), issuance timestamp (`iat`), expiration timestamp (`exp`), token type (`access_token`).

---

## 2. Authorization & RBAC Model
Access is validated on the backend at the database query level:
- **Owner**: Full permissions including trip deletion and collaborator role modifications.
- **Editor**: Can generate/replan itineraries, add stops, reorder days, add actual expenses, create invitation links, post comments, and vote.
- **Viewer**: Read-only access to itinerary timeline, maps, budget, and discussion comments; can vote on candidate activities.

---

## 3. Defense Against Injection & Web Attacks
- **No SQL/NoSQL Injection**: MongoDB queries use strongly typed parameters with Pydantic v2 schemas; input keys starting with `$` or containing `.` are rejected by BSON serialization.
- **SSRF Mitigation**: Outgoing requests to external providers (OSRM, Nominatim, Open-Meteo) are restricted to whitelist base URLs configured via environment variables.
- **Prompt Injection Defense**: When prompting AI models, external place descriptions and user notes are isolated within distinct XML delimiters (`<untrusted_content>`) with strict system prompt boundaries.
- **No Secret Leakage**: Passwords and secrets are excluded from serialization schemas and structured logs.

