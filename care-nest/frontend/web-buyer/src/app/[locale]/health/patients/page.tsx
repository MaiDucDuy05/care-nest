'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Users, Inbox, AlertTriangle, Wifi, HeartHandshake } from 'lucide-react';
import { EmptyState } from '@/components/ui/empty-state';
import { InvitationInboxItem } from '@/components/caregivers/invitation-inbox-item';
import { PatientOverviewCard } from '@/components/caregivers/patient-overview-card';
import { caregiversService, type PatientWithDevices, type PendingInvitation } from '@/services/caregivers.service';

const REFRESH_INTERVAL_MS = 30 * 1000;

function StatTile({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: number; tone: string }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex items-center gap-3">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${tone}`}>{icon}</div>
      <div>
        <div className="text-2xl font-extrabold text-slate-900 leading-none">{value}</div>
        <div className="text-xs text-slate-500 mt-0.5">{label}</div>
      </div>
    </div>
  );
}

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

  const stats = useMemo(() => {
    const totalOpenAlerts = patients.reduce((sum, p) => sum + (p.openAlertCount || 0), 0);
    const allDevices = patients.flatMap((p) => p.devices);
    const onlineDevices = allDevices.filter((d) => d.online).length;
    return {
      totalPatients: patients.length,
      totalOpenAlerts,
      onlineDevices,
      totalDevices: allDevices.length,
    };
  }, [patients]);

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
    <div className="container" style={{ paddingTop: '40px', paddingBottom: '60px', maxWidth: '1100px' }}>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '6px' }}>
          Tổng Quan Người Chăm Sóc
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '15px' }}>
          Theo dõi tình trạng tất cả bệnh nhân bạn đang chăm sóc, chỉ trong một màn hình.
        </p>
      </div>

      {!isLoading && !error && patients.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          <StatTile icon={<HeartHandshake size={18} className="text-indigo-700" />} label="Bệnh nhân đang theo dõi" value={stats.totalPatients} tone="bg-indigo-50" />
          <StatTile icon={<AlertTriangle size={18} className="text-rose-700" />} label="Cảnh báo đang mở" value={stats.totalOpenAlerts} tone="bg-rose-50" />
          <StatTile icon={<Wifi size={18} className="text-emerald-700" />} label="Thiết bị trực tuyến" value={stats.onlineDevices} tone="bg-emerald-50" />
          <StatTile icon={<Inbox size={18} className="text-amber-700" />} label="Lời mời đang chờ" value={invitations.length} tone="bg-amber-50" />
        </div>
      )}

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

      <h2 className="text-sm font-bold text-slate-700 mb-3">Danh Sách Bệnh Nhân</h2>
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
