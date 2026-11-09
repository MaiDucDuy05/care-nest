'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import { ChevronLeft, RefreshCw, Battery, HeartHandshake, AlertTriangle, MapPin } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { VitalsGrid } from '@/components/health/vitals-grid';
import { AlertsList } from '@/components/health/alerts-list';
import { VitalsHistoryChart } from '@/components/health/vitals-history-chart';
import { usePatientMonitor } from '@/lib/hooks/use-patient-monitor';
import { useTelemetryHistory, type TelemetryRange } from '@/lib/hooks/use-telemetry-history';

const GeofenceMap = dynamic(
  () => import('@/components/geofence/geofence-map').then((m) => m.GeofenceMap),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[360px] rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 text-xs">
        Đang tải bản đồ...
      </div>
    ),
  },
);

const RELATIONSHIP_LABEL: Record<string, string> = {
  FAMILY: 'Gia đình',
  NURSE: 'Điều dưỡng',
  DOCTOR: 'Bác sĩ',
  OTHER: 'Khác',
};

export default function PatientMonitorPage() {
  const params = useParams();
  const deviceId = String(params.deviceId || '');
  const { patient, device, liveVitals, geofences, alerts, notFound, isLoading, isRefreshing, reload, acknowledgeAlert } =
    usePatientMonitor(deviceId);
  const [range, setRange] = useState<TelemetryRange>('24h');
  const { points, isLoading: historyLoading } = useTelemetryHistory(deviceId, range);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-slate-400">
        <RefreshCw size={22} className="animate-spin" />
      </div>
    );
  }

  if (notFound || !patient || !device) {
    return (
      <div className="max-w-xl mx-auto px-4 pt-16 text-center">
        <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle size={26} />
        </div>
        <h2 className="text-lg font-bold text-slate-900 mb-2">Không tìm thấy thiết bị này</h2>
        <p className="text-sm text-slate-500 mb-6">
          Thiết bị không tồn tại, hoặc bạn không còn quyền theo dõi bệnh nhân này.
        </p>
        <Link href="/health/patients" className="text-indigo-600 font-semibold text-sm hover:underline">
          ← Quay lại Bệnh Nhân Của Tôi
        </Link>
      </div>
    );
  }

  const canViewHealth = device.permissions?.viewHealth !== false;
  const canReceiveAlerts = device.permissions?.receiveAlerts !== false;
  const vitalsData = liveVitals
    ? {
        heartRate: liveVitals.heartRate,
        bloodPressureSystolic: liveVitals.bloodPressureSystolic,
        bloodPressureDiastolic: liveVitals.bloodPressureDiastolic,
        spo2: liveVitals.spo2,
        temperature: liveVitals.temperature,
      }
    : null;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 pb-20">
      <Link href="/health/patients" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-700 mb-4">
        <ChevronLeft size={16} /> Bệnh Nhân Của Tôi
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-lg flex-shrink-0">
            {patient.fullName.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">{patient.fullName}</h1>
            <p className="text-sm text-slate-500 flex items-center gap-1.5">
              <HeartHandshake size={13} /> {RELATIONSHIP_LABEL[patient.relationship] || patient.relationship}
              {typeof device.lastBattery === 'number' && (
                <>
                  <span>·</span>
                  <Battery size={13} /> {device.lastBattery}%
                </>
              )}
            </p>
          </div>
        </div>
        <button
          onClick={reload}
          disabled={isRefreshing}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 shadow-xs disabled:opacity-60"
        >
          <RefreshCw size={15} className={isRefreshing ? 'animate-spin text-indigo-600' : 'text-slate-500'} /> Làm mới
        </button>
      </div>

      {!canViewHealth && !canReceiveAlerts && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 text-sm text-amber-800">
          Bạn chưa được cấp quyền xem sinh hiệu hoặc nhận cảnh báo cho bệnh nhân này.
        </div>
      )}

      {canViewHealth && <VitalsGrid vitals={vitalsData} />}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5 font-bold text-base text-slate-900">
              <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
                <AlertTriangle size={16} />
              </div>
              <span>Cảnh Báo</span>
            </div>
          </div>
          {canReceiveAlerts ? (
            <AlertsList alerts={alerts} onAcknowledge={acknowledgeAlert} />
          ) : (
            <p className="text-sm text-slate-400 text-center py-6">Bạn không có quyền xem cảnh báo của bệnh nhân này.</p>
          )}
        </div>

        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5 font-bold text-base text-slate-900">
              <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center">
                <MapPin size={16} />
              </div>
              <span>Vị Trí & Vùng An Toàn</span>
            </div>
            {liveVitals && liveVitals.lat != null && liveVitals.lng != null && (
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                  liveVitals.inGeofence?.toLowerCase().includes('ngoài')
                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    liveVitals.inGeofence?.toLowerCase().includes('ngoài')
                      ? 'bg-rose-500 animate-ping'
                      : 'bg-emerald-500 animate-pulse'
                  }`}
                />
                {liveVitals.inGeofence || 'Đang giám sát'}
              </span>
            )}
          </div>
          {canViewHealth ? (
            <GeofenceMap
              geofences={geofences}
              devicePosition={
                liveVitals && liveVitals.lat != null && liveVitals.lng != null
                  ? {
                      lat: Number(liveVitals.lat),
                      lng: Number(liveVitals.lng),
                      name: patient.fullName || device.model || 'Bệnh nhân',
                      inGeofence: liveVitals.inGeofence,
                    }
                  : null
              }
              height="360px"
              editable={false}
            />
          ) : (
            <p className="text-sm text-slate-400 text-center py-6">Bạn không có quyền xem vị trí của bệnh nhân này.</p>
          )}
        </div>
      </div>

      {canViewHealth && (
        <div className="mt-6">
          <VitalsHistoryChart points={points} isLoading={historyLoading} range={range} onRangeChange={setRange} />
        </div>
      )}
    </div>
  );
}
