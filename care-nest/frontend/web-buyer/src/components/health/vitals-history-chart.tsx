'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { TelemetryPoint } from '@/services/devices.service';
import type { TelemetryRange } from '@/lib/hooks/use-telemetry-history';

interface VitalsHistoryChartProps {
  points: TelemetryPoint[];
  isLoading: boolean;
  range: TelemetryRange;
  onRangeChange: (range: TelemetryRange) => void;
}

function formatTick(timestamp: string, range: TelemetryRange) {
  const d = new Date(timestamp);
  return range === '24h'
    ? d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
    : d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
}

export function VitalsHistoryChart({ points, isLoading, range, onRangeChange }: VitalsHistoryChartProps) {
  const data = points
    .slice()
    .reverse()
    .map((p) => ({ ...p, label: formatTick(p.timestamp, range) }));

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-base text-slate-900">Lịch Sử Chỉ Số Sinh Tồn</h3>
        <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
          {(['24h', '7d'] as TelemetryRange[]).map((r) => (
            <button
              key={r}
              onClick={() => onRangeChange(r)}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                range === r ? 'bg-white text-teal-700 shadow-xs' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {r === '24h' ? '24 giờ' : '7 ngày'}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="h-64 flex items-center justify-center text-sm text-slate-400">Đang tải dữ liệu...</div>
      ) : data.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-sm text-slate-400">
          Chưa có dữ liệu sinh hiệu trong khoảng thời gian này.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={data} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#94a3b8' }} />
            <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
            <Tooltip
              contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}
              labelStyle={{ fontWeight: 700 }}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Line type="monotone" dataKey="heartRate" name="Nhịp tim (bpm)" stroke="#e11d48" strokeWidth={2} dot={false} connectNulls />
            <Line type="monotone" dataKey="spo2" name="SpO2 (%)" stroke="#2563eb" strokeWidth={2} dot={false} connectNulls />
            <Line
              type="monotone"
              dataKey="bloodPressureSystolic"
              name="Huyết áp tâm thu"
              stroke="#d97706"
              strokeWidth={2}
              dot={false}
              connectNulls
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
