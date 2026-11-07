'use client';

import { useCallback, useEffect, useState } from 'react';
import { Users, Inbox } from 'lucide-react';
import { EmptyState } from '@/components/ui/empty-state';
import { InvitationInboxItem } from '@/components/caregivers/invitation-inbox-item';
import { PatientOverviewCard } from '@/components/caregivers/patient-overview-card';
import { caregiversService, type PatientWithDevices, type PendingInvitation } from '@/services/caregivers.service';

const REFRESH_INTERVAL_MS = 30 * 1000;

export default function MyPatientsPage() {
  const [patients, setPatients] = useState<PatientWithDevices[]>([]);
  const [invitations, setInvitations] = useState<PendingInvitation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [patientList, invitationList] = await Promise.all([
        caregiversService.getPatients(),
        caregiversService.listInvitations(),
      ]);
      setPatients(patientList);
      setInvitations(invitationList);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'unknown');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const interval = setInterval(load, REFRESH_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [load]);

  const handleAccept = async (id: string) => {
    await caregiversService.accept(id);
    setInvitations((prev) => prev.filter((inv) => inv.id !== id));
    await load();
  };

  const handleDecline = async (id: string) => {
    await caregiversService.decline(id);
    setInvitations((prev) => prev.filter((inv) => inv.id !== id));
  };

  return (
    <div className="container" style={{ paddingTop: '40px', paddingBottom: '60px', maxWidth: '1000px' }}>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '6px' }}>
          Bệnh Nhân Của Tôi
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '15px' }}>
          Danh sách người thân bạn đang theo dõi với vai trò người chăm sóc.
        </p>
      </div>

      {invitations.length > 0 && (
        <div style={{ marginBottom: '28px' }}>
          <h2 className="flex items-center gap-2 text-sm font-bold text-slate-700 mb-3">
            <Inbox size={16} /> Lời mời đang chờ ({invitations.length})
          </h2>
          <div className="flex flex-col gap-2">
            {invitations.map((inv) => (
              <InvitationInboxItem key={inv.id} invitation={inv} onAccept={handleAccept} onDecline={handleDecline} />
            ))}
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="card" style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
          Đang tải...
        </div>
      ) : error ? (
        <div className="card" style={{ textAlign: 'center', padding: '24px', color: 'var(--danger)' }}>
          Không thể tải danh sách bệnh nhân. Vui lòng thử lại.
        </div>
      ) : patients.length === 0 ? (
        <EmptyState
          icon={<Users size={32} />}
          title="Bạn chưa theo dõi bệnh nhân nào. Khi được mời làm người chăm sóc và chấp nhận, họ sẽ xuất hiện ở đây."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {patients.map((p) => (
            <PatientOverviewCard key={p.id} patient={p} />
          ))}
        </div>
      )}
    </div>
  );
}
