# TripMind AI — Production Deployment & Operations Guide

TripMind AI is an enterprise-grade multi-agent travel planning platform built with FastAPI, React (TypeScript + Vite + Tailwind CSS), and MongoDB Atlas cloud database.

---

## 1. Architecture Overview

```
                                      +-------------------------------------+
                                      |         Vercel / Cloudflare         |
                                      |     (Frontend React + Vite SPA)     |
                                      +------------------+------------------+
                                                         | HTTPS / REST
                                                         v
                                      +-------------------------------------+
                                      |       Render / Railway / Fly.io     |
                                      |        (FastAPI Backend Cluster)    |
                                      +------------------+------------------+
                                                         |
                   +-------------------------------------+-------------------------------------+
                   |                                     |                                     |
                   v                                     v                                     v
+-------------------------------------+  +-------------------------------+  +-------------------------------+
|      MongoDB Atlas M0/M10           |  |    Public Geospatial APIs     |  |     AI Inference Engine       |
| (tripmind_ai Cloud Cluster Replica) |  |   • Nominatim OpenStreetMap   |  |   • Ollama (Local/Self-host)  |
| • users, trips, itineraries         |  |   • OSRM Routing Engine       |  |   • OpenAI / Groq (Cloud API) |
| • packing_lists, expenses, cache    |  |   • Open-Meteo Weather/UV     |  |   • Deterministic Fallback    |
+-------------------------------------+  +-------------------------------+  +-------------------------------+
```

---

## 2. Environment Variables Specification

Store these variables securely in your deployment platforms (`backend/.env` for local/container development; platform environment secret managers for production):

### Backend Environment Variables (`backend/.env`)

| Variable | Required | Example / Default | Description |
| :--- | :---: | :--- | :--- |
| `MONGODB_URI` | **Yes** | `mongodb+srv://user:pass@cluster0.ghnm6k2.mongodb.net/?retryWrites=true&w=majority` | MongoDB Atlas SRV connection string with TLS |
| `MONGODB_DB_NAME` | **Yes** | `tripmind_ai` | Target cloud database name |
| `MONGODB_FORCE_MOCK` | No | `false` | When `true`, forces in-memory `mongomock_motor` |
| `ENVIRONMENT` | **Yes** | `production` (or `development`) | Runtime environment flag |
| `DEBUG` | No | `false` | Enables verbose stack traces in non-production |
| `SECRET_KEY` | **Yes** | *(64-char random hex string)* | Signs Argon2id-hashed JWT tokens |
| `ALGORITHM` | No | `HS256` | JWT signing algorithm |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | No | `10080` (7 days) | Session token validity duration |
| `BACKEND_CORS_ORIGINS` | **Yes** | `["https://tripmind.vercel.app","http://localhost:5173"]` | Authorized frontend origins (JSON array) |
| `AI_INFERENCE_PROVIDER` | No | `deterministic` (or `ollama`, `openai`) | Multi-agent reasoning mode |
| `OPENAI_API_KEY` | Optional | `sk-...` (or Groq/OpenAI key) | Optional external LLM inference |
| `USER_AGENT` | No | `TripMindAI-TravelPlanner/1.0` | OpenStreetMap compliant user-agent string |

### Frontend Environment Variables (`frontend/.env.production`)

| Variable | Required | Example | Description |
| :--- | :---: | :--- | :--- |
| `VITE_API_URL` | **Yes** | `https://api.tripmind.yourdomain.com` | Base URL of deployed FastAPI backend |

---

## 3. Database Setup: MongoDB Atlas

1. **Create Free M0 Cluster**:
   - Log into [cloud.mongodb.com](https://cloud.mongodb.com).
   - Create a shared M0 cluster in `ap-south-1` (Mumbai) or your closest region.
2. **Network Access**:
   - Under **Security > Network Access**, click **Add IP Address**.
   - For serverless cloud backends (Render/Vercel/Railway) without fixed static IPs, add `0.0.0.0/0` (Allow Access from Anywhere) with password authentication.
3. **Database User**:
   - Under **Security > Database Access**, create an application user (e.g. `TripMind`) with `readWriteAnyDatabase` privileges.
4. **Get Connection String**:
   - Click **Connect > Drivers > Python (Motor/PyMongo)**.
   - Format: `mongodb+srv://<username>:<password>@cluster0.ghnm6k2.mongodb.net/?retryWrites=true&w=majority`
   - Paste into `backend/.env` under `MONGODB_URI`.

*TripMind AI automatically creates all collection compound indexes, unique constraints, and geospatial 2dsphere indexes on the first application boot.*

---

## 4. Backend Cloud Deployment (Render / Railway / Fly.io)

### Option A: Render (Free Web Service)

1. Connect your GitHub repository to [Render.com](https://render.com).
2. Create a new **Web Service**:
   - **Root Directory**: `backend`
   - **Environment**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt && pip install email-validator`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
3. Add Environment Secrets under **Environment**:
   - `MONGODB_URI`: *(Your Atlas connection string)*
   - `MONGODB_DB_NAME`: `tripmind_ai`
   - `MONGODB_FORCE_MOCK`: `false`
   - `ENVIRONMENT`: `production`
   - `DEBUG`: `false`
   - `SECRET_KEY`: *(Generate via `python -c "import secrets; print(secrets.token_hex(32))"`)*
   - `BACKEND_CORS_ORIGINS`: `["https://your-frontend.vercel.app"]`
4. Deploy and verify health endpoint: `https://<render-service-name>.onrender.com/api/v1/health`

### Option B: Docker Container Deployment

A production-ready `Dockerfile` and `docker-compose.yml` are provided in the repository root:

```bash
# Build and run with Docker Compose
docker compose up --build -d
```

---

## 5. Frontend Cloud Deployment (Vercel / Cloudflare Pages)

### Deploying to Vercel

1. Import your GitHub repository to [Vercel](https://vercel.com).
2. Set **Root Directory** to `frontend`.
3. Configure Build Settings:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`
4. Set Environment Variable:
   - `VITE_API_URL`: `https://<your-backend-api-url>`
5. Create `frontend/vercel.json` for client-side SPA routing:

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

---

## 6. Multi-Agent Verification Checklist

After deploying, verify the complete Indian travel intelligence pipeline by running:

```bash
cd backend
python probe_live_indian_system.py
```

Expected output:
- [x] Server health: `status: healthy, connected: true, is_mock: false, ping: 1`
- [x] JWT Authentication & User Registration verified
- [x] Trip Creation in INR (`₹`)
- [x] Multi-Agent Itinerary Orchestrator (9 stops, Amber Fort, Albert Hall, etc.)
- [x] Stay & Transit Engine (Vande Bharat Express, IRCTC, RedBus, Local Mobility)
- [x] Smart Packing List Generator (22 items for desert/monsoon climate)
- [x] Cultural Heritage & Etiquette Guide
- [x] Group Expense Splitter & UPI Settlement Engine
- [x] Climate, Monsoon & UV Safety Advisory
- [x] RFC 5545 iCalendar (`.ics`) Live Feed
- [x] Official Travel Pass & Statutory Helplines (`112`, `139`, `1363`, `1091`, `108`)

---

## 7. Security & Compliance Best Practices

1. **Credential Hygiene**: Never commit `.env` files to git. Confirm `.gitignore` has `.env` and `*.key`.
2. **Deterministic Calculations**: Financial amounts and room calculations are deterministic (`(travelers + 1) // 2`).
3. **No Hallucinated Bookings**: Transport and lodging options clearly present deep links to official providers (IRCTC, RedBus, Booking.com, MakeMyTrip) without fabricating booking confirmations.
4. **Data Privacy**: Passwords are encrypted with Argon2id; no plain-text credentials are ever stored or returned in API responses.
