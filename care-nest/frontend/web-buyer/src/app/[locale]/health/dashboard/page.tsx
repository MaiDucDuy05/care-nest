'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { ShieldAlert, RefreshCw, MapPin, Users, Watch } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { VitalsGrid } from '@/components/health/vitals-grid';
import { AlertsList } from '@/components/health/alerts-list';
import { DeviceStatusBar } from '@/components/health/device-status-bar';
import { PatientDeviceSwitcher } from '@/components/health/patient-device-switcher';
import { useRealtimeVitals } from '@/lib/hooks/use-realtime-vitals';
import { useDashboardDevices } from '@/lib/hooks/use-patient-devices';
import { alertsService } from '@/services/alerts.service';
import { getToken } from '@/lib/api-client';
import dynamic from 'next/dynamic';

const LiveDeviceMap = dynamic(
  () => import('@/components/health/live-device-map').then((m) => m.LiveDeviceMap),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[280px] rounded-xl bg-slate-50 flex flex-col items-center justify-center text-slate-400 gap-2 border border-slate-200">
        <RefreshCw size={22} className="animate-spin text-teal-600" />
        <span className="text-xs font-medium">Đang tải bản đồ GPS...</span>
      </div>
    ),
  }
);

export default function DashboardPage() {
  const t = useTranslations('health');
  const {
    availableDevices,
    selectedDeviceId,
    userId,
    initialVitals,
    isRefreshing,
    isAuthChecking,
    isAuthenticated,
    deepLinkNotFound,
    reload,
    selectDevice,
  } = useDashboardDevices();

  const [alerts, setAlerts] = useState<any[]>([]);

  const currentDevice = useMemo(() => {
    return availableDevices.find((d) => d.id === selectedDeviceId) || availableDevices[0] || null;
  }, [availableDevices, selectedDeviceId]);

  const loadAlerts = useCallback(async (subjectId?: string) => {
    if (!subjectId) {
      setAlerts([]);
      return;
    }
    const alertsRes = await alertsService.listAlerts({ subjectId, limit: 10 }).catch(() => null);
    if (alertsRes?.items && Array.isArray(alertsRes.items)) {
      setAlerts(alertsRes.items);
    } else if (Array.isArray(alertsRes)) {
      setAlerts(alertsRes);
    } else {
      setAlerts([]);
    }
  }, []);

  useEffect(() => {
    if (userId) {
      loadAlerts(userId);
    } else {
      setAlerts([]);
    }
  }, [userId, loadAlerts]);

  const handleRefresh = async () => {
    await reload();
    if (userId) await loadAlerts(userId);
  };

  const handleAcknowledgeAlert = async (alertId: string) => {
    try {
      await alertsService.updateStatus(alertId, 'ACKNOWLEDGED');
    } catch (err) {
      console.warn('Failed to acknowledge alert:', err);
    } finally {
      setAlerts((prev) => prev.map((a) => (a.id === alertId ? { ...a, status: 'ACKNOWLEDGED', acknowledged: true } : a)));
    }
  };

  const token = getToken();
  const effectiveDeviceId = currentDevice?.id || '';
  const { vitals, isConnected: isSocketConnected } = useRealtimeVitals({
    deviceId: effectiveDeviceId,
    userId,
    authToken: token || undefined,
    initialVitals,
  });

  const currentVitals = vitals || initialVitals;
  const vitalsData = currentVitals && (currentVitals.heartRate != null || currentVitals.spo2 != null) ? {
    heartRate: currentVitals.heartRate,
    bloodPressureSystolic: currentVitals.bloodPressureSystolic,
    bloodPressureDiastolic: currentVitals.bloodPressureDiastolic,
    spo2: currentVitals.spo2,
    temperature: currentVitals.temperature,
  } : null;

  // Real device online status:
  // 1. If active socket status known (isLive), use it directly for instant connect/disconnect reaction
  // 2. Otherwise fallback to checking if last packet was within 60 seconds
  const isDeviceOnline = useMemo(() => {
    if (!currentDevice) return false;
    const isLive = (vitals as any)?.isLive ?? initialVitals?.isLive ?? currentDevice.isLive;
    if (isLive === false) return false;
    if (isLive === true) return true;
    const ts = vitals?.timestamp || initialVitals?.timestamp || currentDevice.lastSeenAt;
    if (!ts) return false;
    const diffMs = Date.now() - new Date(ts).getTime();
    return diffMs >= 0 && diffMs < 60 * 1000;
  }, [currentDevice, vitals, initialVitals?.isLive, initialVitals?.timestamp]);

  const lastUpdatedText = useMemo(() => {
    const ts = vitals?.timestamp || initialVitals?.timestamp || currentDevice?.lastSeenAt;
    if (!ts) return 'Chưa có tín hiệu';
    const diffMs = Date.now() - new Date(ts).getTime();
    if (diffMs < 0 || diffMs < 60 * 1000) return 'Vừa xong';
    if (diffMs < 60 * 60 * 1000) return `${Math.floor(diffMs / (60 * 1000))} phút trước`;
    if (diffMs < 24 * 60 * 60 * 1000) return `${Math.floor(diffMs / (60 * 60 * 1000))} giờ trước`;
    return new Date(ts).toLocaleDateString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
    });
  }, [vitals?.timestamp, initialVitals?.timestamp, currentDevice?.lastSeenAt]);

  if (isAuthChecking) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="w-12 h-12 rounded-2xl bg-teal-50 border border-teal-200 text-teal-600 flex items-center justify-center mb-3 shadow-xs">
          <RefreshCw size={22} className="animate-spin text-teal-600" />
        </div>
        <p className="text-sm font-medium text-slate-500">Đang kiểm tra thông tin đăng nhập...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 shadow-md p-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 border border-rose-100 flex items-center justify-center mx-auto mb-4">
            <ShieldAlert size={28} />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">Yêu Cầu Đăng Nhập</h2>
          <p className="text-sm text-slate-500 mb-6 leading-relaxed">
            Bạn cần đăng nhập tài khoản để xem thông tin thiết bị và theo dõi chỉ số sinh tồn của người thân.
          </p>
          <Link
            href="/auth/login"
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold text-white bg-teal-600 hover:bg-teal-700 shadow-sm transition-all"
          >
            Đăng Nhập Ngay
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10">

        {deepLinkNotFound && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 text-sm text-amber-800">
            Không tìm thấy thiết bị được yêu cầu, hoặc bạn không còn quyền theo dõi thiết bị này.
          </div>
        )}

        <PatientDeviceSwitcher
          devices={availableDevices}
          currentDevice={currentDevice}
          selectedDeviceId={selectedDeviceId}
          onChange={selectDevice}
        />

        {/* Header bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-teal-50 text-teal-700 border border-teal-200 shadow-xs mb-2">
              <span className={`w-2 h-2 rounded-full ${isSocketConnected ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`}></span>
              {t('realtime')}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {t('title')}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              {currentDevice ? (
                <>
                  Thiết bị: <strong className="font-semibold text-slate-800">{currentDevice.name}</strong> (IMEI: <span className="font-mono text-slate-600">{currentDevice.imei}</span>)
                </>
              ) : (
                <>
                  Chưa kết nối thiết bị giám sát —{' '}
                  <Link href="/activation" className="text-teal-600 hover:text-teal-700 font-semibold underline underline-offset-2">
                    Kích hoạt thiết bị thật ngay
                  </Link>
                </>
              )}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/health/caregivers"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 shadow-xs transition-all"
            >
              <Users size={16} /> Mời Người Chăm Sóc
            </Link>
            <button
              id="dashboard-refresh-btn"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 shadow-sm hover:shadow transition-all duration-150 disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw size={16} className={isRefreshing ? 'animate-spin text-teal-600' : 'text-slate-500'} /> {t('refresh')}
            </button>
            <button
              id="dashboard-sos-call-btn"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm text-white bg-rose-600 hover:bg-rose-700 shadow-sm hover:shadow-md transition-all duration-150 cursor-pointer"
            >
              <ShieldAlert size={16} /> {t('sosCall')}
            </button>
          </div>
        </div>

        {availableDevices.length === 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center flex-shrink-0">
                <Watch size={20} />
              </div>
              <div>
                <div className="font-bold text-sm text-amber-900">Tài khoản của bạn chưa có thiết bị giám sát nào</div>
                <div className="text-xs text-amber-700 mt-0.5">Vui lòng kích hoạt thiết bị IoT mới hoặc nhờ người thân gửi lời mời theo dõi sức khỏe.</div>
              </div>
            </div>
            <Link
              href="/activation"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white shadow-xs transition-colors whitespace-nowrap"
            >
              Kích Hoạt Thiết Bị Ngay
            </Link>
          </div>
        )}

        <DeviceStatusBar
          imei={currentDevice?.imei ?? '--'}
          model={currentDevice?.name ?? 'Thiết bị'}
          battery={currentVitals?.battery ?? null}
          isConnected={isDeviceOnline}
          lastUpdated={lastUpdatedText}
          inGeofence={currentVitals?.inGeofence ?? (isDeviceOnline ? 'Nhà riêng' : 'Chưa xác định')}
        />

        <VitalsGrid vitals={vitalsData} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-8">
          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5 font-bold text-base text-slate-900">
                <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center">
                  <RefreshCw size={16} />
                </div>
                <span>{t('alerts.title')}</span>
              </div>
              <span className="text-xs font-medium text-slate-500 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200/60">
                {t('alerts.today')}
              </span>
            </div>
            <AlertsList alerts={alerts} onAcknowledge={handleAcknowledgeAlert} />
          </div>

          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5 font-bold text-base text-slate-900">
                <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center">
                  <MapPin size={16} />
                </div>
                <span>{t('device.location')}</span>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                {vitals?.inGeofence || 'Vùng an toàn (Nhà)'}
              </span>
            </div>

            <LiveDeviceMap
              lat={vitals?.lat ?? initialVitals?.lat ?? 21.0381}
              lng={vitals?.lng ?? initialVitals?.lng ?? 105.8234}
              deviceName={currentDevice?.name ?? 'Thiết Bị CareNest'}
              locationName={vitals?.inGeofence || 'Nhà riêng'}
              inGeofence={vitals?.inGeofence ?? initialVitals?.inGeofence ?? 'Vùng an toàn (Nhà)'}
              isConnected={isDeviceOnline}
              height="280px"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
