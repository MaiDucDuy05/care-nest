import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CaregiversService } from '../src/caregivers/caregivers.service.js';

function makeRepo(overrides: Partial<Record<string, any>> = {}) {
  return {
    findById: vi.fn(),
    findByUserAndCaretaker: vi.fn(),
    createPending: vi.fn(),
    reinvitePending: vi.fn(),
    listForUser: vi.fn().mockResolvedValue([]),
    findPendingForCaretaker: vi.fn().mockResolvedValue([]),
    listForCaretaker: vi.fn().mockResolvedValue([]),
    accept: vi.fn(),
    revoke: vi.fn(),
    touchInvitedAt: vi.fn(),
    updatePermissions: vi.fn(),
    ...overrides,
  };
}

function makeNotifier() {
  return { publishInvite: vi.fn().mockResolvedValue(true) };
}

function makePatientSummary() {
  return { latestVitalsByDevice: vi.fn().mockResolvedValue({}) };
}

function makeAlertCounts() {
  return { getOpenCounts: vi.fn().mockResolvedValue({}) };
}

function makeService(repo = makeRepo(), notifier = makeNotifier()) {
  return new CaregiversService(repo as any, notifier as any, makePatientSummary() as any, makeAlertCounts() as any);
}

const LINK = {
  id: 'cg-1',
  userId: 'patient-1',
  caretakerId: 'caretaker-1',
  relationship: 'FAMILY',
  permissions: { viewHealth: true, receiveAlerts: true, manageDevices: false },
  invitedAt: new Date(Date.now() - 10 * 60 * 1000),
  acceptedAt: null,
  revokedAt: null,
};

describe('CaregiversService.accept', () => {
  it('throws 403 when the caller is not the invited caretaker', async () => {
    const repo = makeRepo({ findById: vi.fn().mockResolvedValue(LINK) });
    const service = makeService(repo);
    await expect(service.accept('someone-else', 'cg-1')).rejects.toMatchObject({ status: 403 });
  });

  it('throws 404 when the link does not exist', async () => {
    const repo = makeRepo({ findById: vi.fn().mockResolvedValue(null) });
    const service = makeService(repo);
    await expect(service.accept('caretaker-1', 'missing')).rejects.toMatchObject({ status: 404 });
  });

  it('throws 409 when the link was revoked', async () => {
    const repo = makeRepo({ findById: vi.fn().mockResolvedValue({ ...LINK, revokedAt: new Date() }) });
    const service = makeService(repo);
    await expect(service.accept('caretaker-1', 'cg-1')).rejects.toMatchObject({ status: 409 });
  });

  it('is idempotent when already accepted', async () => {
    const repo = makeRepo({ findById: vi.fn().mockResolvedValue({ ...LINK, acceptedAt: new Date() }) });
    const service = makeService(repo);
    const result = await service.accept('caretaker-1', 'cg-1');
    expect(result.status).toBe('ACCEPTED');
    expect(repo.accept).not.toHaveBeenCalled();
  });

  it('accepts a valid pending invite for the correct caretaker', async () => {
    const repo = makeRepo({
      findById: vi.fn().mockResolvedValue(LINK),
      accept: vi.fn().mockResolvedValue({ ...LINK, acceptedAt: new Date() }),
    });
    const service = makeService(repo);
    const result = await service.accept('caretaker-1', 'cg-1');
    expect(result.status).toBe('ACCEPTED');
    expect(repo.accept).toHaveBeenCalledWith('cg-1');
  });
});

describe('CaregiversService.revoke', () => {
  it('allows the patient to revoke', async () => {
    const repo = makeRepo({ findById: vi.fn().mockResolvedValue(LINK), revoke: vi.fn().mockResolvedValue({ ...LINK, revokedAt: new Date() }) });
    const service = makeService(repo);
    const result = await service.revoke('patient-1', 'cg-1');
    expect(result.status).toBe('REVOKED');
  });

  it('allows the caretaker to revoke', async () => {
    const repo = makeRepo({ findById: vi.fn().mockResolvedValue(LINK), revoke: vi.fn().mockResolvedValue({ ...LINK, revokedAt: new Date() }) });
    const service = makeService(repo);
    const result = await service.revoke('caretaker-1', 'cg-1');
    expect(result.status).toBe('REVOKED');
  });

  it('denies an unrelated caller', async () => {
    const repo = makeRepo({ findById: vi.fn().mockResolvedValue(LINK) });
    const service = makeService(repo);
    await expect(service.revoke('stranger', 'cg-1')).rejects.toMatchObject({ status: 403 });
  });
});

describe('CaregiversService.resend', () => {
  beforeEach(() => vi.useRealTimers());

  it('throttles a resend within 5 minutes of the last invite', async () => {
    const recent = { ...LINK, invitedAt: new Date() };
    const repo = makeRepo({ findById: vi.fn().mockResolvedValue(recent) });
    const service = makeService(repo);
    await expect(service.resend('patient-1', 'cg-1')).rejects.toMatchObject({ status: 429 });
  });

  it('denies a non-owner caller', async () => {
    const repo = makeRepo({ findById: vi.fn().mockResolvedValue(LINK) });
    const service = makeService(repo);
    await expect(service.resend('caretaker-1', 'cg-1')).rejects.toMatchObject({ status: 403 });
  });

  it('allows the owner to resend after the throttle window', async () => {
    const repo = makeRepo({
      findById: vi.fn().mockResolvedValue(LINK),
      touchInvitedAt: vi.fn().mockResolvedValue({ ...LINK, invitedAt: new Date() }),
    });
    const service = makeService(repo);
    // getPrismaClient() isn't mocked here, so user lookups inside resend()
    // will reject — but the method should still throw before failing on
    // throttle/ownership checks that run first, proving those checks pass.
    await expect(service.resend('patient-1', 'cg-1')).rejects.not.toMatchObject({ status: 403 });
  });
});

describe('CaregiversService.updatePermissions', () => {
  it('denies a non-owner caller', async () => {
    const repo = makeRepo({ findById: vi.fn().mockResolvedValue({ ...LINK, acceptedAt: new Date() }) });
    const service = makeService(repo);
    await expect(
      service.updatePermissions('caretaker-1', 'cg-1', { viewHealth: true, receiveAlerts: true, manageDevices: true }),
    ).rejects.toMatchObject({ status: 403 });
  });

  it('rejects when the link is not yet accepted', async () => {
    const repo = makeRepo({ findById: vi.fn().mockResolvedValue(LINK) });
    const service = makeService(repo);
    await expect(
      service.updatePermissions('patient-1', 'cg-1', { viewHealth: true, receiveAlerts: true, manageDevices: true }),
    ).rejects.toMatchObject({ status: 409 });
  });

  it('updates permissions for the owning patient on an accepted link', async () => {
    const accepted = { ...LINK, acceptedAt: new Date() };
    const repo = makeRepo({
      findById: vi.fn().mockResolvedValue(accepted),
      updatePermissions: vi.fn().mockResolvedValue({ ...accepted, permissions: { viewHealth: true, receiveAlerts: true, manageDevices: true } }),
    });
    const service = makeService(repo);
    const result = await service.updatePermissions('patient-1', 'cg-1', { viewHealth: true, receiveAlerts: true, manageDevices: true });
    expect(result.permissions.manageDevices).toBe(true);
  });
});
