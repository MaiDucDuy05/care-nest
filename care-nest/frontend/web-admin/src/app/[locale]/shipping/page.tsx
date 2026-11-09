'use client';

import { useState, useEffect, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { apiClient, type ShipmentAdmin, type ProviderHealth, type FailoverEvent } from '@/lib/api-client';
import { useAuth } from '@/lib/hooks/use-auth';
import { useDebounce } from '@/lib/hooks/use-debounce';
import { ShipmentTable } from '@/components/shipping/shipment-table';
import { ProviderHealthCard } from '@/components/shipping/provider-health-card';
import { FailoverEventsList } from '@/components/shipping/failover-events-list';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';

const STATUSES = [
  '',
  'PENDING_PICKUP',
  'PICKED_UP',
  'IN_TRANSIT',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'FAILED_ATTEMPT',
  'RETURN_REQUESTED',
  'RETURNED',
  'CANCELLED',
];

export default function ShippingPage() {
  const t = useTranslations('shipping');
  const router = useRouter();
  const { token, isLoading: authLoading } = useAuth();
  const [shipments, setShipments] = useState<ShipmentAdmin[]>([]);
  const [providers, setProviders] = useState<ProviderHealth[]>([]);
  const [failoverEvents, setFailoverEvents] = useState<FailoverEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const debouncedSearch = useDebounce(search, 400);

  const fetchAll = useCallback(async (p = 1) => {
    if (authLoading) return;
    setLoading(true);
    try {
      const [s, pRes, f] = await Promise.all([
        apiClient.shipping.listShipments(
          { page: p, limit: 50, search: debouncedSearch || undefined, status: status || undefined },
          token ?? undefined,
        ),
        apiClient.shipping.listProviders(token ?? undefined).catch(() => ({ providers: [] })),
        apiClient.shipping.listFailoverEvents({ limit: 50 }, token ?? undefined).catch(() => ({ events: [] })),
      ]);
      setShipments(s.data);
      setTotalPages(s.totalPages);
      setPage(s.page);
      setProviders(pRes.providers);
      setFailoverEvents(f.events);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [authLoading, token, debouncedSearch, status]);

  useEffect(() => {
    fetchAll(page);
  }, [fetchAll, page]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h1 style={{ fontSize: '24px', fontWeight: 800, marginBottom: '4px' }}>{t('pendingTitle')}</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>{t('pendingDesc')}</p>
      </div>

      {/* Provider health */}
      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} width="100%" height="120px" />
          ))}
        </div>
      ) : providers.length > 0 ? (
        <ProviderHealthCard providers={providers} />
      ) : null}

      {/* Failover events */}
      {failoverEvents.length > 0 && <FailoverEventsList events={failoverEvents} />}

      {/* Filters */}
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <Input
          placeholder={t('searchPlaceholder')}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          style={{ minWidth: '260px' }}
        />
        <Select
          label={t('status')}
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          options={STATUSES.map((s) => ({
            value: s,
            label: s ? t(`statuses.${s}`) : t('allStatuses'),
          }))}
        />
      </div>

      {/* Shipments table */}
      <ShipmentTable
        data={shipments}
        loading={loading}
        onView={(item) => router.push(`/shipping/${item.id}`)}
        page={page}
        totalPages={totalPages}
        onPageChange={(p) => setPage(p)}
      />
    </div>
  );
}
