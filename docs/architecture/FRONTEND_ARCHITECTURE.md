# InsiderLens Frontend Architecture

## 1. Frontend Structure

The frontend application resides in `frontend/` and is built with **React 18**, **TypeScript**, **Vite**, **Tailwind CSS**, **shadcn/ui** (Radix UI primitives), **Recharts**, **React Router**, and **Axios**.

```text
frontend/src/
├── assets/          # Static imported assets (currently placeholder .gitkeep)
├── components/      # Shared SOC domain components & UI primitives
│   └── ui/          # Radix-backed shadcn/ui primitives (Button, Card, Dialog, Select, Tabs, Switch)
├── context/         # WorkbenchContext (centralized state, theme, interactive demo triage)
├── data/            # Centralized, cross-linked CERT-aligned demonstration dataset
├── hooks/           # Reusable hooks (useViewState for loading/error handling)
├── pages/           # Eight top-level routed application modules
├── services/        # Axios API client stub, telemetry data accessor, report exporter
├── types/           # Strict TypeScript domain contracts
├── utils/           # Formatting, severity styling, and sorting helpers
├── App.tsx          # React Router route configuration
├── main.tsx         # Application entry point
└── index.css        # Tailwind directives and CSS variables (SOC Dark & Light themes)
```

---

## 2. Page Organisation

All eight modules are rendered inside `AppLayout` (persistent collapsible `Sidebar` + sticky `Topbar`) and mapped cleanly in `App.tsx`:

| Route | Component | Purpose |
|---|---|---|
| `/` | `DashboardPage` | SOC KPIs, 14-day behavioural trends, severity/category/investigation charts, flagged timeline, recent alerts table |
| `/threat-detection` | `ThreatDetectionPage` | Alert triage table with search, severity/category/status filters, sorting, pagination, and evidence inspector drawer |
| `/employee-behaviour` | `EmployeeBehaviourPage` | Monitored employee directory, 24h baseline vs observed rhythm, 14-day trend chart, deviation log |
| `/temporal-analysis` | `TemporalAnalysisPage` | Time-window filtering (`1h`–`72h`), standalone vs combined correlation score chart, chronological event chain |
| `/investigations` | `InvestigationsPage` | Investigation queue, case hypothesis, linked alerts, supporting evidence records, interactive audit timeline |
| `/model-performance` | `ModelPerformancePage` | Pending evaluation schema (Precision, Recall, F1, FPR, Precision@5/10, confusion matrix, candidate benchmarks) |
| `/reports` | `ReportsPage` | Demo telemetry summaries, detection trends chart, client-side report preview & export (`.md`, `.csv`, `.json`) |
| `/settings` | `SettingsPage` | Theme, density, timezone, demo state toggles, CERT schema placeholders, future FastAPI/Supabase integration status |

---

## 3. Component Organisation

- **`components/ui/`**: Unopinionated, accessible primitives (`Button`, `Badge`, `Card`, `Input`, `Select`, `Tabs`, `Switch`, `Dialog` with modal/drawer variants, `Tooltip`, `Separator`, `Skeleton`) styled with semantic HSL tokens in `index.css`.
- **`components/AppLayout.tsx`, `Sidebar.tsx`, `Topbar.tsx`**: Enterprise SOC shell supporting desktop collapse, responsive mobile overlay navigation, dark/light theme switching, and explicit demo-mode visibility.
- **`components/AlertDetailDrawer.tsx` & `EvidenceTable.tsx`**: Shared drill-down components ensuring consistent evidence presentation across Dashboard, Threat Detection, Employee Behaviour, Temporal Analysis, and Investigations.
- **`components/StateFeedback.tsx`**: Standardised loading skeletons (`PageLoadingSkeleton`), empty search/filter feedback (`EmptyStatePanel`), error recovery banner (`ErrorStatePanel`), and ethical decision-support banner (`DecisionSupportNotice`).

---

## 4. Data Flow (Phase 1 Demonstration Mode)

1. `src/data/` stores a single relational graph of `MOCK_EMPLOYEES`, `MOCK_ACTIVITIES`, `MOCK_ALERTS`, `MOCK_TEMPORAL_SEQUENCES`, `MOCK_INVESTIGATIONS`, and pending `modelPerformance` schemas. Every alert references valid `employeeId` and `evidenceActivityIds`; every investigation references valid `alertIds` and `supportingEvidenceIds`.
2. `telemetryService.ts` loads the snapshot once into `WorkbenchProvider` (`WorkbenchContext.tsx`).
3. All pages read from `useWorkbench()` so triage status changes (e.g., updating an alert status inside `AlertDetailDrawer` or adding an analyst note in `InvestigationsPage`) stay synchronised across Dashboard KPIs, Threat Detection queues, and Reports during the active session.

---

## 5. API Integration Plan (Phases 2 & 10)

`src/services/apiClient.ts` exports a pre-configured `AxiosInstance` reading `VITE_API_BASE_URL` (with `VITE_APP_MODE` and `VITE_SUPABASE_URL` detection). Currently no network requests are made.

During Phase 2 and Phase 10 integration:
1. Replace synchronous snapshot reads inside `telemetryService.ts` with typed async requests through `apiClient` (e.g., `GET /alerts`, `GET /employees/{id}/baseline`, `GET /temporal-sequences`, `GET /investigations`, `GET /models/evaluations`).
2. Attach Supabase Auth JWT bearer tokens inside the `apiClient` request interceptor.
3. Introduce TanStack Query or async controller state around `telemetryService` methods while reusing the existing `PageLoadingSkeleton`, `EmptyStatePanel`, and `ErrorStatePanel` components.
