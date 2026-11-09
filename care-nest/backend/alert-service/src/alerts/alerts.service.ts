import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { AlertStatus, AlertSeverity, AlertType } from '@carenest/database';
import { AlertsRepository } from './alerts.repository.js';
import { CareAccessService } from './care-access.service.js';
import { RealtimeGateway } from '../realtime/realtime.gateway.js';
import { OrderEventPublisher } from '../kafka/order-event.publisher.js';
import { evaluateVitals, isOutsideGeofence, type VitalsReading } from '../rules/vitals-rules.js';
import type { UpdateAlertStatusDto } from './dto/alert.dto.js';

@Injectable()
export class AlertsService {
  private readonly logger = new Logger(AlertsService.name);

  constructor(
    private readonly alertsRepository: AlertsRepository,
    private readonly realtime: RealtimeGateway,
    private readonly eventPublisher: OrderEventPublisher,
    private readonly careAccess: CareAccessService,
  ) {}

  /**
   * Process a vitals reading — check thresholds and create an alert if
   * triggered. Pushes to WebSocket subscribers in real-time (<5s).
   */
  async handleVitals(payload: { deviceId: string; subjectId: string; reading: VitalsReading }): Promise<any> {
    const result = evaluateVitals(payload.reading);
    if (!result.triggered) return null;

    const alert = await this.alertsRepository.create({
      deviceId: payload.deviceId,
      subjectId: payload.subjectId,
      type: result.type!,
      severity: result.severity!,
      occurredAt: payload.reading.measuredAt,
      payload: { metric: result.metric, value: result.value, reason: result.reason },
    });

    // Real-time push
    try {
      this.realtime.broadcastToSubject(payload.subjectId, 'alert', alert);
    } catch (err: any) {
      this.logger.warn({ err: err.message }, 'Realtime broadcast failed');
    }

    // Publish to ALERT_TRIGGERED for downstream consumers (notification-service)
    try {
      await this.eventPublisher.publishAlertTriggered({
        alertId: alert.id,
        subjectId: alert.subjectId,
        deviceId: alert.deviceId,
        type: alert.type,
        severity: alert.severity,
        payload: { metric: result.metric, value: result.value, reason: result.reason },
      });
    } catch (err: any) {
      this.logger.warn({ err: err.message }, 'ALERT_TRIGGERED publish failed');
    }

    return alert;
  }

  async handleSos(payload: { deviceId: string; subjectId: string; occurredAt: Date; lat?: number; lon?: number }): Promise<any> {
    const alert = await this.alertsRepository.create({
      deviceId: payload.deviceId,
      subjectId: payload.subjectId,
      type: AlertType.SOS,
      severity: AlertSeverity.CRITICAL,
      occurredAt: payload.occurredAt,
      payload: { lat: payload.lat, lon: payload.lon },
    });

    try { this.realtime.broadcastToSubject(alert.subjectId, 'alert', alert); } catch { /* swallow */ }
    try {
      await this.eventPublisher.publishAlertTriggered({
        alertId: alert.id, subjectId: alert.subjectId, deviceId: alert.deviceId,
        type: alert.type, severity: alert.severity, payload: { lat: payload.lat, lon: payload.lon },
      });
    } catch { /* swallow */ }
    return alert;
  }

  async handleFall(payload: { deviceId: string; subjectId: string; occurredAt: Date; lat?: number; lon?: number }): Promise<any> {
    const alert = await this.alertsRepository.create({
      deviceId: payload.deviceId,
      subjectId: payload.subjectId,
      type: AlertType.FALL,
      severity: AlertSeverity.HIGH,
      occurredAt: payload.occurredAt,
      payload: { lat: payload.lat, lon: payload.lon },
    });
    try { this.realtime.broadcastToSubject(alert.subjectId, 'alert', alert); } catch { /* swallow */ }
    try {
      await this.eventPublisher.publishAlertTriggered({
        alertId: alert.id, subjectId: alert.subjectId, deviceId: alert.deviceId,
        type: alert.type, severity: alert.severity, payload: { lat: payload.lat, lon: payload.lon },
      });
    } catch { /* swallow */ }
    return alert;
  }

  async handleGeofence(payload: { deviceId: string; subjectId: string; occurredAt: Date; currentLat: number; currentLon: number; centerLat: number; centerLon: number; radiusMeters: number }): Promise<any> {
    if (!isOutsideGeofence({ lat: payload.currentLat, lon: payload.currentLon }, { lat: payload.centerLat, lon: payload.centerLon }, payload.radiusMeters)) {
      return null;
    }
    const alert = await this.alertsRepository.create({
      deviceId: payload.deviceId,
      subjectId: payload.subjectId,
      type: AlertType.GEOFENCE_EXIT,
      severity: AlertSeverity.MEDIUM,
      occurredAt: payload.occurredAt,
      payload: { currentLat: payload.currentLat, currentLon: payload.currentLon, centerLat: payload.centerLat, centerLon: payload.centerLon, radiusMeters: payload.radiusMeters },
    });
    try { this.realtime.broadcastToSubject(alert.subjectId, 'alert', alert); } catch { /* swallow */ }
    try {
      await this.eventPublisher.publishAlertTriggered({
        alertId: alert.id, subjectId: alert.subjectId, deviceId: alert.deviceId,
        type: alert.type, severity: alert.severity, payload: { reason: 'Ra khỏi vùng an toàn' },
      });
    } catch { /* swallow */ }
    return alert;
  }

  async handleLocationReceived(payload: {
    deviceId: string;
    userId?: string;
    lat: number;
    lon: number;
    occurredAt: Date;
  }): Promise<any> {
    const ownerInfo = await this.alertsRepository.findDeviceOwner(payload.deviceId);
    const deviceUuid = ownerInfo?.deviceUuid ?? payload.deviceId;
    const userId = payload.userId || ownerInfo?.userId;

    if (!userId) {
      this.logger.debug(`No user assigned to device ${payload.deviceId}, skipping geofence evaluation`);
      return null;
    }

    const geofences = await this.alertsRepository.findActiveGeofencesForUser(userId);
    if (!geofences || geofences.length === 0) {
      return null;
    }

    let isInsideAny = false;
    for (const gf of geofences) {
      const cLat = Number(gf.centerLat);
      const cLon = Number(gf.centerLon);
      const radius = Number(gf.radiusMeters);
      if (!isOutsideGeofence({ lat: payload.lat, lon: payload.lon }, { lat: cLat, lon: cLon }, radius)) {
        isInsideAny = true;
        break;
      }
    }

    if (!isInsideAny) {
      const recent = await this.alertsRepository.findRecentOpenAlert(deviceUuid, AlertType.GEOFENCE_EXIT, 5 * 60 * 1000);
      if (recent) {
        return recent;
      }

      this.logger.warn(`Device ${payload.deviceId} (${deviceUuid}) is OUTSIDE all safe zones! [${payload.lat}, ${payload.lon}]`);

      const alert = await this.alertsRepository.create({
        deviceId: payload.deviceId,
        subjectId: userId,
        type: AlertType.GEOFENCE_EXIT,
        severity: AlertSeverity.MEDIUM,
        occurredAt: payload.occurredAt,
        payload: {
          currentLat: payload.lat,
          currentLon: payload.lon,
          reason: 'Ra khỏi vùng an toàn',
        },
      });

      try {
        this.realtime.broadcastToSubject(alert.subjectId, 'alert', alert);
      } catch { /* swallow */ }

      try {
        await this.eventPublisher.publishAlertTriggered({
          alertId: alert.id,
          subjectId: alert.subjectId,
          deviceId: alert.deviceId,
          type: alert.type,
          severity: alert.severity,
          payload: {
            currentLat: payload.lat,
            currentLon: payload.lon,
            reason: 'Ra khỏi vùng an toàn',
          },
        });
      } catch { /* swallow */ }

      return alert;
    }

    return null;
  }

  async handleLowBattery(payload: { deviceId: string; subjectId: string; occurredAt: Date; battery: number }): Promise<any> {
    if (payload.battery > 20) return null;
    const alert = await this.alertsRepository.create({
      deviceId: payload.deviceId,
      subjectId: payload.subjectId,
      type: AlertType.LOW_BATTERY,
      severity: payload.battery < 10 ? AlertSeverity.HIGH : AlertSeverity.LOW,
      occurredAt: payload.occurredAt,
      payload: { battery: payload.battery },
    });
    try { this.realtime.broadcastToSubject(alert.subjectId, 'alert', alert); } catch { /* swallow */ }
    return alert;
  }

  async listOpen(page = 1, pageSize = 50): Promise<any> {
    return this.alertsRepository.listOpen(page, pageSize);
  }

  async listAdmin(page = 1, limit = 50, filters: any = {}): Promise<any> {
    const res = await this.alertsRepository.listAdmin(page, limit, filters);
    const data = (res.items || []).map((a: any) => ({
      id: a.id,
      severity: a.severity,
      type: a.type,
      message: a.payload?.reason || a.payload?.metric || `Cảnh báo ${a.type}`,
      source: a.deviceId ? `Thiết bị ${a.deviceId.slice(0, 8)}` : 'Hệ thống',
      deviceId: a.deviceId,
      userId: a.subjectId,
      userName: `Bệnh nhân (${a.subjectId ? a.subjectId.slice(0, 8) : 'IoT'})`,
      status: a.status === 'OPEN' ? 'PENDING' : a.status,
      acknowledged: a.status === 'ACKNOWLEDGED' || a.status === 'RESOLVED',
      resolved: a.status === 'RESOLVED',
      createdAt: a.receivedAt ? new Date(a.receivedAt).toISOString() : new Date().toISOString(),
      acknowledgedAt: a.acknowledgedAt ? new Date(a.acknowledgedAt).toISOString() : undefined,
      resolvedAt: a.resolvedAt ? new Date(a.resolvedAt).toISOString() : undefined,
    }));
    return {
      data,
      total: res.total || 0,
      page,
      limit,
      totalPages: Math.ceil((res.total || 0) / limit) || 1,
    };
  }

  async getAdminById(id: string): Promise<any> {
    const a = await this.alertsRepository.findById(id);
    if (!a) throw new NotFoundException(`Không tìm thấy alert ${id}`);
    return {
      id: a.id,
      severity: a.severity,
      type: a.type,
      message: a.payload?.reason || a.payload?.metric || `Cảnh báo ${a.type}`,
      source: a.deviceId ? `Thiết bị ${a.deviceId.slice(0, 8)}` : 'Hệ thống',
      deviceId: a.deviceId,
      userId: a.subjectId,
      userName: `Bệnh nhân (${a.subjectId ? a.subjectId.slice(0, 8) : 'IoT'})`,
      status: a.status === 'OPEN' ? 'PENDING' : a.status,
      acknowledged: a.status === 'ACKNOWLEDGED' || a.status === 'RESOLVED',
      resolved: a.status === 'RESOLVED',
      createdAt: a.receivedAt ? new Date(a.receivedAt).toISOString() : new Date().toISOString(),
      acknowledgedAt: a.acknowledgedAt ? new Date(a.acknowledgedAt).toISOString() : undefined,
      resolvedAt: a.resolvedAt ? new Date(a.resolvedAt).toISOString() : undefined,
      metadata: a.payload,
    };
  }

  async updateStatusAdmin(id: string, status: 'ACKNOWLEDGED' | 'RESOLVED'): Promise<any> {
    const alert = await this.alertsRepository.findById(id);
    if (!alert) throw new NotFoundException(`Không tìm thấy alert ${id}`);
    const updated = await this.alertsRepository.updateStatus(id, status as AlertStatus);
    this.realtime.broadcastStatusChange(id, status);
    return { success: true, alert: updated };
  }

  async listForSubject(subjectId: string, page = 1, pageSize = 20): Promise<any> {
    return this.alertsRepository.listForSubject(subjectId, page, pageSize);
  }

  /** Access-checked variant used by the controller's list endpoint. */
  async listForSubjectChecked(callerId: string, subjectId: string, page = 1, pageSize = 20): Promise<any> {
    await this.careAccess.assertSubjectAccess(callerId, subjectId, 'receiveAlerts');
    return this.listForSubject(subjectId, page, pageSize);
  }

  /** Fetch a single alert by its own id, access-checked against its subject. */
  async getByIdChecked(callerId: string, id: string): Promise<any> {
    const alert = await this.alertsRepository.findById(id);
    if (!alert) throw new NotFoundException(`Không tìm thấy alert ${id}`);
    await this.careAccess.assertSubjectAccess(callerId, alert.subjectId, 'receiveAlerts');
    return alert;
  }

  /**
   * Best-effort batch open-alert counts for an overview page (e.g. a
   * caregiver's "my patients" list). Silently drops subject ids the caller
   * cannot access instead of 403-ing the whole batch.
   */
  async getOpenCountsForSubjects(callerId: string, subjectIds: string[]): Promise<Record<string, number>> {
    const allowed: string[] = [];
    for (const subjectId of subjectIds) {
      try {
        await this.careAccess.assertSubjectAccess(callerId, subjectId, 'receiveAlerts');
        allowed.push(subjectId);
      } catch {
        // caller lacks receiveAlerts for this subject — omit it from the result
      }
    }
    return this.alertsRepository.countOpenBySubjects(allowed);
  }

  async updateStatus(callerId: string, id: string, dto: UpdateAlertStatusDto): Promise<any> {
    const alert = await this.alertsRepository.findById(id);
    if (!alert) throw new NotFoundException(`Không tìm thấy alert ${id}`);
    await this.careAccess.assertSubjectAccess(callerId, alert.subjectId, 'receiveAlerts');
    return this.alertsRepository.updateStatus(id, dto.status as AlertStatus, dto.notes);
  }
}
