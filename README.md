# SIGNAL — AI Executive Email Assistant

> **"Your inbox, reduced to decisions."**  
> Built for the Microsoft Fabric Hackathon. Powered by Microsoft Fabric OneLake & SQL Analytics Endpoint.

---

## 1. Architecture

```
React (Vite + TypeScript + Tailwind CSS)
  ↓ HTTP/JSON (REST API)
FastAPI Backend
  ↓ pyodbc (ODBC Driver 18 for SQL Server)
Fabric SQL Analytics Endpoint
  ↓
SignalLakehouse
  ↓
OneLake Delta Tables
```

```
                 Microsoft Fabric
                       |
                    OneLake
                       |
                SignalLakehouse
                       |
                signals_for_bi (40 records)
                       |
              SQL Analytics Endpoint
                       |
                    FastAPI (Port 8000)
                       |
                    REST API
                       |
              React Frontend (Port 5173)
                       |
              Signal Executive UI
```

---

## 2. Efficiency & Product Story

- **40 emails** entered Signal.
- **27 were auto-handled** without an LLM (Tier 0 Deterministic Filter + Tier 1 Rules).
- Only **13 required semantic AI** (Tier 2 Groq LLM).
- **67.5% AI Avoidance**, significantly reducing latency, LLM compute costs, and inbox cognitive overload.

---

## 3. Prerequisites

- **Python 3.11+**
- **Node.js 18+** & **npm**
- **ODBC Driver 18 for SQL Server** installed on your system
- **Microsoft Fabric** workspace with `SignalLakehouse` containing the following Delta tables:
  - `dbo.raw_emails`
  - `dbo.tier2_ai_results`
  - `dbo.processed_signals`
  - `dbo.signals_for_bi`
  - `dbo.job_applications`
  - `dbo.bills`

---

## 4. Environment Variables

### Backend (`backend/.env`)

```env
# Microsoft Fabric SQL Analytics Endpoint Configuration
FABRIC_SERVER=your-fabric-sql-endpoint.datawarehouse.fabric.microsoft.com
FABRIC_DATABASE=SignalLakehouse
FABRIC_AUTH_MODE=ActiveDirectoryInteractive
# Options: ActiveDirectoryInteractive, ActiveDirectoryDefault, ActiveDirectoryServicePrincipal, ActiveDirectoryPassword

# CORS Configuration
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
PORT=8000
HOST=0.0.0.0
```

### Frontend (`frontend/.env`)

```env
VITE_API_BASE_URL=http://localhost:8000
```

---

## 5. Quickstart & Running Locally

### Step 1 — Setup & Authenticate Backend

```powershell
# 1. Navigate to backend directory
cd backend

# 2. Create and activate virtual environment
python -m venv .venv
.venv\Scripts\activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Authenticate with Microsoft Fabric (Entra ID Device Code Flow)
python authenticate_fabric.py

# 5. Start FastAPI server
.venv\Scripts\uvicorn main:app --reload --port 8000
```

FastAPI server runs on **http://localhost:8000** (Interactive Swagger docs available at `http://localhost:8000/docs`).

### Step 2 — Setup & Run React Frontend

In a separate terminal:

```powershell
# 1. Navigate to frontend directory
cd frontend

# 2. Install dependencies
npm install

# 3. Start Vite dev server
npm run dev
```

React application runs on **http://localhost:5173**.

---

## 6. API Endpoints

| Method | Endpoint | Query Parameters | Source Table | Description |
|---|---|---|---|---|
| `GET` | `/` | — | — | Service health and version |
| `GET` | `/api/health` | — | Fabric SQL Endpoint | Connectivity status & lakehouse validation |
| `GET` | `/api/overview` | — | `dbo.signals_for_bi` | Real-time aggregated executive metrics |
| `GET` | `/api/signals` | `bucket`, `entity_type`, `processing_tier`, `status`, `limit`, `offset` | `dbo.signals_for_bi` | Processed signals list with parameterized filters |
| `GET` | `/api/signals/{id}` | — | `dbo.signals_for_bi` | Detailed signal record lookup |
| `GET` | `/api/jobs` | `status`, `stage`, `company`, `limit`, `offset` | `dbo.job_applications` | Job applications with stage & status filters |
| `GET` | `/api/bills` | `status`, `company_or_provider`, `limit`, `offset` | `dbo.bills` | Invoices & financial notices |
| `GET` | `/api/timeline` | — | `dbo.job_applications` & `dbo.bills` | Chronological entity progression tracks |

---

## 7. Pages & Features

1. **Command Center**
   - 4 Live Metric Cards (`Total Emails: 40`, `Auto Handled: 27`, `AI Avoided: 67.5%`, `AI Signals: 13`)
   - 6 Executive Focus Buckets (`Do Now: 9`, `Today: 0`, `This Week: 11`, `Waiting: 3`, `Completed: 1`, `Ignored: 16`)
   - Interactive Card View & Compact Table View
   - Signal Details Modal with processing tier, metadata, and synthesis
2. **Jobs Pipeline**
   - 12 Real Job Application tracks
   - Status filters (`Action Required`, `Waiting`, `Completed`)
   - Stage filters (`Shortlisted`, `Interview Scheduling`, `Assessment`, `Final Interview`)
   - Company search
3. **Bills & Financials**
   - Provider invoices, currency, amounts, deadlines, and actions
4. **Timeline Intelligence**
   - Chronological vertical timeline synthesized per company entity
5. **Ask Signal**
   - Natural language search interface over OneLake delta stream intelligence

---

## 8. Hackathon Demo Flow

1. **Open Command Center** (`http://localhost:5173`): Show the 67.5% AI avoidance metric and Explain how 27 out of 40 emails were resolved deterministically without calling expensive LLMs.
2. **Click "Do Now" focus bucket**: Show the 9 prioritized signals requiring immediate decisions.
3. **Click "View Details" on Acme / Startup**: Highlight the Tier 2 AI synthesis, action items, and deadline metadata.
4. **Navigate to "Jobs"**: Filter by `Waiting` (3 applications) and `Action Required` (9 applications).
5. **Navigate to "Timeline"**: Walk through the multi-stage progression tracks for Acme, Google, Startup, and Globex.
6. **Navigate to "Ask Signal"**: Query *"What needs my attention?"* or *"Google"* to demonstrate natural language signal extraction.
7. **Show Live Fabric Connection**: Point out the live OneLake / Direct Lake connection indicator in the sidebar.

---

## 9. Security & Compliance

- **Zero Direct Database Connections from Frontend**: React communicates exclusively with FastAPI via typed REST requests.
- **No Hardcoded Credentials**: Entra ID authentication tokens are cached securely and `.env` / `.fabric_token` are git-ignored.
- **Read-Only Access**: FastAPI reads from the SQL Analytics Endpoint; OneLake Delta tables remain untouched.
