'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

interface ChurnChartProps {
  data: { month: string; rate: number }[];
}

export function ChurnChart({ data }: ChurnChartProps) {
  const t = useTranslations('subscriptions');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div>
      <h3 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '12px' }}>{t('churnTrend')}</h3>
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '16px' }}>
        {mounted && data && data.length > 0 ? (
          <div style={{ width: '100%', height: '240px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="var(--text-muted)" />
                <YAxis
                  tick={{ fontSize: 11 }}
                  stroke="var(--text-muted)"
                  tickFormatter={(v: number) => `${v}%`}
                  domain={[0, 'auto']}
                />
                <Tooltip
                  formatter={(v: number | string) => [`${Number(v).toFixed(2)}%`, 'Tỷ lệ hủy']}
                  labelStyle={{ fontWeight: 600, color: 'var(--text-main)' }}
                />
                <Line
                  type="monotone"
                  dataKey="rate"
                  name="Tỷ lệ hủy"
                  stroke="#ef4444"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#ef4444' }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div
            style={{
              height: '240px',
              background: 'var(--bg-card-subtle)',
              borderRadius: 'var(--radius-md)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-muted)',
              fontSize: '13px',
            }}
          >
            {mounted ? 'Chưa có dữ liệu xu hướng hủy gói' : 'Đang tải biểu đồ...'}
          </div>
        )}
      </div>
    </div>
  );
}
