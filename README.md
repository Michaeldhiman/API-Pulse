# ⚡ API Pulse — Production-Grade API Monitoring & Observability Platform

<div align="center">

[![Live Demo](https://img.shields.io/badge/🚀_Live_Demo-Vercel-black?style=for-the-badge&logo=vercel)](https://vercel.com)
[![Backend API](https://img.shields.io/badge/⚙️_Backend_API-Render-46E3B7?style=for-the-badge&logo=render&logoColor=white)](https://render.com)
[![Database](https://img.shields.io/badge/🗄️_Database-Neon_PostgreSQL-00E599?style=for-the-badge&logo=postgresql&logoColor=white)](https://neon.tech)
[![License](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)

<br />

[![Node.js](https://img.shields.io/badge/Node.js-v18%2B-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-4.x-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![React](https://img.shields.io/badge/React-18.x-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6.x-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Prisma](https://img.shields.io/badge/Prisma-6.x-2D3748?style=flat-square&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Zod](https://img.shields.io/badge/Zod-Validated-3068B7?style=flat-square&logo=zod&logoColor=white)](https://zod.dev/)

**A resilient, real-time API health monitoring, latency telemetry, and incident response engine designed for distributed systems and modern microservices.**

</div>

---

## 📌 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [System Architecture](#-system-architecture)
- [Engineering Highlights & Design Decisions](#-engineering-highlights--design-decisions)
  - [1. Time-To-Detect (TTD) vs. False-Alarm Mitigation](#1-time-to-detect-ttd-vs-false-alarm-mitigation)
  - [2. Mathematical Latency Percentiles ($P_{50}, P_{95}, P_{99}$)](#2-mathematical-latency-percentiles-p50-p95-p99)
  - [3. Time-Series Data Lifecycle & 30-Day TTL Pruning](#3-time-series-data-lifecycle--30-day-ttl-pruning)
  - [4. SSRF Defense & Security Architecture](#4-ssrf-defense--security-architecture)
- [Tech Stack](#-tech-stack)
- [Database Schema & Indexing](#-database-schema--indexing)
- [Directory Structure](#-directory-structure)
- [Local Development Setup](#-local-development-setup)
- [Production Deployment](#-production-deployment)
- [API Reference](#-api-reference)
- [License](#-license)

---

## 🌟 Overview

**API Pulse** is an end-to-end observability platform that continuously audits HTTP/HTTPS services, analyzes degradation trends across time windows (1h, 6h, 24h, 7d, 30d), isolates failures, and triggers real-time alerts.

Built with **Zero-Flap Incident Management**, it ensures on-call engineers are never awakened by transient 1-second network blips while detecting real outages within seconds.

---

## 🚀 Key Features

* ⏱ **Granular Multi-Interval Monitoring**: Configure health checks per endpoint from **10 seconds** (mission-critical) to **24 hours**.
* 🛡 **Anti-Flapping Incident State Machine**: Prevents notification fatigue using consecutive failure thresholding before declaring outages.
* 📊 **High-Resolution Percentile Telemetry**: Real-time computation of **$P_{50}$ (median), $P_{95}$, and $P_{99}$ latency** using linear interpolation over continuous time buckets.
* 🔄 **Automated Recovery & Downtime Tracking**: Measures exact outage durations, updates incident timelines, and dispatches recovery emails when services come back online.
* 📧 **Transactional Outage Alerts**: Instant notifications via SMTP / Nodemailer with customizable failure triggers.
* ⚡ **On-Demand Manual Probes**: Force instant health evaluations from the dashboard with zero delay.
* 🔒 **Hardened Security**: Dual JWT token architecture (15m access + 7d rotating refresh tokens), SSRF blocking, Helmet headers, and rate limiting.
* 🎨 **Polished Dark-Mode Dashboard**: Fast, responsive UI powered by React 18, Tailwind CSS, Framer Motion, and Recharts.

---

## 🏗 System Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           Client Browser                                │
│                   React 18 + Vite SPA (Vercel)                          │
│             [ Zustand Stores • Recharts • Framer Motion ]               │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │ HTTPS / JWT Auth
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                      Express.js API Layer (Render)                      │
│      [ Helmet • CORS • Rate Limiter • Zod Validator • JWT Auth ]        │
└──────────────────┬─────────────────────────────────┬────────────────────┘
                   │                                 │
                   │ Queries / Mutates               │ Manages Lifecycle
                   ▼                                 ▼
┌─────────────────────────────────────┐   ┌───────────────────────────────┐
│     Neon Serverless PostgreSQL      │   │   Background Worker Engine    │
│  • users (UUID, bcrypt hash)        │   │   • node-cron 10s Dispatcher  │
│  • monitored_apis (Config & state)  │◄──┤   • Promise.allSettled Pool   │
│  • monitoring_checks (Time-series)  │   │   • 30-Day Auto TTL Purge     │
│  • incidents (Open / Resolved)      │   │   • SSRF Protection Filter    │
└─────────────────────────────────────┘   └───────────────┬───────────────┘
                                                          │
                                         ┌────────────────┴───────────────┐
                                         │ Concurrent Pings               │ SMTP Alerts
                                         ▼                                ▼
                              ┌───────────────────┐             ┌───────────────────┐
                              │    Target APIs    │             │  Nodemailer SMTP  │
                              │ (GET/POST/PUT/..) │             │  (Outage / Recov) │
                              └───────────────────┘             └───────────────────┘
```

---

## 🔬 Engineering Highlights & Design Decisions

### 1. Time-To-Detect (TTD) vs. False-Alarm Mitigation
A common pitfall in naive monitoring scripts is alerting on a single failed ping. API Pulse implements an **Anti-Flap State Machine**:

$$\text{Time-To-Detect (TTD)} = \text{Check Interval} \times \text{Failure Threshold}$$

* For mission-critical microservices: `10s interval` $\times$ `3 failures` $=$ **30-second rapid detection**.
* For standard webhooks: `60s interval` $\times$ `3 failures` $=$ **3-minute balanced detection** with zero false alarms.

---

### 2. Mathematical Latency Percentiles ($P_{50}, P_{95}, P_{99}$)
Average latency often masks severe latency spikes experienced by outlier users. API Pulse implements **NIST / Excel-compliant linear interpolated percentiles**:

$$v_p = Y_k + (p \cdot (N - 1) - k) \cdot (Y_{k+1} - Y_k)$$

Where:
* $N$ is the sample count of sorted response times.
* $k = \lfloor p \cdot (N - 1) \rfloor$ (lower rank).
* $v_p$ yields accurate tail-latency indicators ($P_{95}, P_{99}$) even under uneven sample distribution.

---

### 3. Time-Series Data Lifecycle & 30-Day TTL Pruning
To prevent unbounded PostgreSQL growth on serverless tiers while preserving **30-day analytics**:

```javascript
// backend/src/workers/monitoringWorker.js
export const pruneOldHealthChecks = async (retentionDays = 30) => {
  const cutoffDate = new Date(Date.now() - retentionDays * 86400000);
  await prisma.monitoringCheck.deleteMany({
    where: { checked_at: { lt: cutoffDate } }
  });
};
```
* **Storage Math:** 10 monitored APIs running at 60s intervals generate $\approx 432,000\text{ rows/month}$, taking only **$\approx 68\text{ MB}$** of storage.
* **Indexed Cleanup:** Deletions utilize the B-tree `@@index([checked_at])` for instant $O(\log N)$ range purges without locking the table.

---

### 4. SSRF Defense & Security Architecture
To prevent malicious users from targeting cloud metadata instances (e.g. AWS `169.254.169.254`, GCP/Render metadata) or internal loopback networks (`127.0.0.1`, `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`):

```javascript
// Validates target hostnames before sending HTTP requests in production
if (env.NODE_ENV === 'production' && isPrivateOrLocalHost(parsedUrl.hostname)) {
  throw new Error('SSRF_BLOCKED: Targets in private IP subnets or loopback are forbidden.');
}
```

---

## 🛠 Tech Stack

| Layer | Technology | Key Capabilities |
|---|---|---|
| **Frontend** | React 18, Vite | Component-driven architecture, HMR, fast bundle |
| **Styling & Animation**| Tailwind CSS, Framer Motion | Smooth micro-interactions, dark aesthetic |
| **State Management** | Zustand | Lightweight atomic client store |
| **Visualizations** | Recharts, Lucide Icons | Responsive multi-timeframe latency curves |
| **Backend API** | Node.js (ESM), Express.js | Modular controller-service architecture |
| **Database & ORM** | PostgreSQL (Neon), Prisma ORM | Relational time-series indexing & schema safety |
| **Worker Engine** | `node-cron`, Axios | Concurrency pool with `Promise.allSettled` |
| **Email Service** | Nodemailer | SMTP transactional outage & recovery alerts |
| **Validation & Auth** | Zod, JWT, bcryptjs | Type-safe schema validation & password hashing |

---

## 🗄 Database Schema & Indexing

```prisma
model MonitoredAPI {
  id                 String            @id @default(uuid())
  user_id            String
  name               String
  url                String            @db.Text
  method             String            @default("GET")
  check_interval     Int               @default(60)
  timeout            Int               @default(5000)
  expected_status    Int               @default(200)
  degraded_threshold Int               @default(1500)
  is_active          Boolean           @default(true)
  last_checked_at    DateTime?

  @@index([user_id])
  @@index([is_active])
}

model MonitoringCheck {
  id               String       @id @default(uuid())
  api_id           String
  status_code      Int?
  response_time_ms Int?
  is_success       Boolean
  checked_at       DateTime     @default(now())

  @@index([api_id, checked_at])             // ⚡ Fast multi-timeframe chart queries
  @@index([api_id, is_success, checked_at]) // ⚡ High-speed uptime aggregation
  @@index([checked_at])                     // ⚡ Instant TTL cleanup execution
}
```

---

## 📂 Directory Structure

```
API-monitoring/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma          # Database models (User, MonitoredAPI, MonitoringCheck, Incident)
│   ├── src/
│   │   ├── config/                # Environment variables (Zod-ready) and DB clients
│   │   ├── controllers/           # HTTP Request handlers
│   │   ├── middleware/            # JWT auth, rate limiting, error handler
│   │   ├── routes/                # API routes definition
│   │   ├── services/              # Business logic (healthCheckService, metricsService)
│   │   ├── utils/                 # Pino logger, tokens, response formatters
│   │   ├── validators/            # Zod validation schemas with SSRF guards
│   │   ├── workers/               # Background monitoring worker (node-cron loop)
│   │   ├── app.js                 # Express server configuration
│   │   └── server.js              # Server entry point
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/            # Reusable UI elements (LatencyChart, StatusBadge, Navbar)
│   │   ├── hooks/                 # Custom React hooks (usePolling, useAsync, etc.)
│   │   ├── pages/                 # Pages (Dashboard, ApiDetails, Incidents, Auth, Landing)
│   │   ├── services/              # Axios API client with automatic token refresh
│   │   ├── stores/                # Zustand global state
│   │   └── main.jsx
│   ├── vercel.json                # SPA fallback rewrite configuration
│   └── package.json
│
└── README.md
```

---

## ⚡ Local Development Setup

### 1. Prerequisites
- **Node.js**: `v18.0.0+`
- **PostgreSQL**: Cloud Neon instance or local database

### 2. Backend Setup
```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env

# Push schema to database
npm run db:generate
npm run db:push

# Start server & worker in dev mode
npm run dev
# Running on http://localhost:5000
```

### 3. Frontend Setup
```bash
# Navigate to frontend
cd ../frontend

# Install dependencies
npm install

# Start Vite dev server
npm run dev
# Running on http://localhost:5173
```

---

## 🌐 Production Deployment

### Backend (Render)
1. **Create Web Service** pointing to your repo.
2. Set **Root Directory** to `backend`.
3. Set **Build Command** to:
   ```bash
   npm install && npx prisma generate && npx prisma db push
   ```
4. Set **Start Command** to `node src/server.js`.
5. Add Environment Variables: `DATABASE_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `NODE_ENV=production`, `CORS_ORIGIN=*`.

### Frontend (Vercel)
1. **Import project** in Vercel.
2. Set **Root Directory** to `frontend`.
3. Set **Framework Preset** to `Vite`.
4. Add Environment Variable:
   - `VITE_API_URL` = `https://your-backend.onrender.com/api` (Config type).
5. Deploy!

---

## 📡 API Reference

### 🔐 Authentication
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Register a new user account |
| `POST` | `/api/auth/login` | Authenticate user & issue JWT tokens |
| `POST` | `/api/auth/refresh` | Rotate and issue new access tokens |
| `GET` | `/api/auth/me` | Fetch authenticated profile |

### 🛰️ Monitored Endpoints
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/monitored-apis` | List all active monitored endpoints |
| `POST` | `/api/monitored-apis` | Register a new API target |
| `GET` | `/api/monitored-apis/:id` | Get configuration details for an endpoint |
| `PUT` | `/api/monitored-apis/:id` | Update target URL, interval, or threshold |
| `DELETE` | `/api/monitored-apis/:id` | Delete endpoint and cascade check logs |
| `POST` | `/api/monitored-apis/:id/check` | Trigger an instant manual health probe |

### 📈 Metrics & Telemetry
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/dashboard/summary` | Global stats (uptime 24h, active incidents, avg latency) |
| `GET` | `/api/monitored-apis/:id/metrics?timeframe=24h` | Percentiles ($P_{50}, P_{95}, P_{99}$) & time buckets |
| `GET` | `/api/monitored-apis/:id/checks` | Paginated raw historical health check logs |
| `GET` | `/api/monitored-apis/:id/incidents` | Incident timeline and downtime history |

---

## 📄 License

This project is licensed under the **MIT License** — feel free to use it for learning, portfolios, or production deployments.
