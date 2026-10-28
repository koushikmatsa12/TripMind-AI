# TripMind AI — Deployment Guide

## 1. Local Development Quickstart

### Prerequisites
- Python 3.10+ (tested on Python 3.13)
- Node.js 20+ (tested on Node.js 26)
- MongoDB 6.0+ (Optional: in-memory mock automatically handles local runs when standalone daemon is offline)

### Step 1: Backend Setup
```bash
cd backend
python -m venv venv

# Windows
.\venv\Scripts\activate
# Linux/macOS
source venv/bin/activate

pip install -r requirements.txt
pip install email-validator

# Run tests
pytest -v tests

# Start FastAPI server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Step 2: Frontend Setup
```bash
cd frontend
npm install
npm run build
npm run dev
```
Navigate to `http://localhost:5173`.

---

## 2. Docker & Docker Compose Production Setup

Build and run the full stack container cluster:
```bash
docker compose up --build -d
```
This initializes:
- `tripmind-mongodb` on port `27017` with persistent named volume `mongo_data`
- `tripmind-backend` on port `8000` with automated health checks
- `tripmind-frontend` on port `3000` (Nginx reverse proxying to backend `/api/`)

---

## 3. Zero-Subscription Cost Cloud Hosting Options

| Component | Recommended Free / Low-Cost Tier | Key Configuration Notes |
| :--- | :--- | :--- |
| **Frontend** | Vercel, Cloudflare Pages, Netlify | Deploy `frontend/dist` as static SPA with rewrite rule for `/index.html`. |
| **Backend** | Render Free Web Service, Railway, Fly.io | 512MB RAM minimum. Set `ENVIRONMENT=production`, `MONGODB_URI`, `SECRET_KEY`. Note: Free web services may sleep after 15 min of inactivity. |
| **Database** | MongoDB Atlas M0 Free Cluster | 512MB storage, replica set, persistent connection string. Whitelist backend IP or `0.0.0.0/0`. |
| **AI Inference** | Local Ollama, Groq Free API, HuggingFace Inference Endpoints | Set `AI_INFERENCE_PROVIDER=openai` with Groq API key (very fast inference on open weights like Llama 3.3). |
| **Geographic APIs** | OpenStreetMap, Nominatim, OSRM, Open-Meteo | Zero subscription cost. Respect rate limits and provide attribution in footer. |

---

## 4. Production Security Checklist
- [x] Passwords hashed using Argon2id with 64MB memory cost.
- [x] JWT tokens signed using HMAC-SHA256 with environment secret key.
- [x] Role-Based Access Control enforced on all endpoints (Owner, Editor, Viewer).
- [x] Request payload size limits and Pydantic validation on every route.
- [x] MongoDB queries sanitized against injection.
- [x] CORS origins restricted to authorized frontends.
- [x] External URLs validated against SSRF.

