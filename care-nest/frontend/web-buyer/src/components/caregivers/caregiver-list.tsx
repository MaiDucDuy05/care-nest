'use client';

import { useState } from 'react';
import { User, Mail, Clock, CheckCircle, XCircle } from 'lucide-react';
import { EmptyState } from '../ui/empty-state';
import { useTranslations } from 'next-intl';
import { CaregiverPermissionChips, type CaregiverPermissions } from './caregiver-permission-chips';
import type { Caregiver } from '@/services/caregivers.service';

interface CaregiverListProps {
  caregivers: Caregiver[];
  onRevoke: (id: string) => Promise<void>;
  onResend: (id: string) => Promise<void>;
  onUpdatePermissions: (id: string, permissions: CaregiverPermissions) => Promise<void>;
  isLoading?: boolean;
}

const RELATIONSHIP_LABEL: Record<string, { text: string; bg: string; color: string }> = {
  DOCTOR: { text: 'Bác sĩ', bg: '#e0e7ff', color: '#3730a3' },
  NURSE: { text: 'Điều dưỡng', bg: '#ccfbf1', color: '#0f766e' },
  FAMILY: { text: 'Gia đình', bg: '#fef3c7', color: '#92400e' },
  OTHER: { text: 'Khác', bg: '#f1f5f9', color: '#475569' },
};

function CaregiverRow({
  cg,
  onRevoke,
  onResend,
  onUpdatePermissions,
  t,
}: {
  cg: Caregiver;
  onRevoke: (id: string) => Promise<void>;
  onResend: (id: string) => Promise<void>;
  onUpdatePermissions: (id: string, permissions: CaregiverPermissions) => Promise<void>;
  t: ReturnType<typeof useTranslations>;
}) {
  const [resendError, setResendError] = useState<string | null>(null);
  const [resending, setResending] = useState(false);
  const relationship = RELATIONSHIP_LABEL[cg.relationship || 'OTHER'] || RELATIONSHIP_LABEL.OTHER;

  const handleResend = async () => {
    setResending(true);
    setResendError(null);
    try {
      await onResend(cg.id);
    } catch (err: any) {
      setResendError(err?.message || 'Gửi lại thất bại');
    } finally {
      setResending(false);
    }
  };

  return (
    <div
      className="card"
      style={{
        padding: '16px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        opacity: cg.status === 'REVOKED' ? 0.5 : 1,
      }}
    >
      <div
        style={{
          width: '44px',
          height: '44px',
          borderRadius: '50%',
          background: 'var(--secondary-light)',
          color: 'var(--secondary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <User size={22} />
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px', flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 700, fontSize: '15px' }}>{cg.fullName || cg.email || 'Người chăm sóc'}</span>
          <span
            style={{
              fontSize: '11px',
              padding: '2px 8px',
              borderRadius: '12px',
              fontWeight: 600,
              background: relationship.bg,
              color: relationship.color,
            }}
          >
            {relationship.text}
          </span>
        </div>
        <div style={{ fontSize: '13px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Mail size={12} /> {cg.email}
        </div>
        {cg.permissions && (
          <div style={{ marginTop: '6px' }}>
            {cg.status === 'ACCEPTED' ? (
              <CaregiverPermissionChips
                permissions={cg.permissions}
                onSave={(next) => onUpdatePermissions(cg.id, next)}
              />
            ) : (
              <CaregiverPermissionChips permissions={cg.permissions} />
            )}
          </div>
        )}
        {resendError && <p style={{ color: 'var(--danger)', fontSize: '12px', marginTop: '4px' }}>{resendError}</p>}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px' }}>
        <span
          className={`badge ${cg.status === 'ACCEPTED' ? 'badge-green' : cg.status === 'PENDING' ? 'badge-indigo' : 'badge-red'}`}
        >
          {cg.status === 'ACCEPTED' ? (
            <><CheckCircle size={12} /> {t('list.accepted')}</>
          ) : cg.status === 'PENDING' ? (
            <><Clock size={12} /> {t('list.pending')}</>
          ) : (
            <><XCircle size={12} /> Đã thu hồi</>
          )}
        </span>

        {cg.status === 'PENDING' && (
          <div style={{ display: 'flex', gap: '6px' }}>
            <button onClick={handleResend} disabled={resending} className="btn btn-secondary" style={{ padding: '4px 10px', fontSize: '12px' }}>
              {resending ? '...' : t('resend')}
            </button>
            <button
              onClick={() => {
                if (confirm(t('revokeConfirm'))) onRevoke(cg.id);
              }}
              className="btn btn-danger"
              style={{ padding: '4px 10px', fontSize: '12px' }}
            >
              {t('revoke')}
            </button>
          </div>
        )}

        {cg.status === 'ACCEPTED' && (
          <button
            onClick={() => {
              if (confirm(t('revokeConfirm'))) onRevoke(cg.id);
            }}
            className="btn btn-secondary"
            style={{ padding: '4px 10px', fontSize: '12px', color: 'var(--danger)' }}
          >
            {t('revoke')}
          </button>
        )}
      </div>
    </div>
  );
}

export function CaregiverList({ caregivers, onRevoke, onResend, onUpdatePermissions, isLoading }: CaregiverListProps) {
  const t = useTranslations('caregivers');

  if (isLoading) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
        {t('loading')}
      </div>
    );
  }

  if (!caregivers.length) {
    return <EmptyState icon={<User size={32} />} title={t('list.noCaregivers')} />;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {caregivers.map((cg) => (
        <CaregiverRow key={cg.id} cg={cg} onRevoke={onRevoke} onResend={onResend} onUpdatePermissions={onUpdatePermissions} t={t} />
      ))}
    </div>
  );
}
