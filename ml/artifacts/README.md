# Serialized Model Artifacts (`ml/artifacts/`)

Planned responsibilities for this directory:

- Store reproducible `.joblib` model binaries, feature scalers, and baseline lookup tables exported from Google Colab training runs.
- Keep large binary artifacts excluded from Git via `.gitignore` (preserving only `.gitkeep` and this README in version control).
- No trained artifacts exist yet in Phase 1.
