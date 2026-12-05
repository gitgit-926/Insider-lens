# Preprocessing & Feature Engineering (`ml/preprocessing/`)

Planned responsibilities for this directory:

- **Data Preprocessing:** Normalize timestamps to UTC, deduplicate malformed rows, map workstation/device identifiers, and preserve strict chronological train/test splits without future leakage.
- **Feature Engineering:** Compute per-event and daily behavioural aggregates across logon, file, removable media, email, and HTTP channels.
- **Temporal Feature Engineering:** Construct bounded sliding-window features (`1h`, `6h`, `24h`, `72h`) capturing sequence ordering, inter-event time deltas, and cross-channel combinations (e.g., off-hours login followed by bulk file read and removable device mount).
