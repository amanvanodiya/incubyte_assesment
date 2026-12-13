# EventHub — Event Ticket Booking System (Incubyte TDD Kata)

> **Good Times Start With Great Plans.**  
> *Discover experiences. Find your people. Make memories.*

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel%20%2B%20Render%20%2B%20Neon-8155E8)](https://eventhub-aman.vercel.app)
[![Backend Tests](https://img.shields.io/badge/Backend%20Tests-50%20Passed%20(97%25%20cov)-brightgreen)]()
[![Frontend Tests](https://img.shields.io/badge/Frontend%20Tests-25%20Passed-brightgreen)]()
[![Stack](https://img.shields.io/badge/Stack-FastAPI%20%7C%20PostgreSQL%20%7C%20React%20%7C%20Tailwind-8155E8)]()
[![Workflow](https://img.shields.io/badge/TDD-Red--Green--Refactor-blueviolet)]()

A full-stack **Event Discovery & Ticket Booking Platform** built using strict **Test-Driven Development (Red-Green-Refactor)**, **Clean Architecture (SOLID)**, **Python (FastAPI)**, **PostgreSQL**, **SQLAlchemy / Alembic**, and **React + TypeScript + Tailwind CSS + Framer Motion**.

---

## Live Demo

| Component | Platform | URL |
|---|---|---|
| **Frontend Web App (SPA)** | Vercel | **https://eventhub-aman.vercel.app** |
| **Backend REST API (Swagger Docs)** | Render | **https://eventhub-api-wuzv.onrender.com/docs** |
| **API Health Endpoint** | Render | https://eventhub-api-wuzv.onrender.com/api/health |
| **PostgreSQL Database** | Neon | Managed Serverless PostgreSQL |

> **Demo Credentials**:  
> - **Standard User**: `user@eventhub.com` / `User@123` (or click **Fill Demo User** on Login)  
> - **Admin User**: `admin@eventhub.com` / `Admin@123` (or click **Fill Admin** on Login)  
>
> *Note: The backend runs on Render's Free tier and spins down after 15 minutes of inactivity, so the first API call / sign-in after idle may take ~30–50 seconds to wake up.*

---

## Table of Contents
- [Live Demo](#live-demo)
- [Key Features & Business Rules](#key-features--business-rules)
- [System Architecture](#system-architecture)
- [REST API Endpoints](#rest-api-endpoints)
- [Application Screenshots](#application-screenshots)
- [TDD & Git Branching Workflow](#tdd--git-branching-workflow)
- [Local Setup Instructions](#local-setup-instructions)
- [Running Tests & Test Report](#running-tests--test-report)
- [My AI Usage](#my-ai-usage)

---

## Key Features & Business Rules

### Backend RESTful API (FastAPI + PostgreSQL)
- **JWT Authentication & Role-Based Access Control**:
  - Bcrypt password hashing, signed Bearer JWT tokens, and `get_current_user` / `require_admin` dependencies.
  - Public registration always assigns the standard `user` role and rejects duplicate emails case-insensitively (`409 Conflict`).
- **Event Management & Multi-Criteria Search**:
  - Enforces globally unique `event_code` on both creation and updates (`409 Conflict` on collision).
  - Prevents admins from creating new events in the past (`400 Bad Request` on `POST /api/events` and inline validation in Admin Studio).
  - Supports combinable filtering by `name`, `venue`, `category`, date range (`start_date`, `end_date`), and price range (`min_price`, `max_price`).
  - `GET /api/events` strictly returns upcoming events chronologically.
- **Concurrency-Safe Ticket Booking & Cancellation**:
  - Row-level database locking (`SELECT ... FOR UPDATE`) prevents overselling under concurrent requests.
  - Strictly rejects `0`, negative, boolean, fractional (`1.5`), or over-capacity ticket requests (`400`/`422`), leaving `seats_available` untouched.
  - Blocks bookings for past events (`400 Bad Request`).
  - Snapshots `total_price = ticket_price * tickets` at booking time so future price changes never alter historical bookings.
  - Enforces owner-only cancellation before event start, blocks double cancellation (`409 Conflict`), and atomically returns tickets to `seats_available`.

### Frontend SPA (React + TypeScript + Tailwind CSS)
- **Light-Themed Editorial Design System**: Built on soft off-white (`#FAF9FF`) and white (`#FFFFFF`) surfaces with vibrant purple (`#8155E8`), pastel category accents, **Space Grotesk / Manrope / Plus Jakarta Sans** typography, **Indian Rupee (`₹` / `en-IN`)** pricing formatting (`formatRupees`), and `prefers-reduced-motion`-aware animations.
- **Homepage & Event Discovery**: Hero section with interactive 3D digital ticket pass, white search/filter card with active filter chips, Grid/List view toggle, sorting controls, pastel category cards, Featured Event spotlight, and Why Choose Us highlights.
- **Event Details & Digital Pass Booking**: Dedicated `/events/:id` landing page with sticky desktop booking card, mobile bottom CTA, wishlist bookmarking, share-link copy, purple progress indicator (**1. Select & Review → 2. Digital Pass**), and `#EVT-<id>` confirmation pass.
- **Personal Ticket Hub (`/my-bookings`)**: Filterable tabs (**All Bookings**, **Upcoming Tickets**, **Past & Cancelled**, **Saved Events**) with future-only **Cancel** controls.
- **Admin Studio (`/admin`)**: Strictly isolated admin-only workspace (attendee/booking pages and links hidden and redirected to `/admin`) organized into three dedicated tabs (**Events & Inventory**, **Seat Capacity**, **Analytics & Schedule**) with KPI cards, event CRUD modal, safe delete confirmation, `+10`/`+25`/`+50` quick restock, category distribution, and upcoming schedule view.

---

## System Architecture

```text
incubyte/
├── backend/
│   ├── alembic/                  # PostgreSQL schema migrations
│   ├── app/
│   │   ├── api/routes/           # HTTP route handlers (auth, events, bookings)
│   │   ├── services/             # Business rule enforcement & transactions
│   │   ├── repositories/         # SQLAlchemy queries & FOR UPDATE locks
│   │   ├── models/               # User, Event, Booking ORM models
│   │   ├── schemas/              # Strict Pydantic v2 validation schemas
│   │   └── core/                 # Settings, DB engine, JWT/bcrypt security
│   └── tests/                    # Unit & PostgreSQL integration test suite
├── frontend/
│   └── src/
│       ├── api/                  # Typed Axios client & domain API modules
│       ├── context/              # AuthContext & WishlistContext
│       ├── components/           # Navbar, Footer, EventCard, BookingModal, Ticket3DVisual
│       ├── pages/                # Login, Register, EventsDashboard, EventDetails, MyBookings, Admin
│       └── tests/                # Vitest + React Testing Library test suites
├── prompts/                      # Unedited, raw AI conversation logs
├── screenshots/                  # Live application screenshots
├── TEST_REPORT.md                # Full backend & frontend test execution report
└── docker-compose.yml            # Reproducible PostgreSQL container setup
```

---

## REST API Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register a new user account |
| `POST` | `/api/auth/login` | Public | Authenticate and receive JWT access token |
| `GET` | `/api/auth/me` | Authenticated | Return logged-in user profile |
| `GET` | `/api/events` | Authenticated | List all upcoming events chronologically |
| `GET` | `/api/events/search` | Authenticated | Filter by `name`, `venue`, `category`, date range, or price range |
| `POST` | `/api/events` | Admin only | Create a new event (enforces unique `event_code`) |
| `PUT` | `/api/events/{id}` | Admin only | Update event details |
| `DELETE` | `/api/events/{id}` | Admin only | Delete an event |
| `POST` | `/api/events/{id}/book` | Authenticated | Book whole tickets (`{"tickets": 2}`) atomically |
| `POST` | `/api/events/{id}/add-seats` | Admin only | Add seat capacity (`{"seats": 50}`) |
| `GET` | `/api/bookings/me` | Authenticated | List logged-in user's bookings |
| `POST` | `/api/bookings/{id}/cancel` | Owner only | Cancel confirmed booking before event start & restore seats |

---

## Application Screenshots

### 1. Split-Screen Login & Demo Access
![Login Page](screenshots/%281%29%20login%20page.png)

### 2. Homepage Hero & Discovery Dashboard
![User Dashboard](screenshots/%282%29%20user%20dsshbord.png)

### 3. Upcoming Events & Filters
![Events Grid](screenshots/%283%29%20events.png)

### 4. Explore Categories
![Categories](screenshots/%284%29%20categories.png)

### 5. Personal Ticket Hub (`My Tickets`)
![My Tickets](screenshots/%285%29%20my%20tickets.png)

### 6. Event Details & Sticky Booking Card
![View Event Details](screenshots/%286%29%20view%20event%20details.png)

### 7. Ticket Booking & Digital Pass Confirmation
![Book Ticket](screenshots/%287%29%20book%20ticket.png)

### 8. Admin Studio — Events & Inventory
![Admin Dashboard Events](screenshots/%288%29%20admin%20dashbord-1.png)

### 9. Admin Studio — Seat Capacity Control Center
![Admin Dashboard Capacity](screenshots/%289%29%20admin%20dashbord-2.png)

### 10. Admin Studio — Analytics & Upcoming Schedule
![Admin Dashboard Analytics](screenshots/%2810%29%20admin%20dashbord-3.png)

### 11. Admin Studio — Add Event Modal (INR & Future-Date Guard)
![Add Event Modal](screenshots/%2811%29%20add%20event.png)

---

## TDD & Git Branching Workflow

This repository follows a clean **`feature/*` → `development` → `main`** branching strategy with `--no-ff` merges to preserve the full **Red-Green-Refactor** commit history:
- **`test:` (RED)** — Failing unit/integration tests written and verified failing before implementation.
- **`feat:` (GREEN)** — Minimal, clean code written to pass all tests.
- **`refactor:` (REFACTOR)** — Shared helpers extracted following SOLID principles with all tests remaining green.
- Every AI-assisted commit includes the `Co-authored-by: Antigravity <AI@users.noreply.github.com>` trailer.

---

## Local Setup Instructions

### Prerequisites
- **Python 3.13+**
- **Node.js 20+** (or 24+) & npm
- **PostgreSQL 16/18** (local installation **or** Docker Desktop via `docker-compose.yml`)

### 1. Database Setup (PostgreSQL)

**Option A — Using Docker Compose:**
```bash
docker compose up -d
```
Starts PostgreSQL on port `5433` and creates `event_booking` and `event_booking_test`.

**Option B — Using Local PostgreSQL:**
```sql
CREATE DATABASE event_booking;
CREATE DATABASE event_booking_test;
```

### 2. Backend Setup & Run
```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
# Edit .env with your PostgreSQL DATABASE_URL and TEST_DATABASE_URL

alembic upgrade head
python -m app.seed
uvicorn app.main:app --reload --port 8000
```
Interactive Swagger API docs: `http://localhost:8000/docs`.

#### Seeded Demo Accounts (`python -m app.seed`)
| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@eventhub.com` | `Admin@123` |
| **User** | `user@eventhub.com` | `User@123` |

### 3. Frontend Setup & Run
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Running Tests & Test Report

```bash
# Backend (50 tests, 97% coverage against real PostgreSQL test DB)
cd backend
.\.venv\Scripts\pytest.exe --cov=app --cov-report=term-missing

# Frontend (25 tests across 9 files + TypeScript & Vite production build)
cd frontend
npm test
npm run build
```
Full verbatim test output and per-module coverage breakdown are documented in [TEST_REPORT.md](TEST_REPORT.md).

---

## My AI Usage

### AI Tools Used
- **Antigravity (Gemini)**: Used as an AI pair programmer throughout the full software development lifecycle. Unedited, complete raw session logs are preserved in [`prompts/`](prompts/).

### How I Used AI
- **Architecture & Planning**: Collaborated with the AI to design the layered FastAPI architecture (`routes → services → repositories → models`), PostgreSQL schema, row-level locking strategy (`SELECT ... FOR UPDATE`), and the `feature/* → development → main` TDD branching plan.
- **Test-Driven Development (Red-Green-Refactor)**: Used AI to write failing unit and integration tests first (JWT security, unique `event_code` enforcement, fractional/negative ticket rejection, cancellation cutoffs, and React Testing Library specs), verified each RED state before writing minimal GREEN implementations, and refactored shared helpers while keeping tests green.
- **UI/UX Transformation**: Iteratively refined the frontend from a dark prototype into a bright, light-themed (`#FAF9FF` / `#FFFFFF` + `#8155E8`) event discovery platform with Framer Motion transitions, CSS 3D digital ticket pass visuals, route scroll-to-top polish, and Admin Studio analytics while strictly preserving all backend contracts.
- **Debugging & Environment Configuration**: Used AI to troubleshoot Windows PowerShell execution policies (`npm.cmd`), sandbox loopback behavior, Vite typing (`vite-env.d.ts`), `jsdom` mocks, and Alembic metadata registration.
- **Documentation & Verification**: Used AI to compile [TEST_REPORT.md](TEST_REPORT.md) and structure this `README.md` from verified command outputs.

### Reflection on AI Impact
Combining AI assistance with strict Red-Green-Refactor discipline significantly accelerated boilerplate creation across Pydantic schemas, SQLAlchemy repositories, and responsive Tailwind components while ensuring every business rule was backed by real PostgreSQL integration tests and React component tests. Reviewing each test case before implementation prevented regressions and ensured transparent, high-confidence delivery.
