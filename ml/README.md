# InsiderLens Machine Learning Foundation (Planned)

This directory contains the structured workspace for offline ML research and model development on the **CERT Insider Threat Test Dataset**, executed primarily via **Google Colab**.

> **Current Status:** No CERT dataset files have been downloaded, no models have been trained, and no synthetic model artifacts exist.

## Planned Responsibilities by Subdirectory

| Subdirectory | Planned Responsibilities |
|---|---|
| `notebooks/` | Dataset exploration (EDA), scenario inspection, and Colab experiment notebooks |
| `preprocessing/` | Data preprocessing, UTC timestamp alignment, static & behavioural feature engineering, temporal feature engineering |
| `training/` | Isolation Forest baseline training, personalised behavioural baseline calibration, temporal sequence scoring |
| `evaluation/` | Precision, Recall, F1-score, False-Positive Rate, Precision@5, Precision@10, confusion matrix & PR curves |
| `artifacts/` | Serialized `.joblib` scalers, encoders, and trained models exported from Colab for FastAPI inference |
