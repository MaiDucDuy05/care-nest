'use client';

/**
 * useDashboardDevices — loads the current user's own devices plus any
 * patient devices shared with them via an accepted Caregiver link, merges
 * them into one selectable list, and tracks which one is active.
 */
import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useRouter } from '@/i18n/routing';
import { devicesService } from '@/services/devices.service';
import { caregiversService } from '@/services/caregivers.service';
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
        });
      }
    } catch (e) {
      console.warn('Failed to load vitals for device:', devId, e);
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

      const [myDevices, patientGroups] = await Promise.all([
        devicesService.getMyDevices().catch(() => []),
        caregiversService.getPatients().catch(() => []),
      ]);

      const deviceList: SelectableDevice[] = [];

      if (Array.isArray(myDevices)) {
        for (const d of myDevices) {
          const devId = d.deviceId || d.id;
          if (devId) {
            deviceList.push({
              id: devId,
              imei: d.imei || devId,
              name: d.model || 'Thiết Bị Của Tôi',
              isOwner: true,
              patientId: userRes.user.id,
              patientName: 'Chính tôi',
            });
          }
        }
      }

      if (Array.isArray(patientGroups)) {
        for (const p of patientGroups) {
          for (const d of p.devices || []) {
            const devId = d.deviceId || d.id;
            if (devId && !deviceList.some((item) => item.id === devId)) {
              deviceList.push({
                id: devId,
                imei: d.imei || devId,
                name: d.model || 'Thiết Bị Giám Sát',
                isOwner: false,
                patientId: p.patientId,
                patientName: p.fullName || p.email,
                patientPhone: p.phone,
                relationship: p.relationship,
                permissions: p.permissions,
              });
            }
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
  }, [router, selectedDeviceId, loadVitalsForDevice]);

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
