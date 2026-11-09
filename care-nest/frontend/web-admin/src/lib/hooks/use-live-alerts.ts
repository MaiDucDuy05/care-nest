'use client';

import { useEffect, useState, useCallback } from 'react';
import { connectAlertFeed, disconnectSocket } from '@/lib/socket-client';
import { apiClient, type AlertAdmin } from '@/lib/api-client';

export function useLiveAlerts(token: string) {
  const [alerts, setAlerts] = useState<AlertAdmin[]>([]);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load initial alerts from REST API
  useEffect(() => {
    if (!token) return;
    let cancelled = false;

    apiClient.alerts
      .list({ limit: 100 }, token)
      .then((res) => {
        if (!cancelled && res?.data) {
          setAlerts(res.data);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          console.warn('Failed to load initial alerts:', err);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  // Connect socket for real-time updates
  useEffect(() => {
    if (!token) return;
    const socket = connectAlertFeed(token);

    if (socket.connected) {
      setConnected(true);
    }

    const onConnect = () => {
      setConnected(true);
      setError(null);
    };

    const onDisconnect = () => {
      setConnected(false);
    };

    const onConnectError = (e: Error) => {
      setConnected(false);
      setError(e.message);
    };

    const handleIncomingAlert = (rawAlert: any) => {
      const a: AlertAdmin = {
        id: rawAlert.id,
        type: rawAlert.type,
        severity: rawAlert.severity,
        message:
          rawAlert.message ||
          rawAlert.payload?.reason ||
          rawAlert.payload?.metric ||
          `Cảnh báo ${rawAlert.type}`,
        source: rawAlert.deviceId ? `Thiết bị ${rawAlert.deviceId.slice(0, 8)}` : 'Hệ thống',
        deviceId: rawAlert.deviceId,
        userId: rawAlert.userId || rawAlert.subjectId,
        userName:
          rawAlert.userName ||
          `Bệnh nhân (${(rawAlert.subjectId || rawAlert.userId || 'IoT').slice(0, 8)})`,
        status: rawAlert.status === 'OPEN' ? 'PENDING' : rawAlert.status || 'PENDING',
        createdAt:
          rawAlert.createdAt ||
          (rawAlert.receivedAt
            ? new Date(rawAlert.receivedAt).toISOString()
            : new Date().toISOString()),
      };

      setAlerts((prev) => [a, ...prev.filter((item) => item.id !== a.id)].slice(0, 200));
    };

    const handleAck = ({ id }: { id: string }) => {
      setAlerts((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: 'ACKNOWLEDGED' as const } : a)),
      );
    };

    const handleResolve = ({ id }: { id: string }) => {
      setAlerts((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: 'RESOLVED' as const } : a)),
      );
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('connect_error', onConnectError);
    socket.on('alert:new', handleIncomingAlert);
    socket.on('alert', handleIncomingAlert);
    socket.on('alert:ack', handleAck);
    socket.on('alert:resolve', handleResolve);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('connect_error', onConnectError);
      socket.off('alert:new', handleIncomingAlert);
      socket.off('alert', handleIncomingAlert);
      socket.off('alert:ack', handleAck);
      socket.off('alert:resolve', handleResolve);
      disconnectSocket();
    };
  }, [token]);

  const ack = useCallback((alertId: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, status: 'ACKNOWLEDGED' as const } : a)),
    );
  }, []);

  const resolve = useCallback((alertId: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, status: 'RESOLVED' as const } : a)),
    );
  }, []);

  return { alerts, connected, error, ack, resolve };
}
