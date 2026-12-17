# KoreX

**The operations console for KIIT Business Conclave 2026.** When something breaks on the day of the event, such as a venue closing, rain at an outdoor stage or a shuttle failing, KoreX shows the event team everything the problem touches. It then works out a recovery plan and, once a person approves the plan, writes it to Notion and tells attendees where to go.

![Overview: the Main Auditorium is closed and four sessions need a new venue](docs/screenshots/overview.jpg)

**Live:** [korex-web.onrender.com](https://korex-web.onrender.com/) · **API:** [korex-api-tuqp.onrender.com](https://korex-api-tuqp.onrender.com/docs)

---

## Contents

- [The scenario](#the-scenario)
- [A tour of the console](#a-tour-of-the-console)
- [How a disruption is handled](#how-a-disruption-is-handled)
- [Architecture](#architecture)
- [Design system](#design-system)
- [Repository layout](#repository-layout)
- [Running it locally](#running-it-locally)
- [Testing and CI](#testing-and-ci)
- [Deployment](#deployment)

---

## The scenario

The console is built around one real morning. At 08:00 the Estate Office reports a ceiling AC leak in the **Main Auditorium** on Campus 6, which closes the hall until 23:59. Four sessions were booked there: the opening ceremony, a keynote, a startup panel and the prize distribution. Between them they hold 1,180 registered attendees, plus speakers, AV crews and volunteers.

KoreX moves three of the sessions to the **Open Air Theatre** and the keynote to the **Campus 7 seminar hall**. It reassigns the fewest volunteers it can, flags the one task with no spare time, and drafts the notices. Nothing changes until the event commander approves the plan.

---

## A tour of the console

Eight roles sign in to the same console, and each sees the tools its job needs: event commander, operations lead, tech and AV lead, stage manager, volunteer coordinator, security and crowd lead, transport lead, and super admin. The sidebar groups the screens by the order an operator works in: **Situation**, then **Plan**, then **Field**, then **Connect**.

| Screen | What it is for |
|---|---|
| **Overview** | The active incident, its four headline numbers, a site plan of the moves, and the open risks for your role. |
| **Impact map** | Everything that depends on the closed venue, split into "act now" and "can wait". It has a diagram view and a list view. |
| **Campus map** | Every venue, gate and shuttle stop, with distance and walking time from the closed hall. It has map, satellite and site-plan views. |
| **Recovery plans** | The draft plan: venue moves, volunteer changes, task deadlines and the full list of changes. The plan is approved or rejected here. |
| **Schedule** | The day as a timeline, with each session's speaker, venue and the hostels its audience travels from. |
| **Venues** | Seats, crew, equipment and backup power for each hall. |
| **Volunteers** | Who is on shift, where they are, and who can be called in from standby. |
| **Passes and attendance** | The door QR code, a manual check-in form, and the attendance roster as a CSV. |
| **Notion and assistant** | The Notion connection, the 32 changes a push writes, attendee emails, the AI assistant, and the post-event report. |

<table>
<tr>
<td width="50%"><img src="docs/screenshots/dependencies.jpg" alt="Impact map showing items linked to the closed auditorium"><br><sub><b>Impact map.</b> Red items need action now. Select one to see why it is affected.</sub></td>
<td width="50%"><img src="docs/screenshots/simulation.jpg" alt="Recovery plan with venue moves and approve button"><br><sub><b>Recovery plan.</b> Where each session goes, how far people walk, and one approve button.</sub></td>
</tr>
<tr>
<td><img src="docs/screenshots/map.jpg" alt="Campus map in site plan view"><br><sub><b>Campus map.</b> Site-plan view, with distances from the Main Auditorium.</sub></td>
<td><img src="docs/screenshots/schedule.jpg" alt="Schedule timeline with moved sessions"><br><sub><b>Schedule.</b> Moved sessions are marked, with the old venue struck through.</sub></td>
</tr>
<tr>
<td><img src="docs/screenshots/venues.jpg" alt="Venues list and detail"><br><sub><b>Venues.</b> Capacity, crew and equipment for each hall.</sub></td>
<td><img src="docs/screenshots/volunteers.jpg" alt="Volunteer roster table"><br><sub><b>Volunteers.</b> The roster, with a call-in action for standby volunteers.</sub></td>
</tr>
<tr>
<td><img src="docs/screenshots/participant.jpg" alt="Door QR code and check-in form"><br><sub><b>Passes and attendance.</b> Attendees scan the door code with their phone camera to check in.</sub></td>
<td><img src="docs/screenshots/notion-ai.jpg" alt="Notion connection and AI assistant"><br><sub><b>Notion and assistant.</b> Pull, push and ask, with the sources for every answer.</sub></td>
</tr>
<tr>
<td><img src="docs/screenshots/sign-in.jpg" alt="Sign-in screen with role picker"><br><sub><b>Sign in.</b> Choose a role. The demo uses mock credentials.</sub></td>
<td><img src="docs/screenshots/about.jpg" alt="About page"><br><sub><b>About.</b> The product page, which walks through the closure.</sub></td>
</tr>
</table>

---

## How a disruption is handled

Every incident follows the same loop. The AI drafts and explains. **It never approves or writes anything itself.**

```mermaid
flowchart LR
    A["Detect<br/><sub>venue, weather,<br/>transport, crowd</sub>"] --> B["Impact<br/><sub>follow links from<br/>the failed item</sub>"]
    B --> C["Plan<br/><sub>OR-Tools solvers<br/>on a draft branch</sub>"]
    C --> D["Explain<br/><sub>AI summary<br/>with sources</sub>"]
    D --> E{"Person<br/>approves?"}
    E -- "Approve" --> F["Write<br/><sub>Notion batch,<br/>idempotent</sub>"]
    E -- "Reject" --> X["Nothing changes<br/><sub>0 writes</sub>"]
    F --> G["Notify<br/><sub>affected attendees,<br/>staff, drivers</sub>"]
    G --> H["Monitor<br/><sub>check-ins and<br/>reconciliation</sub>"]
    H -.-> A

    classDef stop fill:#3a2523,stroke:#d8524a,color:#f2f4f5
    classDef gate fill:#2a3136,stroke:#9fbad4,color:#f2f4f5
    class X stop
    class E gate
```

### What "impact" means

The dependency engine walks typed links (`hosts`, `has_registrants`, `assigned`, `task_at`, `needs`, `served_by`, `occupies` and others) outward from the failed item, up to three steps. Hard links need action now. Soft links, such as a VIP escort or a printed board, can wait.

```mermaid
flowchart TB
    V(["Main Auditorium<br/>closed"]):::alarm
    V -->|hosts| S1["Opening ceremony"]:::alarm
    V -->|hosts| S2["Keynote: AI in FinTech"]:::alarm
    V -->|hosts| S3["Panel: Building startups"]:::alarm
    V -->|hosts| S4["Prize distribution"]:::alarm
    S1 -->|has_registrants| C1["380 attendees"]:::alarm
    S2 -->|has_registrants| C2["230 attendees"]:::alarm
    V -->|task_at| T1["AV setup"]:::caution
    V -->|task_at| T2["Stage decor"]:::caution
    S2 -.->|assigned| E1["Speaker escort"]:::soft
    S1 -.->|mentions| P1["Printed schedule board"]:::soft

    classDef alarm fill:#3a2523,stroke:#d8524a,color:#f2f4f5
    classDef caution fill:#3a3123,stroke:#e9a944,color:#f2f4f5
    classDef soft fill:#242a2f,stroke:#98a1a9,color:#d2d7db,stroke-dasharray:4 3
```

### Approving a plan

```mermaid
sequenceDiagram
    autonumber
    actor Op as Event commander
    participant UI as Web console
    participant API as FastAPI
    participant G as LangGraph supervisor
    participant S as OR-Tools solvers
    participant N as Notion

    Op->>UI: Re-run planners
    UI->>API: POST /api/v1/proposals/simulate
    API->>G: start thread
    G->>G: detect and impact
    G->>S: venue, volunteer and task models
    S-->>G: assignments, slack, escalations
    G->>G: AI summary (marked as AI-written)
    Note over G: interrupt before commit
    G-->>API: ChangeProposal (status: pending_approval)
    API-->>UI: draft plan
    Op->>UI: Approve and write to Notion
    UI->>API: POST /api/v1/proposals/{id}/approve
    API->>G: resume with approval
    G->>N: batched writes (3 req/s, retries, dead-letter queue)
    N-->>G: committed
    G-->>API: status: committed
    API-->>UI: Plan written
```

---

## Architecture

```mermaid
flowchart LR
    subgraph Clients
        W["Web console<br/><sub>React 18 · Vite 8 · Tailwind</sub>"]
        P["Attendee pass app<br/><sub>offline scan queue</sub>"]
    end

    subgraph Backend["Backend (services/api)"]
        API["FastAPI<br/><sub>22 routers · RBAC · idempotency<br/>correlation IDs · Prometheus metrics</sub>"]
        AI["LangGraph supervisor<br/><sub>ai/graphs · HITL interrupt<br/>prompt guard · fallback</sub>"]
        DG["Dependency engine<br/><sub>packages/domain/graph</sub>"]
    end

    subgraph Workers["Celery workers (services/workers)"]
        OPT["Optimisation<br/><sub>OR-Tools CP-SAT</sub>"]
        SIM["Simulation<br/><sub>branches · diffs</sub>"]
        NOTI["Notifications<br/><sub>cohorts · drafts</sub>"]
        ATT["Attendance<br/><sub>ingest · replay</sub>"]
        OTH["Weather · crowd<br/>transport · RAG"]
    end

    subgraph Data
        PG[("PostgreSQL 16<br/>+ pgvector")]
        R[("Redis 7<br/>broker")]
    end

    subgraph External
        NO["Notion"]
        GE["Google Gemini"]
        EM["EmailJS"]
        CA["CARTO spatial"]
        WX["Open-Meteo"]
    end

    W -->|REST /api/v1| API
    P -->|scans| API
    API --> AI
    API --> DG
    AI --> OPT
    AI --> SIM
    API -->|tasks| R --> Workers
    API --> PG
    Workers --> PG
    AI --> GE
    API --> NO
    NOTI --> EM
    API --> CA
    OTH --> WX
```

### Layers

| Layer | Where | What it does |
|---|---|---|
| **Web console** | `apps/web` | React 18 and Vite 8 single-page app. Every screen loads its data from `/api/v1/*` through `lib/api.ts`. The role picks the sidebar and the overview focus list. |
| **API** | `services/api` | FastAPI app with one router per domain: events, venues, sessions, dependencies, planning, proposals, AI, Notion, notifications, attendance, transport, crowd, weather, knowledge, CARTO, scenario, governance and itinerary. Responses use one envelope. Writes are idempotent and carry a correlation ID. |
| **Auth and roles** | `services/api/auth` | Role-based permissions (for example `PROPOSAL_APPROVE`) are checked on every route. Event cancellation is super-admin only and audited. |
| **AI** | `ai/` | A LangGraph supervisor runs `detect → optimise → explain → commit` and stops before `commit` for a person. Gemini writes the summaries, and a deterministic fallback runs when no key is set. Prompts are screened by `services/api/ai_guard.py`. |
| **Domain** | `packages/domain`, `packages/contracts` | SQLAlchemy models, the dependency graph builder and engine, and the Pydantic contracts shared by the API, workers and AI. |
| **Workers** | `services/workers` | Celery tasks for the CP-SAT venue, volunteer and task solvers, simulation branches and diffs, notification cohorts and drafting, attendance replay, crowd thresholds, transport, weather and RAG. |
| **Integrations** | `integrations/` | Notion adapter with schema mapping, conflict checks, a 3 req/s rate limiter and a dead-letter queue. Also EmailJS and the CARTO spatial adapter. |
| **Infra** | `infra/`, `render.yaml` | Dockerfiles for the API, worker and web app, Docker Compose with Postgres (pgvector) and Redis, Prometheus and Grafana configs, and the Render blueprint. |

### Proposal lifecycle

```mermaid
stateDiagram-v2
    [*] --> branch_only: simulate
    branch_only --> pending_approval: AI summary ready
    pending_approval --> approved: person approves
    pending_approval --> rejected: person rejects (0 writes)
    approved --> committed: Notion batch succeeds
    committed --> [*]
    rejected --> [*]
```

---

## Design system

The console is designed like a control-room screen: it is calm when things are normal, so colour stands out when something needs attention.

| Token | Use | Value |
|---|---|---|
| `ink` | Surfaces, text, borders | `#1d2226` → `#f2f4f5` |
| `steel` | Focus and selection | `#7fa2c4` |
| `alarm` | Closed, failed, act now | `#d8524a` |
| `caution` | Moved, warning, at risk | `#e9a944` |
| `ok` | Live, done, on shift | `#64b088` |

- **Type:** Barlow for text, Barlow Semi Condensed for headings and figures, and JetBrains Mono only for IDs. All three are self-hosted through `@fontsource`.
- **Rules:** no glass, glows or gradients. Text is in sentence case. There is one primary button per area, and motion is limited to menus and controls the user acts on. Focus is always visible, and reduced-motion settings are respected.
- **Illustrations:** line drawings in `apps/web/src/components/illustrations.tsx`: the campus site plan, shuttle loop, seating plan, Notion sync, participant pass and impact rings.
- **Building blocks:** `apps/web/src/components/ui.tsx` provides `SectionHeader`, `Pill`, `PrimaryButton`, `GhostButton`, `StatCard` and `Panel`. The tokens live in `tailwind.config.js` and `src/index.css`.

---

## Repository layout

```
apps/web/             React/Vite web console
  src/components/     One file per screen, plus ui.tsx and illustrations.tsx
  src/participant/    Attendee pass app and offline scan queue
services/api/         FastAPI app, routers, auth, middleware
services/workers/     Celery workers (optimisation, simulation, notifications, ...)
packages/domain/      SQLAlchemy models and the dependency graph engine
packages/contracts/   Pydantic contracts shared across services
ai/                   LangGraph supervisor, tools, explainer, prompt guard
integrations/         Notion, EmailJS and CARTO adapters
infra/                Dockerfiles, Docker Compose, Prometheus, Grafana
migrations/           Alembic migrations
tests/                Unit, integration and end-to-end tests, golden fixture
docs/                 Architecture compliance, demo script, screenshots
agents/               Ownership contracts for each part of the codebase
```

---

## Running it locally

**You need:** Python 3.12, Node.js 20 or later, and Docker if you want Postgres and Redis.

```bash
git clone https://github.com/ArnavAmbasta-05/KoreX.git && cd KoreX
cp .env.example .env          # add keys only for the integrations you want live
```

**API**

```bash
python -m venv .venv && source .venv/bin/activate    # Windows: .venv\Scripts\activate
pip install -e ".[dev]"
APP_ENV=development uvicorn services.api.main:app --reload --port 8000
```

The API docs are at <http://localhost:8000/docs>. Without a Notion or Gemini key, the API serves the seeded scenario and the deterministic AI fallback.

**Web console**

```bash
cd apps/web
npm install
npm run dev                    # http://localhost:5173
```

Sign in as any role with the demo credentials shown on the sign-in screen.

**Full stack with Docker**

```bash
docker compose -f infra/docker-compose.yml up -d     # web, api, worker, postgres, redis
```

---

## Testing and CI

```bash
pytest                           # 183 tests
pytest -m unit                   # unit tests only
ruff check . && ruff format --check .
mypy services/ packages/
cd apps/web && npm run typecheck && npm run build
```

GitHub Actions runs **lint → type check → tests** and a **Trivy security scan** in parallel. The **Docker build** runs only when both pass. Trivy fails the run on any high or critical finding.

---

## Deployment

`render.yaml` defines two services:

| Service | Type | URL |
|---|---|---|
| `korex-api` | Python web service (`uvicorn services.api.main:app`) | <https://korex-api-tuqp.onrender.com> |
| `korex-web` | Static site built from `apps/web` | <https://korex-web.onrender.com> |

The web build sets `VITE_API_URL` to the API's address. Secrets (Notion, Gemini, EmailJS, CARTO) are set in the Render dashboard and are never committed.

---

## License

MIT
