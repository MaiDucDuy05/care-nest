'use client';

import { useCallback, useEffect, useState } from 'react';
import { devicesService, type TelemetryPoint } from '@/services/devices.service';

export type TelemetryRange = '24h' | '7d';

const RANGE_MS: Record<TelemetryRange, number> = {
  '24h': 24 * 60 * 60 * 1000,
  '7d': 7 * 24 * 60 * 60 * 1000,
};

export function useTelemetryHistory(deviceId: string, range: TelemetryRange) {
  const [points, setPoints] = useState<TelemetryPoint[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!deviceId) return;
    setIsLoading(true);
    setError(null);
    try {
      const from = new Date(Date.now() - RANGE_MS[range]).toISOString();
      const data = await devicesService.getTelemetryHistory(deviceId, { from, limit: 200 });
      setPoints(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'unknown');
      setPoints([]);
    } finally {
      setIsLoading(false);
    }
  }, [deviceId, range]);

  useEffect(() => {
    load();
  }, [load]);

  return { points, isLoading, error, reload: load };
}
