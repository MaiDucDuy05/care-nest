'use client';

import { useState, useCallback, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';
import { Plus, Watch, Radio, RefreshCw } from 'lucide-react';
import { GeofenceList } from '@/components/geofence/geofence-list';
import { GeofenceForm } from '@/components/geofence/geofence-form';
import type { Geofence } from '@/lib/types';
import { devicesService } from '@/services/devices.service';

// Dynamic import Leaflet (client-only)
const GeofenceMap = dynamic(() => import('@/components/geofence/geofence-map').then((m) => m.GeofenceMap), {
  ssr: false,
  loading: () => (
    <div style={{
      height: '520px',
      borderRadius: 'var(--radius-lg)',
      border: '1px solid var(--border-color)',
      background: 'var(--bg-card-subtle)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'var(--text-muted)',
    }}>
      Đang tải bản đồ...
    </div>
  ),
});

function getDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export default function GeofencePage() {
  const t = useTranslations('geofence');
  const [geofences, setGeofences] = useState<Geofence[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [pendingLocation, setPendingLocation] = useState<{ lat: number; lng: number } | null>(null);

  // Real-time device position monitoring
  const [devices, setDevices] = useState<any[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const [deviceVitals, setDeviceVitals] = useState<any>(null);
  const [isRefreshingDevice, setIsRefreshingDevice] = useState(false);

  const loadDeviceLocation = useCallback(async (devId: string) => {
    if (!devId) return;
    try {
      setIsRefreshingDevice(true);
      const latest = await devicesService.getLatestVitals(devId);
      setDeviceVitals(latest);
    } catch (e) {
      console.warn('Failed to load device vitals:', e);
    } finally {
      setIsRefreshingDevice(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    async function loadDevices() {
      try {
        const myDevs = await devicesService.getMyDevices();
        if (isMounted && Array.isArray(myDevs) && myDevs.length > 0) {
          setDevices(myDevs);
          const defaultDev = myDevs[0];
          const devId = defaultDev.deviceId || defaultDev.id;
          setSelectedDeviceId(devId);
          loadDeviceLocation(devId);
        }
      } catch (e) {
        console.warn('Failed to load devices on geofence page:', e);
      }
    }
    loadDevices();
    return () => {
      isMounted = false;
    };
  }, [loadDeviceLocation]);

  // Auto-refresh device location every 4 seconds so simulator movements reflect live
  useEffect(() => {
    if (!selectedDeviceId) return;
    const interval = setInterval(() => {
      loadDeviceLocation(selectedDeviceId);
    }, 4000);
    return () => clearInterval(interval);
  }, [selectedDeviceId, loadDeviceLocation]);

  useEffect(() => {
    let isMounted = true;
    async function loadGeofences() {
      try {
        setIsLoading(true);
        const data = await devicesService.getGeofences();
        if (isMounted && Array.isArray(data)) {
          setGeofences(data);
          if (data.length > 0 && !selectedId) {
            setSelectedId(data[0].id);
          }
        }
      } catch (err) {
        console.error('Failed to load geofences:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }
    loadGeofences();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleSelectDevice = (devId: string) => {
    setSelectedDeviceId(devId);
    loadDeviceLocation(devId);
  };

  const handleMapClick = useCallback((lat: number, lng: number) => {
    setPendingLocation({ lat, lng });
    setShowForm(true);
  }, []);

  const handleSubmit = async (data: Parameters<typeof GeofenceForm>[0]['onSubmit'] extends (data: infer T) => Promise<void> ? T : never) => {
    const payload = {
      name: data.name,
      shape: data.shape,
      center: pendingLocation ? { lat: pendingLocation.lat, lng: pendingLocation.lng } : undefined,
      radiusM: data.radiusM,
      alertEvents: data.alertEvents,
      isActive: data.isActive,
    };

    if (editingId) {
      const updated = await devicesService.updateGeofence(editingId, payload);
      setGeofences((prev) => prev.map((g) => (g.id === editingId ? updated : g)));
      setEditingId(null);
    } else {
      const created = await devicesService.createGeofence(payload);
      setGeofences((prev) => [...prev, created]);
      setSelectedId(created.id);
    }
    setShowForm(false);
    setPendingLocation(null);
  };

  const handleDelete = async (id: string) => {
    await devicesService.deleteGeofence(id);
    setGeofences((prev) => prev.filter((g) => g.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const handleEdit = (id: string) => {
    setEditingId(id);
    setShowForm(true);
    setSelectedId(id);
  };

  const handleZoneClick = (id: string) => {
    setSelectedId(id);
  };

  const selectedGf = geofences.find((g) => g.id === selectedId);

  const currentDevice = devices.find((d) => (d.deviceId || d.id) === selectedDeviceId) || devices[0];
  const devicePosition =
    deviceVitals &&
    typeof deviceVitals.lat === 'number' &&
    typeof deviceVitals.lng === 'number'
      ? {
          lat: Number(deviceVitals.lat),
          lng: Number(deviceVitals.lng),
          name: currentDevice?.model || currentDevice?.name || 'Đồng hồ CareNest',
          inGeofence: deviceVitals.inGeofence,
        }
      : null;

  let nearestDistanceKm: string | null = null;
  if (devicePosition && Array.isArray(geofences) && geofences.length > 0) {
    let minD = Infinity;
    geofences.forEach((gf) => {
      const cLat = gf.circle?.center?.lat ?? (gf as any).centerLat;
      const cLng = gf.circle?.center?.lng ?? (gf as any).centerLon;
      if (cLat != null && cLng != null && !isNaN(Number(cLat)) && !isNaN(Number(cLng))) {
        const d = getDistanceMeters(devicePosition.lat, devicePosition.lng, Number(cLat), Number(cLng));
        if (d < minD) minD = d;
      }
    });
    if (minD !== Infinity) {
      nearestDistanceKm = (minD / 1000).toFixed(1);
    }
  }

  return (
    <div className="container" style={{ paddingTop: '40px', paddingBottom: '60px' }}>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '6px' }}>
          {t('title')}
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '15px' }}>{t('subtitle')}</p>
      </div>

      {devices.length > 0 && (
        <div
          style={{
            marginBottom: '20px',
            padding: '14px 20px',
            background: 'white',
            borderRadius: '16px',
            border: '1px solid #e2e8f0',
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                background: '#f0fdfa',
                color: '#0d9488',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Watch size={20} />
            </div>

            <div>
              <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Thiết bị giám sát vị trí
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '2px' }}>
                <select
                  value={selectedDeviceId}
                  onChange={(e) => handleSelectDevice(e.target.value)}
                  style={{
                    fontSize: '14px',
                    fontWeight: 700,
                    color: '#0f172a',
                    border: '1px solid #cbd5e1',
                    borderRadius: '8px',
                    padding: '4px 8px',
                    background: '#f8fafc',
                    cursor: 'pointer',
                  }}
                >
                  {devices.map((d) => {
                    const devId = d.deviceId || d.id;
                    return (
                      <option key={devId} value={devId}>
                        {d.model || d.name || 'Thiết bị'} (IMEI: {d.deviceId || d.id})
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            {devicePosition ? (
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '6px 14px',
                  borderRadius: '9999px',
                  fontSize: '13px',
                  fontWeight: 600,
                  background: devicePosition.inGeofence?.toLowerCase().includes('ngoài') ? '#ffe4e6' : '#dcfce7',
                  color: devicePosition.inGeofence?.toLowerCase().includes('ngoài') ? '#be123c' : '#15803d',
                  border: `1px solid ${devicePosition.inGeofence?.toLowerCase().includes('ngoài') ? '#fecdd3' : '#bbf7d0'}`,
                }}
              >
                <span
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '9999px',
                    background: devicePosition.inGeofence?.toLowerCase().includes('ngoài') ? '#e11d48' : '#16a34a',
                    display: 'inline-block',
                  }}
                />
                <span>
                  {devicePosition.inGeofence || 'Đang giám sát'} • Tọa độ: {devicePosition.lat.toFixed(4)}, {devicePosition.lng.toFixed(4)}
                  {nearestDistanceKm && devicePosition.inGeofence?.toLowerCase().includes('ngoài') && (
                    <> • Cách vùng an toàn gần nhất ~{nearestDistanceKm} km</>
                  )}
                </span>
              </div>
            ) : (
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 14px',
                  borderRadius: '9999px',
                  fontSize: '12px',
                  fontWeight: 600,
                  background: '#f8fafc',
                  color: '#64748b',
                  border: '1px solid #e2e8f0',
                }}
              >
                <Radio size={14} className="text-amber-500 animate-pulse" />
                <span>Chưa có tín hiệu GPS (Nhấn UD trên simulator)</span>
              </div>
            )}

            <button
              onClick={() => loadDeviceLocation(selectedDeviceId)}
              disabled={isRefreshingDevice}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: 600,
                color: '#475569',
                background: '#f1f5f9',
                border: '1px solid #e2e8f0',
                cursor: 'pointer',
              }}
              title="Làm mới vị trí thiết bị"
            >
              <RefreshCw size={13} className={isRefreshingDevice ? 'animate-spin text-teal-600' : ''} />
              <span>Cập nhật</span>
            </button>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '24px', alignItems: 'start' }}>
        {/* Map */}
        <div>
          <div style={{ marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
              {selectedGf ? (
                <>
                  Đang chọn: <strong style={{ color: 'var(--primary)' }}>{selectedGf.name}</strong> — Nhấp vào vùng khác hoặc danh sách bên phải để chuyển vị trí
                </>
              ) : (
                'Nhấn vào bản đồ để thêm vùng mới, hoặc nhấp vào danh sách bên phải để định vị'
              )}
            </span>
          </div>

          <GeofenceMap
            geofences={geofences}
            center={[21.0381, 105.8234]}
            zoom={14}
            selectedId={selectedId}
            pendingLocation={pendingLocation}
            devicePosition={devicePosition}
            onZoneClick={handleZoneClick}
            onMapClick={handleMapClick}
            editable
            height="520px"
          />
        </div>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <button
            onClick={() => { setShowForm(true); setEditingId(null); }}
            className="btn btn-primary"
            style={{ width: '100%' }}
          >
            <Plus size={16} /> {t('addNew')}
          </button>

          {showForm && (
            <div className="card">
              <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '16px' }}>
                {editingId ? t('edit') : t('addNew')}
              </h3>
              <GeofenceForm
                onSubmit={handleSubmit}
                onCancel={() => { setShowForm(false); setEditingId(null); }}
                pendingLocation={pendingLocation}
                initialData={editingId ? geofences.find((g) => g.id === editingId) : undefined}
              />
            </div>
          )}

          <GeofenceList
            geofences={geofences}
            selectedId={selectedId}
            onSelect={handleZoneClick}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        </div>
      </div>
    </div>
  );
}
