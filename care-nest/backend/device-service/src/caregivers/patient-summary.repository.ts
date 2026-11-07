import { Injectable } from '@nestjs/common';
import { getPrismaClient, PrismaClient } from '@carenest/database';

export interface LatestVitalsSnapshot {
  heartRate?: number;
  spo2?: number;
  bpSys?: number;
  bpDia?: number;
  temp?: number;
  measuredAt: string;
}

const LOOKBACK_MS = 24 * 60 * 60 * 1000;

@Injectable()
export class PatientSummaryRepository {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = getPrismaClient();
  }

  /**
   * Latest vitals reading per device (within the last 24h), in one query.
   * Mirrors the same `data.*` shape used by devices.repository#getLatestVitals.
   */
  async latestVitalsByDevice(deviceIds: string[]): Promise<Record<string, LatestVitalsSnapshot>> {
    if (deviceIds.length === 0) return {};
    const records = await this.prisma.healthRecord.findMany({
      where: { deviceId: { in: deviceIds }, measuredAt: { gte: new Date(Date.now() - LOOKBACK_MS) } },
      orderBy: { measuredAt: 'desc' },
      distinct: ['deviceId'],
    });

    const out: Record<string, LatestVitalsSnapshot> = {};
    for (const r of records) {
      const d = (r.data as Record<string, unknown>) || {};
      out[r.deviceId] = {
        heartRate: d.heartRate as number | undefined,
        spo2: d.spo2 as number | undefined,
        bpSys: d.bloodPressureSystolic as number | undefined,
        bpDia: d.bloodPressureDiastolic as number | undefined,
        temp: d.temperature as number | undefined,
        measuredAt: r.measuredAt.toISOString(),
      };
    }
    return out;
  }
}
