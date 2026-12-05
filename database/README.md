# InsiderLens Database Foundation (Planned — Supabase PostgreSQL)

This directory documents the planned relational schema, SQL migrations, and Row Level Security (RLS) architecture for **Supabase PostgreSQL**.

> **Current Status:** These tables have NOT yet been provisioned in Supabase. No database credentials or connection strings are stored in this repository.

## Planned Core Tables

| Table | Purpose |
|---|---|
| `profiles` | Authenticated SOC analyst profiles, display metadata, and RBAC roles linked to `auth.users` |
| `employees` | Monitored employee directory, department/role metadata, workstation assignment, and baseline summaries |
| `activities` | Normalized CERT-aligned audit telemetry events (`logon`, `file`, `device`, `email`, `http`) |
| `alerts` | Detected behavioural anomalies, composite risk scores, evidence activity IDs, and grounded explanations |
| `investigations` | Analyst case records tracking priority, status (`Open`, `Under Review`, `Resolved`), assignments, and resolution notes |
| `investigation_notes` | Append-only analyst notes and status transition history tied to each investigation |
| `model_runs` | Metadata and verified evaluation metrics (`precision`, `recall`, `f1`, `fpr`, `precision@5`, `precision@10`) from ML runs |

## Directory Structure

- [schemas/README.md](schemas/README.md): Detailed planned column contracts and entity relationships.
- [migrations/README.md](migrations/README.md): Planned migration ordering and Row Level Security (RLS) policy design.
