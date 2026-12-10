import { z } from 'zod';

export const BleTelemetrySchema = z
  .object({
    type: z.string().min(1).max(40).optional(),
    protocol: z.string().min(1).max(64).optional(),
    rawHex: z.string().max(256).optional(),
    measuredAt: z.string().datetime().optional(),
    battery: z.number().int().min(0).max(100).optional(),
    heartRate: z.number().min(20).max(260).optional(),
    systolic: z.number().min(40).max(300).optional(),
    bloodPressureSystolic: z.number().min(40).max(300).optional(),
    diastolic: z.number().min(20).max(200).optional(),
    bloodPressureDiastolic: z.number().min(20).max(200).optional(),
    spo2: z.number().min(50).max(100).optional(),
    oxygen: z.number().min(50).max(100).optional(),
    temperature: z.number().min(30).max(45).optional(),
    bodyTempC: z.number().min(30).max(45).optional(),
  })
  .refine(
    (d) =>
      d.heartRate !== undefined ||
      d.systolic !== undefined ||
      d.bloodPressureSystolic !== undefined ||
      d.diastolic !== undefined ||
      d.bloodPressureDiastolic !== undefined ||
      d.spo2 !== undefined ||
      d.oxygen !== undefined ||
      d.temperature !== undefined ||
      d.bodyTempC !== undefined,
    { message: 'At least one vital metric (heartRate, systolic/diastolic, spo2, temperature) is required' },
  );

export type BleTelemetryDto = z.infer<typeof BleTelemetrySchema>;
