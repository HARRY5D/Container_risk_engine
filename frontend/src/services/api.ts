import axios from 'axios';
import type {
  ContainerInput,
  PredictionResult,
  BatchPredictionResponse,
  HealthResponse,
} from '@/types/container';

// Requests go through Next.js rewrite → Flask API
const client = axios.create({
  baseURL: '/api/risk',
  headers: { 'Content-Type': 'application/json' },
  timeout: 30_000,
});

export async function getHealth(): Promise<HealthResponse> {
  const { data } = await client.get<HealthResponse>('/health');
  return data;
}

export async function predictContainer(payload: ContainerInput): Promise<PredictionResult> {
  const { data } = await client.post<PredictionResult>('/predict', payload);
  return data;
}

export async function predictBatch(
  containers: ContainerInput[]
): Promise<BatchPredictionResponse> {
  const { data } = await client.post<BatchPredictionResponse>('/predict/batch', containers);
  return data;
}
