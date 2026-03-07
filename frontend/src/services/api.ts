import axios from 'axios';
import type {
  ContainerInput,
  PredictionResult,
  BatchPredictionResponse,
  HealthResponse,
} from '@/types/container';

const CHUNK_SIZE = 1500; // stay safely below server MAX_BATCH_SIZE=2000

// Requests go through Next.js rewrite → Flask API
const client = axios.create({
  baseURL: '/api/risk',
  headers: { 'Content-Type': 'application/json' },
  timeout: 120_000, // 2 min — large batches can take time via HF fallback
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
  // Split into chunks so we never exceed the server MAX_BATCH_SIZE limit
  const chunks: ContainerInput[][] = [];
  for (let i = 0; i < containers.length; i += CHUNK_SIZE) {
    chunks.push(containers.slice(i, i + CHUNK_SIZE));
  }

  const allPredictions: PredictionResult[] = [];
  for (const chunk of chunks) {
    const { data } = await client.post<BatchPredictionResponse>('/predict/batch', chunk);
    allPredictions.push(...(data.predictions ?? []));
  }

  return {
    status: 'success',
    count: allPredictions.length,
    predictions: allPredictions,
  };
}
