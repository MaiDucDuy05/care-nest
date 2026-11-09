'use client';

/**
 * useDashboardDevices — loads the current user's own devices and tracks
 * which one is active. Patient-only: caregiver monitoring of other
 * patients lives entirely in /health/patients/[deviceId], a separate page
 * with its own data hook (usePatientMonitor) — this hook never merges in
 * other patients' devices.
 */
import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useRouter } from '@/i18n/routing';
import { devicesService } from '@/services/devices.service';
import { authService } from '@/services/auth.service';
import { getToken } from '@/lib/api-client';
import type { SelectableDevice } from '@/components/health/patient-device-switcher';

export function useDashboardDevices() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedDeviceId = searchParams.get('deviceId');

  const [availableDevices, setAvailableDevices] = useState<SelectableDevice[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const [userId, setUserId] = useState<string>('');
  const [initialVitals, setInitialVitals] = useState<any>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isAuthChecking, setIsAuthChecking] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [deepLinkNotFound, setDeepLinkNotFound] = useState(false);

  const loadVitalsForDevice = useCallback(async (devId: string) => {
    if (!devId) return;
    try {
      const latest = await devicesService.getLatestVitals(devId).catch(() => null);
      if (latest) {
        setInitialVitals({
          deviceId: devId,
          timestamp: latest.timestamp,
          heartRate: latest.heartRate,
          bloodPressureSystolic: latest.bloodPressureSystolic,
          bloodPressureDiastolic: latest.bloodPressureDiastolic,
          spo2: latest.spo2,
          temperature: latest.temperature,
          battery: latest.battery,
          lat: latest.lat,
          lng: latest.lng,
          inGeofence: latest.inGeofence,
          isLive: latest.isLive,
        });
      } else {
        setInitialVitals(null);
      }
    } catch (e) {
      console.warn('Failed to load vitals for device:', devId, e);
      setInitialVitals(null);
    }
  }, []);

  const loadDevices = useCallback(async () => {
    setIsRefreshing(true);
    const token = getToken();
    if (!token) {
      setIsAuthenticated(false);
      setIsAuthChecking(false);
      setIsRefreshing(false);
      router.replace('/auth/login');
      return;
    }

    try {
      const userRes = await authService.me().catch(() => null);
      if (!userRes?.user?.id) {
        setIsAuthenticated(false);
        setIsAuthChecking(false);
        router.replace('/auth/login');
        return;
      }

      setIsAuthenticated(true);
      setIsAuthChecking(false);
      setUserId(userRes.user.id);

      const myDevices = await devicesService.getMyDevices().catch(() => []);
      const deviceList: SelectableDevice[] = [];

      if (Array.isArray(myDevices)) {
        for (const d of myDevices) {
          const devId = d.deviceId || d.id;
          if (devId) {
            deviceList.push({
              id: devId,
              imei: d.deviceId || devId,
              name: d.model || 'Thiết Bị Của Tôi',
              isOwner: true,
              patientId: userRes.user.id,
              patientName: 'Chính tôi',
              lastSeenAt: d.lastSeenAt ? new Date(d.lastSeenAt).toISOString() : null,
              status: d.status,
              isLive: d.isLive,
            });
          }
        }
      }

      setAvailableDevices(deviceList);

      let activeId = selectedDeviceId;
      if (requestedDeviceId && deviceList.some((d) => d.id === requestedDeviceId)) {
        activeId = requestedDeviceId;
        setSelectedDeviceId(activeId);
      } else if (requestedDeviceId && !deviceList.some((d) => d.id === requestedDeviceId)) {
        setDeepLinkNotFound(true);
      }
      if (!activeId || !deviceList.some((d) => d.id === activeId)) {
        activeId = deviceList[0]?.id || '';
        setSelectedDeviceId(activeId);
      }

      if (activeId) {
        await loadVitalsForDevice(activeId);
      } else {
        setInitialVitals(null);
      }
    } catch (err) {
      console.warn('Dashboard devices fetch error:', err);
    } finally {
      setIsRefreshing(false);
    }
  }, [router, selectedDeviceId, loadVitalsForDevice, requestedDeviceId]);

  const selectDevice = useCallback(
    async (deviceId: string) => {
      setSelectedDeviceId(deviceId);
      setIsRefreshing(true);
      await loadVitalsForDevice(deviceId);
      setIsRefreshing(false);
    },
    [loadVitalsForDevice],
  );

  useEffect(() => {
    loadDevices();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Periodic polling every 10 seconds for the active device's vitals & status
  useEffect(() => {
    if (!selectedDeviceId) return;
    const interval = setInterval(() => {
      loadVitalsForDevice(selectedDeviceId);
    }, 10000);
    return () => clearInterval(interval);
  }, [selectedDeviceId, loadVitalsForDevice]);

  return {
    availableDevices,
    selectedDeviceId,
    userId,
    initialVitals,
    isRefreshing,
    isAuthChecking,
    isAuthenticated,
    deepLinkNotFound,
    reload: loadDevices,
    selectDevice,
  };
}
