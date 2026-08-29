# ⚡ API Pulse — Production-Grade API Monitoring & Observability Platform

[![Node.js](https://img.shields.io/badge/Node.js-v18%2B-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-4.x-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![React](https://img.shields.io/badge/React-18.x-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6.x-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Prisma](https://img.shields.io/badge/Prisma-6.x-2D3748?style=flat-square&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://neon.tech/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](LICENSE)

A developer-focused, real-time **API Health Monitoring and Incident Observability Platform** built with **React 18**, **Express.js**, **Prisma ORM**, and **PostgreSQL**.

API Pulse provides continuous automated health checks, uptime tracking, latency percentile analytics (Average, P95, P99), smart consecutive-failure incident management, and automated email alerts.

---

## 📌 Table of Contents

- [Key Features](#-key-features)
- [System Architecture](#-system-architecture)
- [How Monitoring Works](#-how-monitoring-works)
- [Tech Stack](#-tech-stack)
- [Directory Structure](#-directory-structure)
- [Quick Start & Setup](#-quick-start--setup)
  - [Prerequisites](#1-prerequisites)
  - [Backend Setup](#2-backend-setup)
  - [Frontend Setup](#3-frontend-setup)
- [Environment Variables](#-environment-variables)
- [Available Scripts](#-available-scripts)
- [API Reference](#-api-reference)
- [License](#-license)

---

## 🚀 Key Features

- ⏱ **Granular Multi-Interval Monitoring**: Schedule health checks per API endpoint (e.g. every 10s, 30s, 60s, 5m, 10m).
- 🛡 **Smart Incident Thresholding**: Eliminate false alarms—incidents and alert triggers fire only when consecutive failures cross your configured threshold ($N$ failed checks).
- 📊 **Latency Percentiles & Telemetry**: Computes 24h, 7d, and 30d uptime ratios alongside Average, P95, and P99 latency percentiles with interactive time-series charts.
- 🔄 **Automated Recovery & Lifecycle**: Detects outages, creates ongoing incident logs, calculates exact downtime duration, and closes incidents with recovery notices once endpoints are healthy.
- 📧 **Transactional Email Alerts**: Automatic outage and restoration emails powered by Nodemailer (with safe mock console logging if SMTP is unconfigured).
- ⚡ **Manual On-Demand Pings**: Trigger instant checks for any endpoint directly from the dashboard without waiting for the scheduled worker interval.
- 🔒 **Robust Security Architecture**: JWT authentication, bcrypt password hashing, input validation via Zod, rate limiting, and HTTP security headers with Helmet.
- 🎨 **Modern Minimalist UI**: Dark-mode interface built with Tailwind CSS, Framer Motion page transitions, Zustand state management, and Lucide icons.

---

## 🏗 System Architecture

```
                                  +------------------------------+
                                  |     React 18 + Vite UI       |
                                  |  (Zustand, Tailwind, Motion) |
                                  +--------------+---------------+
                                                 |
                                                 | HTTPS / REST API
                                                 v
                                  +------------------------------+
                                  |      Express API Server      |
                                  |   (Zod, JWT, Helmet, CORS)   |
                                  +--------------+---------------+
                                                 |
                                     Prisma ORM | Queries & Updates
                                                 v
                                  +------------------------------+
                                  |     PostgreSQL Database      |
                                  |  (Users, APIs, Checks, Logs) |
                                  +--------------+---------------+
                                                 ^
                                                 | Polling & Updates
                                                 |
                                  +--------------+---------------+
                                  |   Monitoring Worker Engine   |
                                  |  (node-cron + Axios Pool)    |
                                  +-------+--------------+-------+
                                          |              |
                    Concurrent HTTP Pings |              | Outage / Recovery Emails
                                          v              v
                              +---------------+   +---------------+
                              |  Target APIs  |   |  Nodemailer   |
                              +---------------+   +---------------+
```

---

## 🔍 How Monitoring Works

### Two-Tier Monitoring Engine
1. **Master Engine Pulse (`WORKER_INTERVAL_CRON`)**:
   - The worker runs an evaluation loop on a fast interval (default: every 10 seconds).
   - In each tick, it queries the database for all active endpoints that are due for a check:
     $$\text{currentTime} - \text{lastCheckedAt} \ge \text{endpoint.checkInterval}$$
2. **Concurrent Execution & Fault Isolation**:
   - Eligible endpoints are checked concurrently via `Promise.allSettled` with strict timeout controls.
   - State classification:
     - `UP`: Response received with expected HTTP status code and acceptable latency.
     - `DEGRADED`: Endpoint is reachable, but response latency exceeds latency threshold.
     - `DOWN`: Network timeout, connection refused, DNS failure, or unexpected HTTP status.
3. **Zero False-Alarm Incident Handling**:
   - If an endpoint fails, its consecutive failure counter increments.
   - Once failures reach the threshold (e.g. 3 consecutive failures), a new `Incident` record is created, and an email notification is dispatched.
   - When the endpoint passes a subsequent check, the incident is marked as `RESOLVED`, downtime is recorded, and a recovery notification is sent.

---

## 🛠 Tech Stack

| Domain | Technology | Purpose |
|---|---|---|
| **Frontend** | React 18, Vite | Component UI & high-speed bundling |
| **Styling & Motion** | Tailwind CSS, Framer Motion | Modern dark theme and UI animations |
| **State Management** | Zustand | Client state and authentication stores |
| **Visualizations** | Recharts, Lucide React | Latency time-series graphs & icons |
| **Backend Framework** | Node.js (ESM), Express.js | Modular RESTful API server |
| **Database & ORM** | Neon PostgreSQL, Prisma ORM | Relational schema modeling & type-safe queries |
| **Background Scheduler**| `node-cron`, Axios | Non-blocking periodic check engine |
| **Email Service** | Nodemailer | SMTP transactional email alerts |
| **Validation & Security**| Zod, Helmet, bcryptjs, JWT | Request validation & defense-in-depth security |

---

## 📂 Directory Structure

```
API-monitoring/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma          # Database schema (User, MonitoredApi, HealthCheck, Incident)
│   ├── src/
│   │   ├── config/                # Environment and database configurations
│   │   ├── controllers/           # Route handler controllers (auth, api, incident, metrics)
│   │   ├── middleware/            # Auth, rate limiting, error handling, validation middleware
│   │   ├── routes/                # Express API route declarations
│   │   ├── services/              # Health check execution, incident management, email alerts
│   │   ├── utils/                 # Logger (Pino), custom error classes, helpers
│   │   ├── workers/               # Background monitoring worker (node-cron engine)
│   │   ├── app.js                 # Express application setup and middleware pipeline
│   │   └── server.js              # Server entry point + background worker initialization
│   ├── .env.example               # Backend environment variables template
│   └── package.json               # Backend dependencies & npm scripts
│
├── frontend/
│   ├── src/
│   │   ├── components/            # Reusable UI components (Modal, Navbar, Sidebar, StatusBadge)
│   │   ├── hooks/                 # Custom React hooks (useAsync, useClipboard, usePolling, etc.)
│   │   ├── layouts/               # Dashboard and public page layouts
│   │   ├── pages/                 # Views (Landing, Login, Register, Dashboard, ApiDetails, Incidents)
│   │   ├── services/              # Axios API client modules
│   │   ├── store/                 # Zustand authentication and global stores
│   │   └── utils/                 # Formatting, class merging (cn), status helpers
│   ├── vite.config.js             # Vite configuration with API dev proxy
│   └── package.json               # Frontend dependencies & build scripts
│
└── README.md
```

---

## ⚡ Quick Start & Setup

### 1. Prerequisites
- **Node.js**: `v18.0.0` or higher
- **npm**: `v9.0.0` or higher
- **PostgreSQL**: A cloud instance (e.g. [Neon](https://neon.tech/)) or a local PostgreSQL database

---

### 2. Backend Setup

1. **Navigate to the backend directory**:
   ```bash
   cd backend
   ```

2. **Install backend dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   Update `.env` with your PostgreSQL `DATABASE_URL` and `JWT_SECRET`.

4. **Initialize the Database**:
   ```bash
   # Generate the Prisma Client
   npm run db:generate

   # Push the Prisma schema to your PostgreSQL database
   npm run db:push
   ```

5. **Start the Backend Server (with integrated Monitoring Worker)**:
   ```bash
   npm run dev
   ```
   The backend API will start on `http://localhost:5000`.

---

### 3. Frontend Setup

1. **Open a new terminal and navigate to the frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install frontend dependencies**:
   ```bash
   npm install
   ```

3. **Start the Vite development server**:
   ```bash
   npm run dev
   ```
   The frontend application will open on `http://localhost:5173`.

---

## ⚙ Environment Variables

### Backend Configuration (`backend/.env`)

| Variable | Required | Default | Description |
|---|:---:|:---:|---|
| `PORT` | No | `5000` | Port for the Express server to listen on |
| `NODE_ENV` | No | `development` | Environment mode (`development` / `production`) |
| `CORS_ORIGIN` | No | `http://localhost:5173` | Allowed frontend origin for CORS |
| `DATABASE_URL` | **Yes** | — | PostgreSQL connection string (supports Neon pooling) |
| `JWT_ACCESS_SECRET` | **Yes** | — | Secret string for signing short-lived Access Tokens (min 32 chars) |
| `JWT_ACCESS_EXPIRES_IN` | No | `15m` | Lifespan of generated Access Tokens |
| `JWT_REFRESH_SECRET` | **Yes** | — | Secret string for signing Refresh Tokens (min 32 chars) |
| `JWT_REFRESH_EXPIRES_IN` | No | `7d` | Lifespan of generated Refresh Tokens |
| `WORKER_INTERVAL_CRON` | No | `*/10 * * * * *` | Master cron heartbeat interval (every 10 seconds) |
| `SMTP_HOST` | No | `smtp.example.com` | SMTP host for email alerts |
| `SMTP_PORT` | No | `587` | SMTP port (e.g., 587 or 465) |
| `SMTP_USER` | No | — | SMTP username / address |
| `SMTP_PASS` | No | — | SMTP password or app password |
| `EMAIL_FROM` | No | `"API Pulse" <alerts@...>` | Sender name and address for notification emails |

> **Note**: If SMTP credentials are not configured, the system gracefully falls back to mock email logging in the console without breaking execution.

---

## 📜 Available Scripts

### Backend (`/backend`)

| Command | Action |
|---|---|
| `npm run dev` | Starts the Express server and monitoring worker in watch mode |
| `npm run start` | Runs the server in production mode |
| `npm run db:generate` | Generates the type-safe Prisma client |
| `npm run db:push` | Synchronizes the Prisma schema directly to PostgreSQL |
| `npm run db:migrate` | Runs database migrations |
| `npm run db:studio` | Opens Prisma Studio GUI in the browser |
| `npm run test` | Runs the Node test suite |
| `npm run worker` | Runs the monitoring worker as an isolated standalone process |

### Frontend (`/frontend`)

| Command | Action |
|---|---|
| `npm run dev` | Starts the Vite development server with Hot Module Replacement (HMR) |
| `npm run build` | Compiles the production bundle to `dist/` |
| `npm run preview` | Locally previews the production build |

---

## 📡 API Reference

### Authentication
- `POST /api/auth/register` — Create a new user account
- `POST /api/auth/login` — Authenticate and receive a JWT token
- `GET /api/auth/me` — Retrieve the current authenticated user profile

### Monitored Endpoints
- `GET /api/apis` — List all monitored endpoints for the authenticated user
- `POST /api/apis` — Register a new endpoint (URL, check interval, threshold, headers)
- `GET /api/apis/:id` — Retrieve detailed statistics and status for a specific endpoint
- `PUT /api/apis/:id` — Update endpoint configuration (interval, status, headers)
- `DELETE /api/apis/:id` — Delete a monitored endpoint
- `POST /api/apis/:id/check` — Trigger an instant manual health check

### Metrics & Incidents
- `GET /api/apis/:id/metrics` — Retrieve latency percentiles (Avg, P95, P99) and uptime ratios
- `GET /api/apis/:id/checks` — Retrieve paginated health check history logs
- `GET /api/incidents` — List all incident events and outages
- `GET /api/incidents/:id` — Retrieve specific incident timeline and details

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
