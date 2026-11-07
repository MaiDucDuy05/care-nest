'use client';

import { CheckCircle, ChevronDown, HeartHandshake, Watch } from 'lucide-react';

export interface SelectableDevice {
  id: string;
  imei: string;
  name: string;
  isOwner: boolean;
  patientId: string;
  patientName?: string;
  patientPhone?: string;
  relationship?: string;
  permissions?: {
    viewHealth: boolean;
    receiveAlerts: boolean;
    manageDevices: boolean;
  };
}

const relationshipLabel: Record<string, string> = {
  DOCTOR: 'Bác sĩ',
  NURSE: 'Điều dưỡng',
  FAMILY: 'Gia đình',
  OTHER: 'Người thân',
};

interface PatientDeviceSwitcherProps {
  devices: SelectableDevice[];
  currentDevice: SelectableDevice | null;
  selectedDeviceId: string;
  onChange: (deviceId: string) => void;
}

export function PatientDeviceSwitcher({ devices, currentDevice, selectedDeviceId, onChange }: PatientDeviceSwitcherProps) {
  if (devices.length === 0) return null;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 mb-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
            currentDevice?.isOwner ? 'bg-teal-50 text-teal-600' : 'bg-indigo-50 text-indigo-600'
          }`}
        >
          {currentDevice?.isOwner ? <Watch size={20} /> : <HeartHandshake size={20} />}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              {currentDevice?.isOwner ? 'Thiết bị của bạn' : 'Chế độ Người Chăm Sóc (Caregiver)'}
            </span>
            {!currentDevice?.isOwner && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                <CheckCircle size={10} /> Đã ủy quyền
              </span>
            )}
          </div>
          <div className="font-bold text-slate-900 text-sm sm:text-base">
            {currentDevice?.isOwner ? (
              `Theo dõi sinh hiệu: ${currentDevice?.name || 'Thiết bị cá nhân'}`
            ) : (
              <>
                Đang theo dõi: <span className="text-indigo-600">{currentDevice?.patientName}</span> (
                {relationshipLabel[currentDevice?.relationship || ''] || 'Người thân'})
              </>
            )}
          </div>
        </div>
      </div>

      {devices.length > 1 && (
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <label htmlFor="device-selector" className="text-xs font-semibold text-slate-500 whitespace-nowrap">
            {devices.some((d) => !d.isOwner) ? 'Chọn thiết bị / Người thân:' : 'Chọn thiết bị theo dõi:'}
          </label>
          <div className="relative flex-1 sm:w-72">
            <select
              id="device-selector"
              value={selectedDeviceId}
              onChange={(e) => onChange(e.target.value)}
              className="w-full appearance-none bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl px-3.5 py-2 pr-9 text-xs sm:text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer transition-all shadow-xs"
            >
              {devices.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.isOwner
                    ? `[Thiết bị của tôi] ${d.name}`
                    : `[${d.patientName}] ${d.name} (${relationshipLabel[d.relationship || ''] || 'Người thân'})`}
                </option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>
        </div>
      )}
    </div>
  );
}
