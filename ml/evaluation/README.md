# Model Evaluation (`ml/evaluation/`)

Planned responsibilities for this directory:

- **Classification & Triage Metrics:** Compute Precision, Recall, F1-score, False-Positive Rate (FPR), Precision@5, and Precision@10 on strictly held-out chronological splits.
- **Visual & Diagnostic Outputs:** Generate confusion matrices, Precision-Recall curves, and false-positive case reviews comparing global Isolation Forest against personalised behavioural and temporal models.
- **Structured Exports:** Save verified evaluation reports for ingestion into FastAPI and the InsiderLens Model Performance page.
