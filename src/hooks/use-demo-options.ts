'use client';

import { useQuery } from '@tanstack/react-query';

import { GetDemoOptionsApi } from '@/services/demo/api';

export function useDemoOptions() {
  return useQuery({
    queryKey: ['demo-options'],
    queryFn: () => GetDemoOptionsApi(),
    staleTime: 5 * 60_000,
  });
}
