# ⚡ API Pulse — Continuous API Health & Observability Platform

<div align="center">

[![Live Demo](https://img.shields.io/badge/🚀_Live_Demo-api--pulse--pi.vercel.app-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://api-pulse-pi.vercel.app/)
[![Backend Live](https://img.shields.io/badge/⚙️_Backend-Render_Web_Service-46E3B7?style=for-the-badge&logo=render&logoColor=white)](https://render.com)
[![Database](https://img.shields.io/badge/🗄️_PostgreSQL-Neon_Cloud-00E599?style=for-the-badge&logo=postgresql&logoColor=white)](https://neon.tech)
[![License](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)

<br />

**A full-stack API monitoring and incident response platform that audits microservice health, tracks tail-latency percentiles ($P_{50}, P_{95}, P_{99}$), and alerts engineering teams before outages impact customers.**

[Explore Live Demo](https://api-pulse-pi.vercel.app/) 

</div>

---

## 📌 Table of Contents

- [The Problem & The Solution](#-the-problem--the-solution)
- [Core Features](#-core-features)
- [System Architecture](#-system-architecture)
- [Key Engineering Highlights](#-key-engineering-highlights)
- [Tech Stack](#-tech-stack)
- [Quick Start Guide](#-quick-start-guide)
- [Cloud Deployment](#-cloud-deployment)
- [License](#-license)

---

## 🎯 The Problem & The Solution

### The Challenge:
Modern software relies on dozens of microservices and third-party APIs (payment gateways, authentication providers, data feeds). When an API fails or slows down:
* Teams often find out **after** customers complain.
* Simple ping tools cause **false alarms** over momentary 1-second network glitches.
* Average latency masks critical **tail-latency slowdowns ($P_{95}/P_{99}$)** affecting outlier users.

### The Solution (API Pulse):
**API Pulse** provides automated, continuous health evaluations with:
1. **Anti-Flap Incident Detection:** Verifies consecutive failures before declaring an incident to significantly reduce false alerts.
2. **Tail-Latency Telemetry:** Computes median, $P_{95}$, and $P_{99}$ response times over continuous time windows.
3. **Automated Incident Lifecycle:** Opens incidents, tracks downtime duration to the minute, and sends recovery emails once services restore.

---

## ✨ Core Features

| Feature | What It Does | Why It Matters |
|---|---|---|
| ⏱ **Multi-Interval Monitoring** | Schedule checks per API from **10s** (critical) to **24h**. | Balance rapid failure detection with system resources. |
| 🛡 **Anti-Flap Incident Engine** | Alerts only when failures cross a consecutive threshold ($N$ checks). | Eliminates alert fatigue and false midnight wake-ups. |
| 📈 **Tail-Latency Percentiles** | Computes **$P_{50}$, $P_{95}$, and $P_{99}$** response times across time windows. | Catches performance degradation before total outages occur. |
| 🔄 **Automated Recovery Tracking** | Detects service restoration and calculates exact downtime in minutes. | Provides transparent post-incident analytics. |
| 📧 **Instant Email Alerts** | Dispatches transactional outage and recovery emails via SMTP. | Keeps on-call teams informed without watching dashboards. |
| ⚡ **On-Demand Manual Probes** | Instant single-click health verification from the UI. | Verify hotfixes immediately after deployment. |
| 🔒 **Multi-Layered Security Defenses** | Dual JWT auth (access + refresh), rate limiting, and SSRF defense. | Hardens endpoints against unauthorized access and malicious network probing. |
| 🎨 **Dark-Themed Dashboard** | Built with React 18, Tailwind CSS, Framer Motion, and Recharts. | Fast, accessible, and intuitive user experience. |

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
                   │ Reads / Writes                  │ Manages Lifecycle
                   ▼                                 ▼
┌─────────────────────────────────────┐   ┌───────────────────────────────┐
│     Neon Serverless PostgreSQL      │   │   Background Worker Engine    │
│  • users (UUID, bcrypt auth)        │   │   • node-cron 10s Dispatcher  │
│  • monitored_apis (Config & state)  │◄──┤   • Concurrent Health Pings   │
│  • monitoring_checks (Time-series)  │   │   • Automated 30-Day Cleanup  │
│  • incidents (Open / Resolved logs) │   │   • SSRF Protection Guard     │
└─────────────────────────────────────┘   └───────────────┬───────────────┘
                                                          │
                                         ┌────────────────┴───────────────┐
                                         │ HTTP Pings                     │ Alert Emails
                                         ▼                                ▼
                              ┌───────────────────┐             ┌───────────────────┐
                              │    Target APIs    │             │  Nodemailer SMTP  │
                              │ (Microservices)   │             │ (Outage & Recov)  │
                              └───────────────────┘             └───────────────────┘
```

---

## 💡 Key Engineering Highlights

### 1. Smart Anti-Flap Incident State Machine
Rather than alerting on every single dropped packet, API Pulse requires consecutive failure confirmations before declaring an incident:
* **Time-To-Detect (TTD)** $=$ `Check Interval` $\times$ `Failure Threshold`
* Reduces false positives from transient network blips by requiring sustained failures before dispatching alert notifications.

### 2. High-Resolution Tail Latency ($P_{50}, P_{95}, P_{99}$)
Uses NIST/Excel linear interpolation over fixed-width time buckets to calculate accurate latency distributions, ensuring transient spikes and degradation trends are clearly visible.

### 3. Automated 30-Day Data Lifecycle & Storage Optimization
Health checks generate high-frequency time-series data. API Pulse implements an automated sliding-window cleanup engine that purges checks older than 30 days using indexed timestamp lookups—keeping the database storage footprint bounded and optimized on serverless PostgreSQL.

### 4. Production SSRF (Server-Side Request Forgery) Defense
Target URLs are validated at runtime against private IP subnets (`127.0.0.1`, `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`) and cloud metadata endpoints (`169.254.169.254`) to prevent internal network scanning.

---

## 🛠 Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, Framer Motion, Recharts, Zustand, Lucide React
- **Backend:** Node.js (ESM), Express.js, Prisma ORM, node-cron, Axios, Nodemailer, Pino Logger
- **Database:** PostgreSQL (Neon Serverless) with composite time-series indexing
- **Security:** Dual JWT (Access & Rotating Refresh Tokens), Helmet Security Headers, Zod Schema Validation
- **Cloud Infrastructure:** Vercel (Frontend CI/CD), Render (Backend Web Service)

---

## 🚀 Quick Start Guide

### 1. Clone & Install
```bash
git clone https://github.com/Michaeldhiman/API-Pulse.git
cd API-Pulse
```

### 2. Configure Backend
```bash
cd backend
npm install
cp .env.example .env    # Add your DATABASE_URL and JWT_ACCESS_SECRET
npm run db:push         # Initialize database schema
npm run dev             # Starts backend on http://localhost:5000
```

### 3. Configure Frontend
```bash
cd ../frontend
npm install
cp .env.example .env    # Set VITE_API_URL (defaults to http://localhost:5000/api)
npm run dev             # Starts frontend on http://localhost:5173
```

---

## 🌐 Cloud Deployment

| Component | Platform | Configuration |
|---|---|---|
| **Frontend** | **Vercel** | Root: `frontend`, Framework: `Vite`, Env: `VITE_API_URL` |
| **Backend** | **Render** | Root: `backend`, Build: `npm install && npx prisma generate && npx prisma db push`, Start: `node src/server.js` |
| **Database** | **Neon DB** | Serverless PostgreSQL with connection pooling |

---

## 📄 License

Distributed under the **MIT License**. See `LICENSE` for more information.


