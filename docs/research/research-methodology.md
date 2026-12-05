# InsiderLens Research Methodology

## 1. Research Objective & Motivation

Organisational insiders hold legitimate credentials and workstation access. Conventional anomaly-detection pipelines evaluate activity vectors against global population thresholds, causing elevated false positives on legitimate specialist roles (e.g., database administrators performing off-hours maintenance) while overlooking multi-step sequences composed of individually subtle actions.

InsiderLens investigates whether combining **employee-specific behavioural baselines** with **bounded-window temporal correlation** improves detection prioritisation (`Precision@K`) and lowers false-positive analyst burden (`FPR`) compared to global **Isolation Forest** baselines, while attaching **evidence-grounded explanations** to every alert.

---

## 2. Dataset & Experimental Protocol (Planned)

- **Benchmark Dataset:** CERT Insider Threat Test Dataset (`r4.2` / `r5.2` / `r6.2`), encompassing logon/logoff, file access, removable USB device, email, HTTP, and organisational role logs.
- **Temporal Hygiene:** All training, baseline calibration, and test evaluations will follow strict chronological splitting to prevent temporal data leakage.
- **Non-Accusatory Framing:** Every analytical output is treated strictly as an investigative signal rather than an automated attribution of malicious intent.

---

## 3. Planned Comparative Baselines

1. **Isolation Forest (Global Baseline):** Unsupervised anomaly scoring on daily/hourly population feature vectors.
2. **Personalised Employee Behavioural Baseline:** Per-user rolling reference distributions measuring deviations relative to individual history (normal working hours, typical resource shares, historical device/email frequencies).
3. **Temporal Activity Correlation Model:** Multi-event sequence aggregation across bounded windows (`1h`, `6h`, `24h`, `72h`) capturing escalation across channels (e.g., off-hours authentication → bulk directory read → removable media mount).

---

## 4. Evaluation Metrics

To evaluate performance under severe class imbalance and realistic SOC triage constraints, experiments will report:

- **Precision, Recall, and F1-Score**
- **False-Positive Rate (FPR)**
- **Precision@5 and Precision@10** (measuring ranking precision in the top analyst triage queue)
- **Confusion Matrix & Precision-Recall Curves**

*Note: All training and empirical evaluations are scheduled for offline execution in Google Colab; no experimental metrics are reported prior to running those experiments.*
