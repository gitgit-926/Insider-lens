# Planned SQL Migrations & RLS Policies (`database/migrations/`)

Ordered SQL migrations will be authored here during Phase 2 prior to deployment against Supabase PostgreSQL.

## Planned Migration Sequence

1. `0001_initial_tables.sql` — Create core tables (`profiles`, `employees`, `activities`, `alerts`, `investigations`, `investigation_notes`, `model_runs`) and indexes on timestamps and `employee_id`.
2. `0002_rls_policies.sql` — Enable Row Level Security (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY`) on every table:
   - Restrict all reads/writes to authenticated SOC analyst sessions (`auth.uid() IS NOT NULL`).
   - Prevent client-side deletion or mutation of raw `activities` and `model_runs` audit rows.
   - Allow analysts to insert `investigation_notes` and update investigation triage status under role checks.
3. `0003_storage_buckets.sql` — Configure private Supabase Storage bucket policies for exported investigation and model evaluation reports.
