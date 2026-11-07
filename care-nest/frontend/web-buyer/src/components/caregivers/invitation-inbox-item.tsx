'use client';

import { useState } from 'react';
import { Check, X, Clock } from 'lucide-react';
import type { PendingInvitation } from '@/services/caregivers.service';

const RELATIONSHIP_LABEL: Record<string, string> = {
  FAMILY: 'Gia đình',
  NURSE: 'Điều dưỡng',
  DOCTOR: 'Bác sĩ',
  OTHER: 'Khác',
};

interface InvitationInboxItemProps {
  invitation: PendingInvitation;
  onAccept: (id: string) => Promise<void>;
  onDecline: (id: string) => Promise<void>;
}

export function InvitationInboxItem({ invitation, onAccept, onDecline }: InvitationInboxItemProps) {
  const [busy, setBusy] = useState<'accept' | 'decline' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handle = async (action: 'accept' | 'decline') => {
    setBusy(action);
    setError(null);
    try {
      await (action === 'accept' ? onAccept(invitation.id) : onDecline(invitation.id));
    } catch (err: any) {
      setError(err?.message || 'Thao tác thất bại, vui lòng thử lại');
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="flex items-center gap-3 p-3.5 rounded-xl border border-indigo-200 bg-indigo-50/60">
      <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center flex-shrink-0">
        <Clock size={16} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-slate-900">
          {invitation.inviterName} mời bạn làm người chăm sóc
        </p>
        <p className="text-xs text-slate-500">
          {RELATIONSHIP_LABEL[invitation.relationship] || invitation.relationship} · {invitation.inviterEmail}
        </p>
        {error && <p className="text-xs text-rose-600 mt-1">{error}</p>}
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => handle('accept')}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold disabled:opacity-60"
        >
          <Check size={13} /> Chấp nhận
        </button>
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => handle('decline')}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 text-xs font-semibold disabled:opacity-60"
        >
          <X size={13} /> Từ chối
        </button>
      </div>
    </div>
  );
}
