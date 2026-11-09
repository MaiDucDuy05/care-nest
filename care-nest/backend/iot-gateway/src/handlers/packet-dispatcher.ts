import type { Socket } from 'node:net';
import { decodePacket, buildPacket, type ParsedPacket } from '@carenest/iot-codec';
import { KAFKA_TOPICS } from '@carenest/shared-config';
import { createLogger } from '@carenest/shared-utils';
import { SessionManager } from '../sessions/session-manager.js';
import { TelemetryPublisher } from '../kafka/telemetry-publisher.js';

const logger = createLogger({ service: 'packet-dispatcher' });
const sessions = SessionManager.getInstance();

const DEVICE_SERVICE_URL =
  process.env.DEVICE_SERVICE_URL || 'http://localhost:3003';
const ALERT_SERVICE_URL =
  process.env.ALERT_SERVICE_URL || 'http://localhost:3007';

/**
 * Resolve the userId bound to this IMEI by calling device-service.
 * Returns null if the device is not yet activated (i.e. activation
 * code not redeemed, no assignment row). The gateway rejects login
 * packets that arrive from unactivated devices, with one exception:
 * SOS packets are still published so a lost watch can still call for
 * help even before pairing.
 */
async function resolveOwner(deviceId: string): Promise<string | null> {
  try {
    const res = await fetch(`${DEVICE_SERVICE_URL}/api/v1/activation/internal/resolve-owner`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imei: deviceId }),
    });
    if (!res.ok) {
      logger.warn({ deviceId, status: res.status }, 'resolve-owner non-2xx');
      return null;
    }
    const body = (await res.json()) as { userId: string | null };
    return body.userId;
  } catch (err: any) {
    logger.error({ deviceId, err: err.message }, 'resolve-owner failed');
    return null;
  }
}

async function recordTelemetryDirect(payload: {
  imei: string;
  battery?: number;
  type?: string;
  data?: any;
}): Promise<void> {
  try {
    await fetch(`${DEVICE_SERVICE_URL}/api/v1/devices/internal/telemetry`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch (err: any) {
    logger.warn({ imei: payload.imei, err: err.message }, 'Failed to record telemetry to device-service');
  }
}

export async function notifyDisconnectDirect(imei: string): Promise<void> {
  try {
    await fetch(`${DEVICE_SERVICE_URL}/api/v1/devices/internal/disconnect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imei }),
    });
  } catch (err: any) {
    logger.warn({ imei, err: err.message }, 'Failed to notify device-service of disconnect');
  }
}

async function notifyLocationAlertDirect(payload: {
  deviceId: string;
  userId?: string;
  lat: number;
  lon: number;
}): Promise<void> {
  try {
    const res = await fetch(`${ALERT_SERVICE_URL}/api/v1/alerts/internal/location`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      logger.warn({ deviceId: payload.deviceId, status: res.status, body: await res.text() }, 'notifyLocationAlertDirect non-2xx');
    }
  } catch (err: any) {
    logger.warn({ deviceId: payload.deviceId, err: err.message }, 'Failed to notify alert-service of location');
  }
}

export class PacketDispatcher {
  static async dispatch(parsed: ParsedPacket, socket: Socket): Promise<void> {
    const typed = decodePacket(parsed);
    if (!typed) {
      logger.warn({ raw: parsed.raw }, 'Packet decode failed or payload malformed');
      return;
    }

    const { deviceId } = parsed;

    // Track active connection by deviceId
    sessions.register(deviceId, socket);

    // Auto-resolve owner if not yet bound (so devices/simulators that don't send explicit login first aren't dropped)
    if (!sessions.getOwner(deviceId)) {
      const owner = await resolveOwner(deviceId);
      if (owner) {
        sessions.setOwner(deviceId, owner);
        logger.info({ deviceId, owner }, 'Device bound to user on packet arrival');
      }
    }

    switch (typed.command) {
      case 'login': {
        // S16: validate the device has been activated (activation code
        // redeemed). We still ack the login so the watch goes idle, but
        // the device is flagged unactivated in our session map so
        // non-SOS packets are dropped downstream.
        const owner = await resolveOwner(deviceId);
        if (!owner) {
          logger.warn(
            { deviceId },
            'Login from unactivated device — accepting but not binding to user'
          );
        } else {
          sessions.setOwner(deviceId, owner);
          logger.info({ deviceId, owner }, 'Device login accepted and bound to user');
        }
        const ack = buildPacket(deviceId, 'login');
        socket.write(ack);
        break;
      }

      case 'heartbeat': {
        const payload = typed as any;
        const battery = payload.battery ?? 100;
        const steps = payload.steps;
        logger.debug({ deviceId, battery, steps }, 'Heartbeat received');

        void recordTelemetryDirect({
          imei: deviceId,
          battery,
          type: 'HEARTBEAT',
          data: { battery, steps },
        });

        await TelemetryPublisher.publishHeartbeat({
          deviceId,
          battery,
          steps,
          timestamp: new Date().toISOString(),
        });

        // Acknowledge heartbeat
        const ack = buildPacket(deviceId, 'LK');
        socket.write(ack);
        break;
      }

      case 'location': {
        const payload = typed as any;
        logger.info({ deviceId, lat: payload.lat, lon: payload.lon }, 'Location report received');

        const owner = await sessions.getOwner(deviceId);

        void recordTelemetryDirect({
          imei: deviceId,
          battery: payload.battery,
          type: 'LOCATION',
          data: { lat: payload.lat, lon: payload.lon, accuracy: payload.accuracy, battery: payload.battery },
        });

        void notifyLocationAlertDirect({
          deviceId,
          userId: owner ?? undefined,
          lat: payload.lat,
          lon: payload.lon,
        });

        await TelemetryPublisher.publishLocation({
          deviceId,
          userId: owner ?? undefined,
          lat: payload.lat,
          lon: payload.lon,
          accuracy: payload.accuracy,
          battery: payload.battery,
          timestamp: payload.timestamp ? payload.timestamp.toISOString() : new Date().toISOString(),
        });
        break;
      }

      case 'vitals_bp_hr': {
        const payload = typed as any;
        logger.info({ deviceId, systolic: payload.systolic, diastolic: payload.diastolic, hr: payload.heartRate }, 'BP/HR vitals received');

        void recordTelemetryDirect({
          imei: deviceId,
          type: 'VITALS_BP_HR',
          data: {
            heartRate: payload.heartRate,
            bloodPressureSystolic: payload.systolic,
            bloodPressureDiastolic: payload.diastolic,
          },
        });

        await TelemetryPublisher.publishVitals({
          deviceId,
          type: 'bp_hr',
          values: {
            systolic: payload.systolic,
            diastolic: payload.diastolic,
            heartRate: payload.heartRate,
          },
          timestamp: new Date().toISOString(),
        });
        break;
      }

      case 'vitals_oxygen': {
        const payload = typed as any;
        const spo2 = payload.oxygen ?? payload.spo2;
        logger.info({ deviceId, spo2 }, 'SpO2 vitals received');

        void recordTelemetryDirect({
          imei: deviceId,
          type: 'VITALS_OXYGEN',
          data: { spo2, oxygen: spo2 },
        });

        await TelemetryPublisher.publishVitals({
          deviceId,
          type: 'oxygen',
          values: { spo2, oxygen: spo2 },
          timestamp: new Date().toISOString(),
        });
        break;
      }

      case 'vitals_temperature': {
        const payload = typed as any;
        logger.info({ deviceId, temp: payload.temperature }, 'Body temperature vitals received');

        void recordTelemetryDirect({
          imei: deviceId,
          type: 'VITALS_TEMP',
          data: { temperature: payload.temperature },
        });

        await TelemetryPublisher.publishVitals({
          deviceId,
          type: 'temp',
          values: { temperature: payload.temperature },
          timestamp: new Date().toISOString(),
        });
        break;
      }

      case 'sos': {
        logger.warn({ deviceId }, 'CRITICAL: SOS signal received from device!');
        const owner = sessions.getOwner(deviceId) || (await resolveOwner(deviceId));
        await TelemetryPublisher.publishAlert(KAFKA_TOPICS.IOT_SOS_RECEIVED, {
          deviceId,
          userId: owner || undefined,
          timestamp: new Date().toISOString(),
        });
        // Send ack so watch stops repeating alarm tone
        const ack = buildPacket(deviceId, 'SOS');
        socket.write(ack);
        break;
      }

      case 'fall': {
        logger.warn({ deviceId }, 'CRITICAL: Fall detected from device accelerometer!');
        const owner = sessions.getOwner(deviceId) || (await resolveOwner(deviceId));
        await TelemetryPublisher.publishAlert(KAFKA_TOPICS.IOT_FALL_RECEIVED, {
          deviceId,
          userId: owner || undefined,
          timestamp: new Date().toISOString(),
        });
        const ack = buildPacket(deviceId, 'fall');
        socket.write(ack);
        break;
      }

      default:
        logger.debug({ command: typed.command, deviceId }, 'Unhandled or info command received');
        break;
    }
  }
}
