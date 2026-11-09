import { Injectable } from '@nestjs/common';
import { getPrismaClient, PrismaClient, type Alert, type AlertStatus, type AlertSeverity, type AlertType } from '@carenest/database';

@Injectable()
export class AlertsRepository {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = getPrismaClient();
  }

  async create(data: {
    deviceId: string;
    subjectId?: string;
    type: AlertType;
    severity: AlertSeverity;
    occurredAt: Date;
    payload: any;
  }): Promise<Alert> {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(data.deviceId);
    const device = await this.prisma.device.findFirst({
      where: isUuid ? { OR: [{ id: data.deviceId }, { deviceId: data.deviceId }] } : { deviceId: data.deviceId },
    });
    const deviceUuid = device ? device.id : data.deviceId;

    let subjectId = data.subjectId;
    if (!subjectId && device) {
      const assignment = await this.prisma.deviceAssignment.findFirst({
        where: { deviceId: device.id, unassignedAt: null },
      });
      subjectId = assignment?.userId;
    }

    if (!subjectId) {
      const fallbackUser = await this.prisma.user.findFirst({ where: { role: 'BUYER' } });
      subjectId = fallbackUser?.id;
    }

    return (await this.prisma.alert.create({
      data: {
        deviceId: deviceUuid,
        subjectId: subjectId!,
        type: data.type,
        severity: data.severity,
        occurredAt: data.occurredAt,
        payload: (data.payload as any) || {},
        status: 'OPEN',
      },
    })) as unknown as Alert;
  }

  async findById(id: string): Promise<any> {
    return this.prisma.alert.findUnique({ where: { id } });
  }

  async listOpen(page = 1, pageSize = 50): Promise<any> {
    const skip = (page - 1) * pageSize;
    const [items, total] = await Promise.all([
      this.prisma.alert.findMany({
        where: { status: 'OPEN' },
        orderBy: [{ severity: 'desc' }, { receivedAt: 'desc' }],
        skip,
        take: pageSize,
      }),
      this.prisma.alert.count({ where: { status: 'OPEN' } }),
    ]);
    return { items, total, page, pageSize, hasMore: skip + items.length < total };
  }

  async listAdmin(page = 1, pageSize = 50, filters: any = {}): Promise<any> {
    const skip = (page - 1) * pageSize;
    const where: any = {};
    if (filters.severity) where.severity = filters.severity;
    if (filters.type) where.type = filters.type;
    if (filters.status) {
      where.status = filters.status === 'PENDING' ? 'OPEN' : filters.status;
    }
    const [items, total] = await Promise.all([
      this.prisma.alert.findMany({
        where,
        orderBy: { receivedAt: 'desc' },
        skip,
        take: pageSize,
      }),
      this.prisma.alert.count({ where }),
    ]);
    return { items, total, page, pageSize, hasMore: skip + items.length < total };
  }

  async listForSubject(subjectId: string, page = 1, pageSize = 20): Promise<any> {
    const skip = (page - 1) * pageSize;
    const [items, total] = await Promise.all([
      this.prisma.alert.findMany({
        where: { subjectId },
        orderBy: { receivedAt: 'desc' },
        skip,
        take: pageSize,
      }),
      this.prisma.alert.count({ where: { subjectId } }),
    ]);
    return { items, total, page, pageSize, hasMore: skip + items.length < total };
  }

  /** Count OPEN/ACKNOWLEDGED alerts per subject, for the given subject ids. */
  async countOpenBySubjects(subjectIds: string[]): Promise<Record<string, number>> {
    if (subjectIds.length === 0) return {};
    const groups = await this.prisma.alert.groupBy({
      by: ['subjectId'],
      where: { subjectId: { in: subjectIds }, status: { in: ['OPEN', 'ACKNOWLEDGED'] } },
      _count: { _all: true },
    });
    return Object.fromEntries(groups.map((g) => [g.subjectId, g._count._all]));
  }

  async updateStatus(id: string, status: AlertStatus, notes?: string): Promise<any> {
    const data: any = { status };
    if (status === 'ACKNOWLEDGED') data.acknowledgedAt = new Date();
    if (status === 'RESOLVED') data.resolvedAt = new Date();
    if (notes !== undefined) data.notes = notes;
    return this.prisma.alert.update({ where: { id }, data });
  }

  async findDeviceOwner(deviceId: string): Promise<{ deviceUuid: string; userId: string | null } | null> {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(deviceId);
    const device = await this.prisma.device.findFirst({
      where: isUuid ? { OR: [{ id: deviceId }, { deviceId }] } : { deviceId },
      include: { assignments: { where: { unassignedAt: null }, orderBy: { assignedAt: 'desc' } } },
    });
    if (!device) return null;
    let userId: string | null = device.assignments[0]?.userId ?? null;
    if (!userId) {
      const anyAssign = await this.prisma.deviceAssignment.findFirst({
        where: { deviceId: device.id },
        orderBy: { assignedAt: 'desc' },
      });
      userId = anyAssign?.userId ?? null;
    }
    return {
      deviceUuid: device.id,
      userId,
    };
  }

  async findActiveGeofencesForUser(userId: string): Promise<any[]> {
    return this.prisma.geofence.findMany({
      where: { userId, active: true, deletedAt: null },
    });
  }

  async findRecentOpenAlert(deviceUuid: string, type: AlertType, windowMs = 2 * 60 * 1000): Promise<Alert | null> {
    return (await this.prisma.alert.findFirst({
      where: {
        deviceId: deviceUuid,
        type,
        status: 'OPEN',
        occurredAt: { gte: new Date(Date.now() - windowMs) },
      },
    })) as unknown as Alert | null;
  }
}
