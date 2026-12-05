# Model Training Pipelines (`ml/training/`)

Planned responsibilities for this directory:

- **Isolation Forest Training:** Build a conventional global anomaly-detection baseline using Scikit-learn `IsolationForest` on aggregated organisational feature vectors.
- **Personalized Behavioural Baselines:** Construct per-employee rolling reference distributions (typical logon intervals, normal directory scope, baseline file/email/device rates) and compute individualised deviation scores.
- **Temporal Sequence Models:** Combine personal deviations across bounded time windows to identify correlated risk sequences, plus optional supervised comparisons (Random Forest / XGBoost) where ground-truth labels permit.
