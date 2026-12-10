import { describe, it, expect, vi } from 'vitest';
import { DevicesService } from '../src/devices/devices.service.js';
import { BleTelemetrySchema } from '../src/devices/dto/ble-telemetry.dto.js';

vi.mock('@carenest/shared-kafka', () => ({
  TypedProducer: class {
    publish = vi.fn().mockResolvedValue(undefined);
  },
}));

describe('DevicesService', () => {
  it('should be defined', () => {
    const mockRepo = {} as any;
    const mockActivation = {} as any;
    const service = new DevicesService(mockRepo, mockActivation);
    expect(service).toBeDefined();
  });

  it('recordBleTelemetry normalizes BLE payload and stores telemetry', async () => {
    const recordTelemetry = vi.fn().mockResolvedValue({ id: 'dev-uuid', deviceId: '1234567890' });
    const service = new DevicesService({ recordTelemetry } as any, {} as any);

    const res = await service.recordBleTelemetry('1234567890', 'user-1', {
      protocol: 'BLE_GATT_0x1810',
      systolic: 120,
      diastolic: 80,
      heartRate: 72,
      rawHex: '04 78 00 50 00 5F 00 48 00',
    });

    expect(recordTelemetry).toHaveBeenCalledWith({
      imei: '1234567890',
      battery: undefined,
      type: 'BLE_VITALS',
      data: expect.objectContaining({
        bloodPressureSystolic: 120,
        bloodPressureDiastolic: 80,
        heartRate: 72,
        protocol: 'BLE_GATT_0x1810',
        source: 'BLE_APP',
      }),
    });
    expect(res.success).toBe(true);
    expect(res.deviceId).toBe('1234567890');
  });

  it('BleTelemetrySchema rejects payload without any vital metric', () => {
    const parsed = BleTelemetrySchema.safeParse({ protocol: 'BLE_GATT_0x1810' });
    expect(parsed.success).toBe(false);
  });
});
