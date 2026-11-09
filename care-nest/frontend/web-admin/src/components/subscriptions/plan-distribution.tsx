'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface PlanDistributionProps {
  distribution: { planId: string; planName: string; count: number; revenueVnd: number }[];
}

const COLORS = ['#0d9488', '#4f46e5', '#f59e0b', '#ef4444', '#10b981', '#8b5cf6', '#ec4899', '#06b6d4'];

export function PlanDistribution({ distribution }: PlanDistributionProps) {
  const t = useTranslations('subscriptions');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div>
      <h3 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '12px' }}>{t('planDistribution')}</h3>
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '16px' }}>
        {mounted && distribution && distribution.length > 0 ? (
          <div style={{ width: '100%', height: '260px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={distribution}
                  dataKey="count"
                  nameKey="planName"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label={({ planName, percent }: { planName: string; percent: number }) =>
                    `${planName}: ${(percent * 100).toFixed(0)}%`
                  }
                >
                  {distribution.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number | string) => [`${value} gói`, 'Số lượng']} />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div
            style={{
              height: '260px',
              background: 'var(--bg-card-subtle)',
              borderRadius: 'var(--radius-md)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-muted)',
              fontSize: '13px',
            }}
          >
            {mounted ? 'Chưa có dữ liệu phân bổ gói dịch vụ' : 'Đang tải biểu đồ...'}
          </div>
        )}
      </div>
    </div>
  );
}
