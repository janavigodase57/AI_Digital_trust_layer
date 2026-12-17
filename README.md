# AI DIGITAL TRUST LAYER
### Intelligent Digital Content Verification & Trust Analysis Platform

[![Platform](https://img.shields.io/badge/Platform-Cybersecurity%20Command%20Center-00f0ff.svg)](#)
[![Backend](https://img.shields.io/badge/Backend-FastAPI%20%7C%20Python%203.12%2B-a855f7.svg)](#)
[![Frontend](https://img.shields.io/badge/Frontend-React%2018%20%7C%20Vite%205-38bdf8.svg)](#)
[![Database](https://img.shields.io/badge/Database-SQLite%20%7C%20SQLAlchemy-10b981.svg)](#)
[![Zero-Dependency](https://img.shields.io/badge/Localhost-100%25%20Offline%20Ready-green.svg)](#)

---

## 1. Project Overview

The **AI Digital Trust Layer** is an advanced, production-style cybersecurity platform engineered to protect users before they take critical digital actions. Modern social engineering and phishing attacks exploit human cognitive reflexes rather than technical software vulnerabilities.

This platform introduces an **AI-Assisted Trust Layer** that inspects digital artifacts across three key attack surfaces:
1. **URLs**: Deconstructs Uniform Resource Identifiers to detect typosquatting, open redirects, URL shorteners, direct IP hosting, suspicious TLDs, and missing TLS encryption.
2. **Emails**: Scrutinizes sender identity headers, free/disposable mail domains, artificial psychological urgency, and credential/OTP harvesting lures.
3. **Screenshots**: OCR-ready visual decomposition extracting embedded links, fraudulent security popups, account freeze banners, and 2FA interception dialogues.

All risk scores are calculated using a **deterministic, explainable risk scoring engine** with itemized mathematical evidence cards (`+20`, `+15`, etc.), ensuring full academic transparency.

---

## 2. Key Features

- **Cybersecurity Command Center UI**: Futuristic glassmorphic dark theme (`#06080e`), electric cyan (`#00f0ff`), neon purple (`#a855f7`), and glowing accents.
- **Dynamic Background**: Interactive HTML5 canvas with floating connected nodes, ambient radial light orbs, and scanning laser lines.
- **Central Animated Shield**: Core visualization featuring orbiting `URL`, `EMAIL`, and `SCREENSHOT` signals.
- **Large Animated Trust Score (0–100)**: SVG circular progress meter with smooth numerical counter and dynamic risk colors:
  - `0–29 Risk (71–100 Trust)`: **Low Risk / Safe** (Cyan / Green glow)
  - `30–59 Risk (41–70 Trust)`: **Medium Risk / Caution** (Amber / Yellow glow)
  - `60–100 Risk (0–40 Trust)`: **High Risk / Potentially Suspicious** (Crimson / Red glow)
- **15-Point URL Analyzer**: Protocol, domain structure, URL length, shorteners, IP address hostnames, nested subdomains, abusive TLDs, percent-encodings, open redirects, and brand impersonation.
- **Email Phishing Scanner**: Sender domain legitimacy, disposable email providers, psychological urgency, password solicitation, OTP requests, and prize bait.
- **Visual Threat Analyzer**: Drag-and-drop screenshot uploads with dual-mode OCR (Pillow + Tesseract / intelligent optical fallback) and sample generator.
- **Explainable Evidence Breakdown**: Itemized "WHY?" cards with impact level and points contribution.
- **6-Stage Verification Pipeline Audit**: Visual timeline of execution from input parsing to recommendation synthesis.
- **Verification History**: Searchable, filterable audit log by type and risk level with detail inspection modals and purge controls.
- **Threat Intelligence Center**: 7 educational profiles covering Phishing, Masked URLs, Disposable Emails, Credential Theft, OTP Scams, Payment Fraud, and Social Engineering.
- **Admin Operations Dashboard**: Live infrastructure heartbeat, service status (FastAPI, SQLite, Rule Engine), and incident logs.
- **System Settings & Diagnostics**: Theme switcher, animation toggles, notification options, and a live REST API ping latency tester.

---

## 3. Technology Stack

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite 5
- **Icons**: Lucide React
- **Typography**: `Chakra Petch`, `JetBrains Mono`, `Plus Jakarta Sans`
- **Styling**: Vanilla CSS, Glassmorphic backdrop filters, custom responsive layout

### Backend
- **Framework**: FastAPI (Python 3.12+)
- **Server**: Uvicorn ASGI
- **ORM & DB**: SQLAlchemy 2.0 with SQLite 3 (`trust_layer.db`)
- **Data Validation**: Pydantic v2
- **Image Processing**: Pillow (PIL) + optional Pytesseract OCR

---

## 4. System Architecture

```
                       USER BROWSER / CLIENT
       ┌────────────────────────────────────────────────────────┐
       │             React 18 + Vite 5 Frontend                 │
       │   - Futuristic Cyber Command Center Theme              │
       │   - Canvas Grid & Animated Orbiting Shield             │
       │   - 10 Complete Pages (Home, Dashboard, URL, Email,    │
       │     Screenshot, Threat Center, History, Admin, etc.)   │
       └──────────────────────────┬─────────────────────────────┘
                                  │ HTTP REST (CORS)
                                  ▼
       ┌────────────────────────────────────────────────────────┐
       │                 FastAPI REST Backend                   │
       │   - /api/analyze/url        - /api/history             │
       │   - /api/analyze/email      - /api/dashboard/stats     │
       │   - /api/analyze/screenshot - /api/health              │
       └──────────────┬──────────────────────────┬──────────────┘
                      │                          │
                      ▼                          ▼
       ┌───────────────────────────┐   ┌────────────────────────┐
       │     SQLAlchemy ORM        │   │ Explainable Analysis   │
       │   - verification_history  │   │ - 15-Point URL Rules   │
       │   - security_events       │   │ - Email Phishing NLP   │
       │   - users                 │   │ - Visual OCR Heuristic │
       │   - SQLite Database File  │   │ - Risk & Trust Scoring │
       └───────────────────────────┘   └────────────────────────┘
```

---

## 5. Directory Structure

```
AI-Digital-Trust-Layer/
├── backend/
│   ├── main.py                     # FastAPI application entrypoint & seed data
│   ├── config.py                   # App configuration & CORS settings
│   ├── database.py                 # SQLite engine & SQLAlchemy SessionLocal
│   ├── models.py                   # VerificationHistory, User, SecurityEvent models
│   ├── schemas.py                  # Pydantic request & response validation
│   ├── requirements.txt            # Python dependencies
│   ├── routes/
│   │   ├── url.py                  # POST /api/analyze/url
│   │   ├── email.py                # POST /api/analyze/email
│   │   ├── screenshot.py           # POST /api/analyze/screenshot
│   │   ├── history.py              # GET/DELETE /api/history
│   │   └── dashboard.py            # GET /api/dashboard/stats, /api/health
│   └── services/
│       ├── url_analyzer.py         # 15-point URL security inspection engine
│       ├── email_analyzer.py       # Email phishing, urgency, and domain analyzer
│       ├── screenshot_analyzer.py  # Image validation, OCR extraction & pattern rules
│       ├── risk_engine.py          # Deterministic risk and trust score calculator
│       └── recommendation_engine.py# Contextual defensive advice generator
│
├── frontend/
│   ├── package.json                # React, Vite, Lucide dependencies
│   ├── vite.config.js              # Vite server & port configuration
│   ├── index.html                  # HTML template with cyberpunk web fonts
│   └── src/
│       ├── main.jsx                # React root mount
│       ├── App.jsx                 # Routing, layout, and toast notification state
│       ├── styles/
│       │   ├── global.css          # CSS variables, glassmorphism, buttons, badges
│       │   ├── animations.css      # Keyframe pulses, lasers, and orbital rotations
│       │   └── responsive.css      # Grid breakpoints & mobile drawer navigation
│       ├── services/
│       │   └── api.js              # Fetch client communicating with backend
│       ├── components/
│       │   ├── CyberBackground.jsx # HTML5 canvas with floating nodes and light orbs
│       │   ├── Navbar.jsx          # Glass navbar with live API ping badge
│       │   ├── TrustScore.jsx      # Animated SVG circular gauge
│       │   ├── RiskCard.jsx        # Explainable AI factor breakdown card
│       │   ├── SecurityIndicator.jsx # Pass / Caution / Threat indicator badges
│       │   ├── AnalysisTimeline.jsx# 6-stage pipeline audit component
│       │   ├── LoadingScanner.jsx  # Radar & laser beam scanning interface
│       │   ├── Toast.jsx           # Floating cybersecurity alert notifications
│       │   └── Modal.jsx           # Full audit inspection modal
│       └── pages/
│           ├── Home.jsx            # Hero page with orbiting shield & rapid check
│           ├── Dashboard.jsx       # Command center telemetry & SVG charts
│           ├── URLVerification.jsx # Complete 15-point URL inspection page
│           ├── EmailVerification.jsx # Phishing and protocol readiness analysis
│           ├── ScreenshotAnalysis.jsx# OCR image upload and visual threat scanning
│           ├── ThreatCenter.jsx    # Educational threat intelligence database
│           ├── History.jsx         # Searchable, filterable audit logs
│           ├── AdminDashboard.jsx  # Health metrics, engine state & event logs
│           ├── About.jsx           # Academic rigor, problem/solution & roadmap
│           └── Settings.jsx        # Appearance, privacy, and API ping latency tester
│
├── start.bat                       # One-click Windows startup script
├── README.md                       # Comprehensive system documentation
└── .gitignore                      # Git ignore rules
```

---

## 6. Installation & Setup

### Prerequisites
- **Python**: 3.10, 3.11, 3.12, 3.13, or 3.14
- **Node.js**: v18 or newer
- **npm**: v9 or newer

### Step 1: Backend Setup
```bash
cd backend

# Create and activate a Python virtual environment (optional but recommended)
python -m venv venv

# Windows:
venv\Scripts\activate

# macOS / Linux:
# source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start FastAPI backend server
uvicorn main:app --reload --port 8000
```
Backend API will be active at: `http://localhost:8000`  
Interactive Swagger API documentation: `http://localhost:8000/docs`

### Step 2: Frontend Setup
Open a new terminal window:
```bash
cd frontend

# Install npm dependencies
npm install

# Start Vite development server
npm run dev
```
Frontend web application will be live at: `http://localhost:5173`

---

## 7. One-Click Startup (Windows)

Double-click `start.bat` located in the root project folder, or run in PowerShell:
```cmd
.\start.bat
```
This script will concurrently launch both the FastAPI backend on port 8000 and the Vite frontend on port 5173.

---

## 8. REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Platform status and metadata |
| `GET` | `/api/health` | Live backend and database health check |
| `POST` | `/api/auth/signup` | Register new user account with bcrypt salted hash |
| `POST` | `/api/auth/login` | Authenticate credentials and receive signed JWT token |
| `GET` | `/api/auth/me` | Retrieve authenticated user profile and stats (Protected) |
| `PUT` | `/api/auth/profile` | Update profile details and change password (Protected) |
| `POST` | `/api/auth/logout` | Safely invalidate user session |
| `GET` | `/api/alerts` | Retrieve real-time threat alerts with severity filtering |
| `PATCH` | `/api/alerts/{id}/read` | Mark a specific threat alert as acknowledged |
| `POST` | `/api/alerts/mark-all-read` | Mark all pending threat alerts as read |
| `DELETE` | `/api/alerts/{id}` | Dismiss and purge a threat alert |
| `POST` | `/api/preview/link` | Controlled pre-flight link preview with blocking triggers |
| `GET` | `/api/email-integration/status` | Official OAuth integration status and permissions |
| `POST` | `/api/email-integration/connect` | Connect Microsoft 365 or Google Workspace (Live/Demo) |
| `GET` | `/api/email-integration/messages` | Retrieve eligible incoming mailbox messages |
| `POST` | `/api/email-integration/scan` | Automated mailbox heuristic scanning with alert creation |
| `POST` | `/api/email-integration/quarantine` | Safely isolate message into Quarantine/Junk (User Confirmed) |
| `GET` | `/api/email-integration/quarantined` | List quarantined emails with restore capability |
| `POST` | `/api/email-integration/restore` | Restore quarantined message back to inbox |
| `POST` | `/api/analyze/url` | Execute 15-point URL trust analysis |
| `POST` | `/api/analyze/email` | Execute email phishing & urgency analysis |
| `POST` | `/api/analyze/screenshot` | Execute visual OCR threat analysis |
| `GET` | `/api/history` | Query verification records (Isolated per user with foreign key) |
| `GET` | `/api/history/{id}` | Retrieve individual audit record details (Authorization checked) |
| `DELETE` | `/api/history/{id}` | Delete a specific verification entry (Owner/Admin only) |
| `DELETE` | `/api/history` | Clear verification records (User's private records only) |
| `GET` | `/api/dashboard/stats` | Telemetry stats, distributions, 7-day activity |

---

## 9. Explainable Risk Scoring Methodology

The platform operates on a **strictly deterministic, explainable point accumulation model**:

$$\text{Risk Score} = \min\left(100, \sum_{i=1}^{n} w_i\right)$$

$$\text{Trust Score} = 100 - \text{Risk Score}$$

### Risk Tiers
- **0 – 29: Low Risk** $\rightarrow$ `"No obvious risk indicators"`
- **30 – 59: Medium Risk** $\rightarrow$ `"Needs caution"`
- **60 – 100: High Risk** $\rightarrow$ `"Potentially suspicious"`

> **Safety Notice:** All scores are deterministic heuristic risk assessments based on observable indicators, not absolute guarantees. No cybersecurity filter can guarantee 100% safety.

---

## 10. Security Architecture & Privacy Safeguards

- **Password Storage**: Passwords are never stored in plaintext. They are salted and hashed using **Bcrypt (12 rounds)**.
- **JWT Authorization**: Authenticated routes verify standard Bearer tokens signed with HMAC-SHA256 (HS256) and validated expiration timestamps.
- **Multi-Tenant History Isolation**: Verification records in SQLite are partitioned by `user_id`. One user cannot view, inspect, or delete another user's private scans.
- **Controlled Link Warnings**: The Safe Link Preview page blocks high-risk links and halts automatic script execution, offering an unambiguous "Go Back to Safety" action.
- **Email Protection Ethics**:
  - Requires explicit user authorization.
  - Zero silent deletion: Emails are never permanently deleted behind the scenes.
  - Isolates threats to a dedicated **Quarantine** or **Junk** folder only upon explicit user confirmation.
  - Interactive demonstration mode allows complete offline and viva evaluation without requiring production cloud API keys.

---

## 11. Testing & Automated Verification

### Running Automated Backend Integration Tests
Execute the comprehensive test suites in the `backend/` directory:
```bash
cd backend

# Run the core analysis and history integration test
python test_api.py

# Run the full enhancement test suite (Auth, Privacy, Alerts, Preview, Email Integration)
python test_enhancements.py
```

### Running Frontend Production Build Check
```bash
cd frontend
npm run build
```

### Default Demonstration Credentials
For instant viva evaluation or testing without registering a new account:
- **Username**: `cyber_analyst_01`
- **Password**: `Analyst@2026!`
- **Role**: Lead Security Auditor
