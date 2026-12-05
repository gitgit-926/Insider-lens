# InsiderLens: Behavior-Aware Insider Threat Detection with Temporal Correlation and Evidence-Grounded Explanations

> **Project Status:** Phase 1 (Frontend SOC Workbench, Authentication Flow, Starter FastAPI Skeleton, and Documentation) is complete using clearly identified demonstration data. Backend persistence, Supabase Authentication/RLS, CERT dataset preprocessing, and Google Colab ML model training are planned for upcoming phases and are not yet implemented.

---

## 1. Project Overview

**InsiderLens** is an academic cybersecurity and machine learning decision-support platform built for Security Operations Centre (SOC) analysts. It combines personalised employee behavioural baselining, bounded-window temporal activity correlation, and evidence-grounded alert explanations to prioritise suspicious behaviour for human investigation without assuming malicious intent.

---

## 2. Problem Statement

Insider threat monitoring suffers from two fundamental challenges:

1. **Legitimate Access Ambiguity:** Employees routinely interact with sensitive repositories, databases, and external communication tools. Population-wide anomaly detectors often misclassify normal role-specific workflows as threats, overwhelming analysts with false positives.
2. **Multi-Step Sequence Blindness:** Insider incidents frequently consist of several individually mild or ordinary events (such as an off-hours login, followed by archive staging, followed by a removable media connection) that only signal risk when correlated over time.

---

## 3. Objectives

1. Model individual employee behavioural baselines across logon, file, removable device, email, and web channels.
2. Detect statistically meaningful deviations from each employee's historical baseline.
3. Correlate sequences of activities within bounded time windows (`1h`, `6h`, `24h`, `72h`).
4. Compare personalised behavioural and temporal models against conventional global anomaly detection (**Isolation Forest**).
5. Present evidence-grounded alerts linked directly to raw activity records and chronological timelines.
6. Support structured analyst investigations while preserving the principle that anomaly detection does not prove malicious intent.

---

## 4. Proposed Solution

InsiderLens separates detection into three complementary layers:

1. **Personalised Baseline Layer:** Evaluates current employee activity against their own 30-day historical norm rather than a generic company-wide average.
2. **Temporal Correlation Layer:** Groups sequences of cross-channel events occurring close together in time so subtle precursor actions reinforce downstream egress indicators.
3. **Evidence-Grounded Triage Layer:** Displays exact source records (`ACT-*`), baseline deltas, and investigation workflows inside a calm, analyst-centric interface.

---

## 5. Main Features

- **Enterprise Authentication Flow (`/login`):** Clean sign-in screen backed by an isolated `authService` abstraction prepared for future Supabase Authentication integration.
- **SOC Dashboard (`/`):** Four summary KPIs, Threat Severity Distribution doughnut chart, Employee Activity Trends line chart, Alert Trends chart, Activity Category Distribution bar chart, Investigation Status visualisation, Recent Security Alerts table, and Recent Activity Timeline.
- **Threat Detection (`/threat-detection`):** Searchable, filterable (severity, status, date range), sortable, and paginated alert queue with slide-over evidence detail inspection.
- **Employee Behaviour (`/employee-behaviour`):** Monitored employee directory, normal baseline vs observed metrics, 24h activity rhythm, 14-day trend line, category distribution chart, related alerts, and event timeline.
- **Temporal Analysis (`/temporal-analysis`):** Time-window, employee, category, and date range filtering with interactive chronological sequences and standalone-vs-correlated score comparison.
- **Investigations (`/investigations`):** End-to-end case workflow (`Open`, `Under Review`, `Resolved`) linking alerts, supporting evidence records, chronological audit logs, analyst notes, and resolution notes.
- **Model Performance (`/model-performance`):** Structured evaluation interface prepared for Precision, Recall, F1-score, FPR, Precision@5, Precision@10, confusion matrix, Precision-Recall curve, and model comparisons (explicitly marked unavailable until training completes).
- **Reports (`/reports`):** Date-scoped summary reports for alerts, employee activity, investigations, and evaluation templates with CSV, Markdown, JSON, and print/PDF export readiness.
- **Settings (`/settings`):** User profile view, theme and table preferences, notification and security toggles, CERT dataset configuration, and future Supabase integration status.

---

## 6. Technology Stack

| Component | Technologies | Implementation Status |
|---|---|---|
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui (Radix UI), Lucide React, Recharts, React Router, Axios | **Implemented (Demonstration Data)** |
| **Backend** | Python, FastAPI, Pydantic | **Starter Skeleton (`/health` + `501` Placeholders)** |
| **Database & Auth** | Supabase PostgreSQL, Supabase Authentication, Supabase Storage, Row Level Security (RLS) | **Planned (Documented in `database/`)** |
| **Machine Learning** | Python, Pandas, NumPy, Scikit-learn, Matplotlib, Joblib (Google Colab) | **Planned (Documented in `ml/`)** |

---

## 7. System Architecture

```text
React + TypeScript Frontend (Vite + Tailwind + Recharts + Axios)
       │
       ├──► AuthService Abstraction  ──► [Future] Supabase Authentication
       └──► TelemetryService         ──► [Future] FastAPI Backend (/api/v1/*)
                                                │
                                                ├──► Supabase PostgreSQL + RLS
                                                ├──► Supabase Storage
                                                └──► Trained ML Artifacts (.joblib)
```

See [docs/architecture/architecture.md](docs/architecture/architecture.md) and [docs/architecture/DEVELOPMENT_ROADMAP.md](docs/architecture/DEVELOPMENT_ROADMAP.md).

---

## 8. Complete Folder Structure

```text
Insider-lens/
├── frontend/                  # React + TypeScript SOC frontend
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/        # Layout, ProtectedRoute, charts/tables, shadcn/ui primitives
│   │   ├── pages/             # Login + 8 core SOC modules
│   │   ├── services/          # authService, apiClient, telemetryService, reportService
│   │   ├── data/              # Centralised demonstration dataset
│   │   ├── hooks/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── context/           # AuthContext & WorkbenchContext
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── tailwind.config.js
├── backend/                   # FastAPI starter foundation
│   ├── app/
│   │   ├── api/               # health.py & HTTP 501 placeholders.py
│   │   ├── core/              # config.py
│   │   ├── models/
│   │   ├── schemas/           # Pydantic v2 domain schemas
│   │   ├── services/
│   │   └── main.py
│   ├── tests/                 # test_health.py
│   ├── requirements.txt
│   └── README.md
├── ml/                        # Offline Google Colab ML workspace (planned)
│   ├── notebooks/
│   ├── preprocessing/
│   ├── training/
│   ├── evaluation/
│   ├── artifacts/
│   └── README.md
├── database/                  # Planned Supabase SQL schema & RLS docs
│   ├── migrations/
│   ├── schemas/
│   └── README.md
├── docs/
│   ├── architecture/
│   ├── research/
│   └── screenshots/
├── .gitignore
├── .env.example
├── LICENSE
└── README.md
```

---

## 9. Planned Machine-Learning Approach

Offline research and model training will be conducted in **Google Colab**:

- **Conventional Baseline:** Population-level **Isolation Forest** (`Scikit-learn`) trained on aggregated feature vectors.
- **Personalised Behavioural Baselines:** Per-employee rolling statistics capturing working-hour distributions, workstation consistency, and channel volume norms.
- **Temporal Activity Correlation:** Sliding-window sequence scoring (`1h`, `6h`, `24h`, `72h`) detecting multi-step activity chains.
- **Evidence-Grounded Explanations:** Mapping contributing deviations and correlated raw events directly to analyst-readable explanations.

---

## 10. Dataset Information

- **Target Dataset:** **CERT Insider Threat Test Dataset** (`r4.2` / `r5.2` / `r6.2`), comprising `logon.csv`, `file.csv`, `device.csv`, `email.csv`, `http.csv`, and `psychometric.csv`.
- **Current Repository State:** No CERT raw datasets are downloaded or bundled. The frontend uses a compact, relationally consistent demonstration dataset aligned with CERT event categories.

---

## 11. Installation & Execution Instructions

### Frontend Execution

```bash
cd frontend
npm install
npm run dev
```

TypeScript verification and production build:

```bash
cd frontend
npm run typecheck
npm run build
```

### Backend Execution (Starter Health & OpenAPI Inspection)

```bash
cd backend
python -m venv .venv
# Activate virtual environment, then:
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Verify `http://localhost:8000/health` (returns service status with `database_connected: false` and `ml_pipeline_ready: false`).

---

## 12. Environment Variable Configuration

Copy `.env.example` to `.env` or `frontend/.env.local` during Phase 2 integration. Never commit real credentials or `SUPABASE_SERVICE_ROLE_KEY` to source control, and never expose server-side secrets in frontend code.

---

## 13. Supabase Integration Roadmap

1. Provision Supabase PostgreSQL tables (`profiles`, `employees`, `activities`, `alerts`, `investigations`, `investigation_notes`, `model_runs`) documented in [database/README.md](database/README.md).
2. Apply Row Level Security (RLS) policies restricting access to authenticated analysts.
3. Connect `frontend/src/services/authService.ts` to Supabase Auth and `backend/app/` to Supabase PostgreSQL/Storage.

---

## 14. Machine-Learning Implementation Roadmap

1. Acquire and explore CERT dataset in `ml/notebooks/`.
2. Implement deterministic UTC preprocessing and temporal window feature engineering in `ml/preprocessing/`.
3. Train Isolation Forest baseline, personalised behavioural models, and temporal sequence models in `ml/training/`.
4. Compute held-out evaluation metrics in `ml/evaluation/` and export `.joblib` artifacts to `ml/artifacts/` for FastAPI integration.

---

## 15. Evaluation Metrics

Models will be evaluated on held-out chronological splits using:
- **Precision**, **Recall**, **F1-Score**
- **False-Positive Rate (FPR)**
- **Precision@5** and **Precision@10**
- **Confusion Matrix** and **Precision-Recall Curves**

See [docs/research/research-methodology.md](docs/research/research-methodology.md).

---

## 16. Project Limitations

1. **Demonstration Frontend Data:** Current UI telemetry is simulated demonstration data until CERT preprocessing and FastAPI endpoints are connected.
2. **Class Imbalance & Synthetic Corpora:** Public benchmark datasets simplify complex real-world enterprise network contexts.
3. **Human Context Required:** Audit logs alone cannot capture out-of-band verbal approvals or approved emergency maintenance without analyst verification.

---

## 17. Future Enhancements

- Live Supabase Auth, PostgreSQL persistence, and RLS enforcement.
- Trained `.joblib` ML inference inside FastAPI with real evaluation reporting.
- Automated PDF report generation and SIEM webhook ingestion connectors.

---

> **Decision-Support Disclaimer:** InsiderLens surfaces statistical behavioural deviations and correlated activity sequences for analyst review. An anomalous score or alert never establishes malicious intent.
