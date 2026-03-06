// ── Raw input sent to the API ─────────────────────────────────────────────
export interface ContainerInput {
  Container_ID: string;
  Declaration_Date: string;      // YYYY-MM-DD
  Declaration_Time: string;      // HH:MM:SS
  Trade_Regime: string;
  Origin_Country: string;
  Destination_Country: string;
  Destination_Port: string;
  HS_Code: string;
  Importer_ID: string;
  Exporter_ID: string;
  Declared_Value: number;
  Declared_Weight: number;
  Measured_Weight: number;
  Shipping_Line: string;
  Dwell_Time_Hours: number;
}

// ── Single prediction result ──────────────────────────────────────────────
export interface PredictionResult {
  Container_ID: string;
  Risk_Score: number;
  Risk_Level: 'Critical' | 'Low Risk';
  Model_Probability: number;
  Explanation_Summary: string;
  Dwell_Time_Hours: number;
  Weight_Discrepancy_Ratio: number;
  Anomaly_Score: number;
  Risk_Flag_Count: number;
  status: 'success' | 'error';
  message?: string;
}

// ── Batch response wrapper ────────────────────────────────────────────────
export interface BatchPredictionResponse {
  status: string;
  count: number;
  predictions: PredictionResult[];
}

// ── Health endpoint ───────────────────────────────────────────────────────
export interface HealthResponse {
  status: string;
  model: string;
  features: number;
  critical_threshold: number;
  prob_threshold: number;
}

// ── Dashboard aggregates (derived client-side from batch results) ─────────
export interface DashboardStats {
  total: number;
  critical: number;
  lowRisk: number;
  avgScore: number;
  above90: number;
  above80: number;
}
