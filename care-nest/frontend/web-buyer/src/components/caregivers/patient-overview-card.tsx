'use client';

import { Heart, Battery, AlertTriangle, ChevronRight, HeartHandshake } from 'lucide-react';
import { Link } from '@/i18n/routing';
import type { PatientWithDevices } from '@/services/caregivers.service';

const RELATIONSHIP_LABEL: Record<string, string> = {
  FAMILY: 'Gia đình',
  NURSE: 'Điều dưỡng',
  DOCTOR: 'Bác sĩ',
  OTHER: 'Khác',
};

interface PatientOverviewCardProps {
  patient: PatientWithDevices;
}

export function PatientOverviewCard({ patient }: PatientOverviewCardProps) {
  const primaryDevice = patient.devices[0];
  const isOnline = !!primaryDevice?.online;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col gap-3 hover:shadow-md transition-shadow">
      <div className="flex items-center gap-3">
        <div className="relative w-11 h-11 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold flex-shrink-0">
          {patient.fullName.charAt(0).toUpperCase()}
          <span
            className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white ${
              isOnline ? 'bg-emerald-500' : 'bg-slate-300'
            }`}
            title={isOnline ? 'Thiết bị đang trực tuyến' : 'Thiết bị ngoại tuyến'}
          />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-slate-900 text-sm truncate">{patient.fullName}</p>
          <p className="text-xs text-slate-500 flex items-center gap-1">
            <HeartHandshake size={11} /> {RELATIONSHIP_LABEL[patient.relationship] || patient.relationship}
          </p>
        </div>
        {patient.openAlertCount !== null && patient.openAlertCount > 0 && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-xs font-bold flex-shrink-0">
            <AlertTriangle size={11} /> {patient.openAlertCount}
          </span>
        )}
      </div>

      {primaryDevice && (
        <div className="flex items-center gap-4 text-xs text-slate-600 bg-slate-50 rounded-xl px-3 py-2.5">
          {primaryDevice.latestVitals ? (
            <span className="flex items-center gap-1">
              <Heart size={13} className="text-rose-500" /> {primaryDevice.latestVitals.heartRate ?? '--'} bpm
            </span>
          ) : (
            <span className="text-slate-400">Chưa có dữ liệu sinh hiệu</span>
          )}
          {typeof primaryDevice.lastBattery === 'number' && (
            <span className="flex items-center gap-1">
              <Battery size={13} className="text-slate-400" /> {primaryDevice.lastBattery}%
            </span>
          )}
        </div>
      )}

      {!primaryDevice && (
        <p className="text-xs text-slate-400 bg-slate-50 rounded-xl px-3 py-2.5">
          Người này chưa có thiết bị giám sát nào.
        </p>
      )}

      <Link
        href={primaryDevice ? `/health/dashboard?deviceId=${primaryDevice.id}` : '/health/dashboard'}
        className="inline-flex items-center justify-between px-3 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold transition-colors"
      >
        Xem bảng theo dõi chi tiết <ChevronRight size={14} />
      </Link>
    </div>
  );
}
