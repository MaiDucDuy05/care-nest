'use client';

import { ChevronDown, Watch } from 'lucide-react';

/** A device the logged-in patient owns. Patient-only — caregiver monitoring
 * of other patients' devices lives entirely in /health/patients/[deviceId]. */
export interface SelectableDevice {
  id: string;
  imei: string;
  name: string;
  isOwner: true;
  patientId: string;
  patientName?: string;
  lastSeenAt?: string | null;
  status?: string;
  isLive?: boolean;
}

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
        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 bg-teal-50 text-teal-600">
          <Watch size={20} />
        </div>
        <div>
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Thiết bị của bạn</span>
          <div className="font-bold text-slate-900 text-sm sm:text-base">
            Theo dõi sinh hiệu: {currentDevice?.name || 'Thiết bị cá nhân'}
          </div>
        </div>
      </div>

      {devices.length > 1 && (
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <label htmlFor="device-selector" className="text-xs font-semibold text-slate-500 whitespace-nowrap">
            Chọn thiết bị theo dõi:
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
                  {d.name}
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
