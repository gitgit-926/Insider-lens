# InsiderLens Development Roadmap

This document outlines the 11-phase academic and engineering progression for **InsiderLens: Behavior-Aware Insider Threat Detection with Temporal Correlation and Evidence-Grounded Explanations**.

---

## Phase 1: Frontend Development and Finalisation *(Current Phase — Completed)*
- Establish complete repository layout (`frontend/`, `backend/`, `ml/`, `database/`, `docs/`).
- Implement all eight SOC workbench views in React, TypeScript, Tailwind CSS, shadcn/ui, and Recharts.
- Build a unified, relationally consistent CERT-aligned demonstration data layer with explicit non-accusatory framing and zero fabricated ML metrics.
- Prepare Axios client configuration (`VITE_API_BASE_URL`) and strict TypeScript domain interfaces.

## Phase 2: Backend Development Using FastAPI
- Design Supabase PostgreSQL schemas, ordered migrations (`database/migrations/`), and Row Level Security (RLS) policies.
- Implement FastAPI service modules (`backend/app/api/`, `schemas/`, `services/`, `core/`) with Pydantic validation and Supabase Auth JWT verification.
- Add pytest integration and contract tests (`backend/tests/`).

## Phase 3: CERT Dataset Acquisition and Exploration
- Acquire the CERT Insider Threat Test Dataset (`r4.2` / `r5.2` / `r6.2`) in an offline/Colab research environment.
- Perform exploratory data analysis (EDA) in `ml/notebooks/` examining event volume distributions, role archetypes, class imbalance, and ground-truth scenario timelines.

## Phase 4: Data Preprocessing and Feature Engineering
- Implement deterministic parsing and UTC normalization pipelines in `ml/preprocessing/` across `logon`, `file`, `device`, `email`, and `http` logs.
- Engineer temporal aggregations (hourly/daily activity windows, after-hours indicators, unique destination counts, removable media deltas).

## Phase 5: ML Baseline Development Using Isolation Forest
- Train a conventional population-level **Isolation Forest** anomaly detection baseline in Google Colab.
- Establish initial benchmark measurements and document global-threshold false-positive patterns on legitimate high-volume roles.

## Phase 6: Personalised Behavioural Baselines
- Construct per-employee rolling behavioural baselines (normal working hours, typical workstation/directory access, rolling z-scores / quantile bounds).
- Quantify deviation scores relative to each employee's own history rather than global population averages.

## Phase 7: Temporal Activity Correlation
- Design and implement bounded time-window correlation (`1h`, `6h`, `24h`, `72h`) linking multi-channel deviations into composite sequence risk scores.
- Evaluate amplification of weak/moderate individual events when clustered temporally versus isolated benign fluctuations.

## Phase 8: Model Evaluation and Comparison
- Benchmark all models rigorously on held-out chronological splits using Precision, Recall, F1-score, False-Positive Rate (FPR), Precision@5, Precision@10, and confusion matrices.
- Incorporate supervised comparisons (**Random Forest** and/or **XGBoost**) where labelled CERT data supports fair evaluation.
- Export verified evaluation artifacts into `ml/evaluation/`.

## Phase 9: Evidence-Grounded Explanations
- Map model feature contributions and sequence events directly to human-readable analyst explanations citing exact timestamps, hosts, resources, and personal baseline comparisons.
- Validate non-accusatory explanation templates for SOC decision-support use.

## Phase 10: Backend and ML Integration
- Export trained preprocessing pipelines and model artifacts (`.joblib`) to `ml/artifacts/`.
- Load artifacts inside FastAPI inference services, populate Supabase PostgreSQL tables, and switch frontend `telemetryService` calls from local demo snapshots to live Axios API requests.
- Populate the Model Performance and Reports pages with genuine recorded evaluation outputs.

## Phase 11: Testing and Deployment
- Execute end-to-end verification across frontend UI workflows, FastAPI endpoints, RLS security rules, and inference latency.
- Deploy frontend to Vercel, FastAPI backend to Render, and database/auth/storage to Supabase.
- Finalise academic screenshots (`docs/screenshots/`), evaluation report write-ups (`docs/research/`), and presentation materials.
