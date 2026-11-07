import { describe, it, expect, vi } from 'vitest';
import {
  assertCareAccess,
  resolveDeviceSubject,
  listCaregiverIdsFor,
  hasPermission,
  CareAccessDeniedError,
} from '../src/care-access.js';

function mockPrisma(caregiverRow: any = null, assignmentRow: any = null, caregiverRows: any[] = []) {
  return {
    caregiver: {
      findUnique: vi.fn().mockResolvedValue(caregiverRow),
      findMany: vi.fn().mockResolvedValue(caregiverRows),
    },
    deviceAssignment: {
      findFirst: vi.fn().mockResolvedValue(assignmentRow),
    },
  } as any;
}

describe('hasPermission', () => {
  it('allows when the key is missing (legacy/empty permissions)', () => {
    expect(hasPermission({}, 'viewHealth')).toBe(true);
    expect(hasPermission(null, 'viewHealth')).toBe(true);
    expect(hasPermission(undefined, 'viewHealth')).toBe(true);
  });

  it('honors an explicit false', () => {
    expect(hasPermission({ viewHealth: false }, 'viewHealth')).toBe(false);
  });

  it('honors an explicit true', () => {
    expect(hasPermission({ viewHealth: true }, 'viewHealth')).toBe(true);
  });
});

describe('assertCareAccess', () => {
  it('allows the subject to access their own data without a caregiver lookup', async () => {
    const prisma = mockPrisma();
    await expect(assertCareAccess(prisma, 'user-1', 'user-1', 'viewHealth')).resolves.toBeUndefined();
    expect(prisma.caregiver.findUnique).not.toHaveBeenCalled();
  });

  it('denies when no caregiver link exists', async () => {
    const prisma = mockPrisma(null);
    await expect(assertCareAccess(prisma, 'stranger', 'patient-1', 'viewHealth')).rejects.toThrow(CareAccessDeniedError);
  });

  it('denies when the link is still pending (not accepted)', async () => {
    const prisma = mockPrisma({ acceptedAt: null, revokedAt: null, permissions: { viewHealth: true } });
    await expect(assertCareAccess(prisma, 'caretaker-1', 'patient-1', 'viewHealth')).rejects.toThrow(CareAccessDeniedError);
  });

  it('denies when the link has been revoked', async () => {
    const prisma = mockPrisma({ acceptedAt: new Date(), revokedAt: new Date(), permissions: { viewHealth: true } });
    await expect(assertCareAccess(prisma, 'caretaker-1', 'patient-1', 'viewHealth')).rejects.toThrow(CareAccessDeniedError);
  });

  it('denies when the specific permission is explicitly false', async () => {
    const prisma = mockPrisma({ acceptedAt: new Date(), revokedAt: null, permissions: { viewHealth: false } });
    await expect(assertCareAccess(prisma, 'caretaker-1', 'patient-1', 'viewHealth')).rejects.toThrow(CareAccessDeniedError);
  });

  it('allows an accepted, non-revoked caregiver with the permission granted', async () => {
    const prisma = mockPrisma({ acceptedAt: new Date(), revokedAt: null, permissions: { viewHealth: true } });
    await expect(assertCareAccess(prisma, 'caretaker-1', 'patient-1', 'viewHealth')).resolves.toBeUndefined();
  });

  it('allows an accepted caregiver with legacy/empty permissions (defaults to allow)', async () => {
    const prisma = mockPrisma({ acceptedAt: new Date(), revokedAt: null, permissions: {} });
    await expect(assertCareAccess(prisma, 'caretaker-1', 'patient-1', 'manageDevices')).resolves.toBeUndefined();
  });
});

describe('resolveDeviceSubject', () => {
  it('returns null when there is no active assignment', async () => {
    const prisma = mockPrisma(null, null);
    await expect(resolveDeviceSubject(prisma, 'device-1')).resolves.toBeNull();
  });

  it('returns the assigned user id', async () => {
    const prisma = mockPrisma(null, { userId: 'patient-1' });
    await expect(resolveDeviceSubject(prisma, 'device-1')).resolves.toBe('patient-1');
  });
});

describe('listCaregiverIdsFor', () => {
  it('filters out caregivers without the permission', async () => {
    const prisma = mockPrisma(null, null, [
      { caretakerId: 'a', permissions: { receiveAlerts: true } },
      { caretakerId: 'b', permissions: { receiveAlerts: false } },
      { caretakerId: 'c', permissions: {} },
    ]);
    await expect(listCaregiverIdsFor(prisma, 'patient-1', 'receiveAlerts')).resolves.toEqual(['a', 'c']);
  });
});
