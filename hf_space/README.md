---
title: SmartContainer Risk Engine API
emoji: 🚢
colorFrom: red
colorTo: blue
sdk: docker
pinned: false
short_description: Flask REST API for container customs risk scoring (XGBoost + LightGBM ensemble)
---

# SmartContainer Risk Engine API

Flask REST API serving an XGBoost + LightGBM ensemble model that scores containerized shipments for customs risk (0–100 scale).

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Health check + model info |
| POST | `/api/predict` | Single container risk score |
| POST | `/api/predict/batch` | Batch prediction (JSON array) |

## Example Request

```bash
curl -X POST https://<your-space>.hf.space/api/predict \
  -H "Content-Type: application/json" \
  -d '{
    "Container_ID": "C001",
    "Declaration_Date (YYYY-MM-DD)": "2024-03-01",
    "Declaration_Time": "02:30:00",
    "HS_Code": "8471300000",
    "Declared_Value": 150000,
    "Declared_Weight": 500,
    "Measured_Weight": 850,
    "Dwell_Time_Hours": 120,
    "Trade_Regime (Import / Export / Transit)": "Import",
    "Origin_Country": "CN",
    "Destination_Country": "IN",
    "Destination_Port": "INMUN",
    "Shipping_Line": "COSCO",
    "Importer_ID": "IMP_NEW_001",
    "Exporter_ID": "EXP_NEW_001"
  }'
```

## Example Response

```json
{
  "Container_ID": "C001",
  "Risk_Score": 87.42,
  "Risk_Level": "Critical",
  "Model_Probability": 0.9123,
  "Explanation_Summary": "Risk factors: high weight discrepancy of 350.0 kg (ratio=0.70); excessive dwell time (120 hours); rare importer with few historical records.",
  "status": "success"
}
```
