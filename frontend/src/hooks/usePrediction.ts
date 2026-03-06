'use client';
import { useMutation } from '@tanstack/react-query';
import { predictContainer, predictBatch } from '@/services/api';
import type { ContainerInput } from '@/types/container';

export function usePrediction() {
  return useMutation({
    mutationFn: (payload: ContainerInput) => predictContainer(payload),
  });
}

export function useBatchPrediction() {
  return useMutation({
    mutationFn: (containers: ContainerInput[]) => predictBatch(containers),
  });
}
