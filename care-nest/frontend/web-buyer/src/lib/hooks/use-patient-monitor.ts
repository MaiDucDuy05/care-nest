'use client';

/**
 * usePatientMonitor — loads everything the caregiver monitoring page needs
 * for ONE patient device: who the patient is, permissions, latest vitals
 * (incl. GPS), and open alerts. Entirely separate from the patient's own
 * useDashboardDevices hook — no shared state with the patient UI.
 */
import { useCallback, useEffect, useState } from 'react';
import { caregiversService, type PatientWithDevices, type PatientDevice } from '@/services/caregivers.service';
import { devicesService } from '@/services/devices.service';
import { alertsService } from '@/services/alerts.service';

export function usePatientMonitor(deviceId: string) {
  const [patient, setPatient] = useState<PatientWithDevices | null>(null);
  const [device, setDevice] = useState<PatientDevice | null>(null);
  const [liveVitals, setLiveVitals] = useState<any>(null);
  const [geofences, setGeofences] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [notFound, setNotFound] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const load = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const patients = await caregiversService.getPatients();
      let foundPatient: PatientWithDevices | null = null;
      let foundDevice: PatientDevice | null = null;
      for (const p of patients) {
        const d = p.devices.find((dev) => dev.id === deviceId);
        if (d) {
          foundPatient = p;
          foundDevice = d;
          break;
        }
      }

      if (!foundPatient || !foundDevice) {
        setNotFound(true);
        setPatient(null);
        setDevice(null);
        return;
      }

      setNotFound(false);
      setPatient(foundPatient);
      setDevice(foundDevice);

      const tasks: Promise<void>[] = [];

      if (foundDevice.permissions?.viewHealth !== false) {
        tasks.push(
          devicesService
            .getLatestVitals(deviceId)
            .then((v) => setLiveVitals(v))
            .catch(() => setLiveVitals(null)),
        );
        tasks.push(
          devicesService
            .getGeofences(foundPatient.patientId)
            .then((gfs) => setGeofences(gfs))
            .catch(() => setGeofences([])),
        );
      }

      if (foundDevice.permissions?.receiveAlerts !== false) {
        tasks.push(
          alertsService
            .listAlerts({ subjectId: foundPatient.patientId, limit: 10 })
            .then((res: any) => {
              const items = Array.isArray(res?.items) ? res.items : Array.isArray(res) ? res : [];
              setAlerts(items);
            })
            .catch(() => setAlerts([])),
        );
      } else {
        setAlerts([]);
      }

      await Promise.all(tasks);
    } catch {
      setNotFound(true);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [deviceId]);

  useEffect(() => {
    load();
    const timer = setInterval(() => {
      load();
    }, 4000);
    return () => clearInterval(timer);
  }, [load]);

  const acknowledgeAlert = useCallback(async (alertId: string) => {
    try {
      await alertsService.updateStatus(alertId, 'ACKNOWLEDGED');
    } catch {
      /* best-effort */
    } finally {
      setAlerts((prev) => prev.map((a) => (a.id === alertId ? { ...a, status: 'ACKNOWLEDGED', acknowledged: true } : a)));
    }
  }, []);

  return { patient, device, liveVitals, geofences, alerts, notFound, isLoading, isRefreshing, reload: load, acknowledgeAlert };
}
