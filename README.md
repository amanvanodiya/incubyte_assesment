# EventHub — Event Ticket Booking System (TDD Kata)

A full-stack **Event Ticket Booking System** built with **Strict Test-Driven Development (Red-Green-Refactor)**, **Python (FastAPI)**, **PostgreSQL**, **SQLAlchemy / Alembic**, and **React + TypeScript + Tailwind CSS**.

---

## Key Features

### Backend RESTful API (FastAPI + PostgreSQL)
- **JWT Authentication & Role-Based Access Control**:
  - `POST /api/auth/register` — Public user registration with bcrypt password hashing and case-insensitive duplicate email protection.
  - `POST /api/auth/login` — Credential verification and JWT Bearer token issuance.
  - `GET /api/auth/me` — Fetch currently authenticated user profile.
- **Events Management (Protected)**:
  - `GET /api/events` — Lists all upcoming events chronologically.
  - `GET /api/events/search` — Combinable filters for `name`, `venue`, `category`, date range (`start_date`, `end_date`), and price range (`min_price`, `max_price`).
  - `POST /api/events` *(Admin only)* — Creates an event while enforcing globally unique `event_code`.
  - `PUT /api/events/{id}` *(Admin only)* — Updates event details while preventing duplicate `event_code` conflicts.
  - `DELETE /api/events/{id}` *(Admin only)* — Deletes an event.
- **Bookings & Capacity Management (Protected)**:
  - `POST /api/events/{id}/book` — Row-locked (`SELECT ... FOR UPDATE`) atomic ticket booking that validates whole integer quantities ($\ge 1$ and $\le$ available seats), blocks past events, snapshots `total_price` at booking time, and decrements `seats_available`.
  - `POST /api/events/{id}/add-seats` *(Admin only)* — Atomically adds seat capacity.
  - `GET /api/bookings/me` — Lists the logged-in user's bookings with event metadata, totals, and timestamps.
  - `POST /api/bookings/{id}/cancel` — Owner-only cancellation before the event starts; rejects double cancellations and atomically returns tickets to `seats_available`.

### Frontend SPA (React + TypeScript + Tailwind CSS)
- **Authentication**: Responsive Login & Registration pages with client-side validation, error alerts, and quick demo credential buttons.
- **Upcoming Events & Search Dashboard**: Responsive card grid displaying category badges, seat availability, and multi-criteria search/filter bar.
- **Smart Booking Flow**: Interactive ticket quantity modal with live total price calculation; **Book** button automatically disabled when an event is sold out or has already started.
- **My Bookings**: Displays confirmed and cancelled reservations with a **Cancel** button shown only for cancellable future bookings.
- **Admin Control Panel**: Create, edit, and delete events, plus inline **+ Add** seat capacity controls.

---

## Architecture & Development Workflow

- **Layered Clean Architecture (SOLID)**:
  - `routes/` (HTTP boundary) → `services/` (domain business rules) → `repositories/` (SQLAlchemy persistence & row locking) → `models/` & `schemas/`.
- **Git Branching & TDD**:
  - Every module was developed on dedicated `feature/*` branches off `development`, following explicit **Red (`test:`) → Green (`feat:`) → Refactor (`refactor:`)** commits and merged via `--no-ff` to preserve the TDD commit trail before final merge into `main`.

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
This starts PostgreSQL on port `5433` and automatically creates `event_booking` and `event_booking_test`.

**Option B — Using Local PostgreSQL:**
Create two databases:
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
API docs will be available at `http://localhost:8000/docs`.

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

### 4. Running Tests
```bash
# Backend (48 tests, 97% coverage against PostgreSQL test DB)
cd backend
.\.venv\Scripts\pytest.exe --cov=app --cov-report=term-missing

# Frontend (9 tests + TypeScript & Vite build)
cd frontend
npm test
npm run build
```
See [TEST_REPORT.md](TEST_REPORT.md) for the complete test execution output.

---

## Screenshots

*(Screenshots of the live application are stored in `screenshots/`)*

- `screenshots/login.png` — Login & Demo Access
- `screenshots/dashboard.png` — Upcoming Events Dashboard & Search Filters
- `screenshots/my-bookings.png` — My Bookings & Cancellation View
- `screenshots/admin-panel.png` — Admin Event & Seat Management

---

## My AI Usage

### AI Tools Used
- **Antigravity (Gemini)**: Used as an AI pair programmer throughout the full software development lifecycle, with raw, unedited conversation logs stored in `prompts/`.

### How I Used AI
- **Architecture & Planning**: Collaborated with the AI to design the layered FastAPI architecture (`routes → services → repositories → models`), PostgreSQL schema, row-level locking strategy (`SELECT ... FOR UPDATE`), and the `feature/* → development → main` TDD branching plan.
- **Test-Driven Development (Red-Green-Refactor)**: Used AI to write failing unit and integration tests first (e.g., JWT verification, unique `event_code` enforcement, fractional/negative ticket rejection, cancellation cutoffs, and React Testing Library component specs), verified each test failed before implementing minimal passing code, and refactored shared helpers while keeping tests green.
- **Debugging & Environment Configuration**: Used AI to troubleshoot Windows PowerShell script execution policies (`npm.cmd`), sandbox loopback restrictions, Vite `vite-env.d.ts` typing, and Alembic model metadata registration.
- **Documentation & Verification**: Used AI to structure `README.md` and compile `TEST_REPORT.md` from actual test runs.

### Reflection on AI Impact
Using AI inside a strict Red-Green-Refactor workflow accelerated boilerplate generation across Pydantic schemas, SQLAlchemy repositories, and Tailwind UI components while ensuring every requirement was verified by automated tests against a real PostgreSQL instance. Explicitly reviewing each test case before implementation kept business rules (such as price snapshots at booking time and concurrency-safe seat locking) accurate and maintainable.
