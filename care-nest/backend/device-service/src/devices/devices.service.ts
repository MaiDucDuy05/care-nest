import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { KAFKA_TOPICS } from '@carenest/shared-config';
import { TypedProducer } from '@carenest/shared-kafka';
import { DevicesRepository } from './devices.repository.js';
import { RegisterDeviceDto } from './dto/register-device.dto.js';
import { BleTelemetryDto } from './dto/ble-telemetry.dto.js';
import { ActivationService } from '../activation/activation.service.js';
import type { Device, DeviceActivationCode } from '@carenest/database';

@Injectable()
export class DevicesService {
  private readonly logger = new Logger(DevicesService.name);
  private readonly producer = new TypedProducer('device-service-ble');

  constructor(
    private readonly devicesRepository: DevicesRepository,
    private readonly activationService: ActivationService
  ) {}

  async listDevices(page = 1, pageSize = 20) {
    const skip = (page - 1) * pageSize;
    const { items, total } = await this.devicesRepository.findMany(skip, pageSize);
    return {
      items,
      total,
      page,
      pageSize,
      hasMore: skip + items.length < total,
    };
  }

  async getDeviceById(id: string) {
    const device = await this.devicesRepository.findById(id);
    if (!device) {
      throw new NotFoundException(`Không tìm thấy thiết bị có id ${id}`);
    }
    return device;
  }

  async registerDevice(dto: RegisterDeviceDto) {
    const existing = await this.devicesRepository.findByImei(dto.deviceId);
    if (existing) {
      throw new ConflictException(`Thiết bị với IMEI ${dto.deviceId} đã tồn tại`);
    }
    return this.devicesRepository.create(dto);
  }

  async updateHeartbeat(deviceId: string, battery?: number) {
    return this.devicesRepository.updateHeartbeat(deviceId, battery);
  }

  async recordTelemetry(body: {
    imei: string;
    battery?: number;
    type?: string;
    data?: any;
  }) {
    return this.devicesRepository.recordTelemetry(body);
  }

  /**
   * Ingest vital signs decoded by the CareNest BLE mobile companion app.
   * Stores the reading in PostgreSQL/TimescaleDB and publishes a flat vitals
   * event to Kafka so alert-service evaluates thresholds in real time.
   */
  async recordBleTelemetry(idOrImei: string, subjectId: string, dto: BleTelemetryDto) {
    const systolic = dto.bloodPressureSystolic ?? dto.systolic;
    const diastolic = dto.bloodPressureDiastolic ?? dto.diastolic;
    const spo2 = dto.spo2 ?? dto.oxygen;
    const temperature = dto.temperature ?? dto.bodyTempC;

    const recordData: Record<string, unknown> = {
      ...(dto.heartRate !== undefined && { heartRate: dto.heartRate }),
      ...(systolic !== undefined && { bloodPressureSystolic: systolic }),
      ...(diastolic !== undefined && { bloodPressureDiastolic: diastolic }),
      ...(spo2 !== undefined && { spo2 }),
      ...(temperature !== undefined && { temperature }),
      ...(dto.protocol && { protocol: dto.protocol }),
      ...(dto.rawHex && { rawHex: dto.rawHex }),
      source: 'BLE_APP',
    };

    const updated = await this.devicesRepository.recordTelemetry({
      imei: idOrImei,
      battery: dto.battery,
      type: dto.type || 'BLE_VITALS',
      data: recordData,
    });

    if (!updated) {
      throw new NotFoundException(`Thiết bị ${idOrImei} không tồn tại`);
    }

    if (process.env.KAFKA_BROKERS) {
      // Non-blocking publish with timeout so a down Kafka broker never stalls HTTP telemetry ingestion
      void Promise.race([
        this.producer.publish(
          KAFKA_TOPICS.IOT_VITALS_RECEIVED,
          {
            deviceId: updated.deviceId,
            userId: subjectId,
            ...(dto.heartRate !== undefined && { heartRate: dto.heartRate }),
            ...(systolic !== undefined && { systolic }),
            ...(diastolic !== undefined && { diastolic }),
            ...(spo2 !== undefined && { oxygen: spo2 }),
            ...(temperature !== undefined && { bodyTempC: temperature }),
            measuredAt: dto.measuredAt || new Date().toISOString(),
            source: 'BLE_APP',
          },
          { key: updated.deviceId }
        ),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Kafka publish timeout')), 2000)),
      ]).catch((err: any) => {
        this.logger.warn(`Failed to publish BLE vitals to Kafka: ${err.message}`);
      });
    }

    return {
      success: true,
      deviceId: updated.deviceId,
      recorded: recordData,
    };
  }

  isLive(deviceIdOrImei: string): boolean {
    return this.devicesRepository.isLive(deviceIdOrImei);
  }

  setDisconnected(imei: string) {
    this.devicesRepository.setDisconnected(imei);
  }

  /**
   * Admin-only provisioning. Delegates to ActivationService for IMEI
   * validation + DB-side uniqueness check. Returns the created Device.
   */
  async provision(deviceId: string, model?: string, firmware?: string): Promise<Device> {
    return this.activationService.provisionDevice({ deviceId, model, firmware });
  }

  /**
   * Issue an activation code for a delivered order. The buyer redeems
   * the returned token from the activation page. Multiple IMEIs per
   * code are supported so a single order with N devices produces one
   * code that binds all of them.
   */
  async issueActivationCode(
    orderId: string,
    userId: string,
    imeiList: string[]
  ): Promise<DeviceActivationCode> {
    if (!orderId) throw new BadRequestException('orderId is required');
    if (!userId) throw new BadRequestException('userId is required');
    return this.activationService.createActivationCode({ orderId, userId, imeiList });
  }

  async getLatestVitals(idOrImei: string) {
    return this.devicesRepository.getLatestVitals(idOrImei);
  }

  async getTelemetryHistory(idOrImei: string, from?: string, to?: string, limit = 50) {
    return this.devicesRepository.getTelemetryHistory(idOrImei, from, to, limit);
  }
}
