# InsiderLens System & Frontend Architecture

## 1. Architectural Overview

InsiderLens separates the interactive Security Operations Centre (SOC) interface, REST API layer, managed Supabase PostgreSQL/Auth tier, and offline Google Colab machine-learning pipeline into four clear layers:

```text
React + TypeScript Frontend (Vite, Tailwind CSS, Recharts, Axios)
       │
       ├──► AuthService Abstraction (Temporary local session -> Future Supabase Auth)
       └──► TelemetryService (Demonstration dataset -> Future FastAPI REST endpoints)
                 │
                 ▼  [Planned Phase 2 / Phase 10]
FastAPI Backend (Python, Pydantic v2)
       │
       ├──► Supabase PostgreSQL + Row Level Security (RLS)
       ├──► Supabase Auth (JWT Validation) & Storage
       └──► Serialized ML Artifacts (.joblib exported from ml/artifacts/)
```

---

## 2. Frontend Module & State Design

- **Warm Neutral Enterprise Design System (`index.css`, `tailwind.config.js`):** Built around `#F6F4EE` application canvas, `#ECEAE2` sidebar, `#FFFFFF` cards, `#DDDAD1` hairline borders, `#252A31` primary ink, `#526B62` slate-sage primary accent, and restrained semantic indicators (`#B94A48` critical, `#C18B3C` warning, `#43836A` normal/resolved, `#587A9A` informational).
- **Authentication Isolation (`services/authService.ts`, `context/AuthContext.tsx`, `components/ProtectedRoute.tsx`):**
  - Unauthenticated requests redirect to `/login`.
  - All login UI validation and temporary local session management live cleanly behind `authService`, enabling drop-in replacement with Supabase Authentication without rewriting `LoginPage.tsx` or any protected routes.
- **Centralised Telemetry Layer (`data/`, `services/telemetryService.ts`, `context/WorkbenchContext.tsx`):**
  - Single relational demonstration dataset covering employees (`EMP-*`), raw activities (`ACT-*`), alerts (`ALT-*`), temporal sequences (`SEQ-*`), and investigations (`INV-*`).
  - All 8 application pages consume shared state through `useWorkbench()`, keeping alert triage updates and investigation status/notes synchronized across Dashboard KPIs, Threat Detection, and Reports.
- **API Client Readiness (`services/apiClient.ts`):**
  - Configured Axios instance reading `VITE_API_BASE_URL` with request/response interceptor hooks ready for Phase 2 Bearer JWT injection.

---

## 3. Backend Starter Foundation

`backend/app/` establishes the FastAPI application structure (`main.py`, `core/config.py`, `schemas/domain.py`, `api/health.py`, and `api/placeholders.py`). Route placeholders for authentication, dashboard statistics, alerts, employees, activities, temporal analysis, investigations, model info, predictions, and reports return explicit `HTTP 501 Not Implemented` until database and ML pipelines are integrated.
