# Planned Database Schemas (`database/schemas/`)

All schemas below are **planned blueprints** for Phase 2 provisioning in Supabase PostgreSQL.

## Entity Overview

1. **`profiles`**: `id (uuid PK -> auth.users.id)`, `email`, `display_name`, `role`, `created_at`.
2. **`employees`**: `id (text PK, e.g. EMP-1042)`, `name`, `department`, `role`, `primary_workstation`, `clearance_level`, `baseline_summary`, `baseline_deviation_score`, `updated_at`.
3. **`activities`**: `id (text PK, e.g. ACT-50001)`, `employee_id (FK -> employees.id)`, `occurred_at (timestamptz)`, `category`, `action`, `workstation`, `resource`, `outcome`, `baseline_deviation_flag`, `deviation_reason`, `individual_score`, `metadata (jsonb)`.
4. **`alerts`**: `id (text PK, e.g. ALT-2025-0101)`, `employee_id (FK -> employees.id)`, `title`, `category`, `detected_at`, `anomaly_score`, `severity`, `status`, `evidence_activity_ids (text[])`, `explanation_summary`, `model_run_id (FK -> model_runs.id)`.
5. **`investigations`**: `id (text PK, e.g. INV-2025-001)`, `employee_id (FK -> employees.id)`, `title`, `priority`, `status`, `assigned_analyst_id (FK -> profiles.id)`, `alert_ids (text[])`, `resolution_notes`, `created_at`, `updated_at`.
6. **`investigation_notes`**: `id (uuid PK)`, `investigation_id (FK -> investigations.id)`, `author_id (FK -> profiles.id)`, `action_type`, `summary`, `created_at`.
7. **`model_runs`**: `id (uuid PK)`, `model_name`, `paradigm`, `dataset_version`, `precision`, `recall`, `f1_score`, `false_positive_rate`, `precision_at_5`, `precision_at_10`, `confusion_matrix (jsonb)`, `evaluated_at`.
