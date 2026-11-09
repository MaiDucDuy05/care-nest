import { describe, it, expect, vi } from 'vitest';
import { AlertsService } from '../src/alerts/alerts.service.js';

function makeRepo(overrides: Partial<Record<string, any>> = {}) {
  return {
    create: vi.fn(),
    findById: vi.fn(),
    listOpen: vi.fn(),
    listAdmin: vi.fn(),
    listForSubject: vi.fn().mockResolvedValue({ items: [], total: 0 }),
    countOpenBySubjects: vi.fn().mockResolvedValue({}),
    updateStatus: vi.fn(),
    ...overrides,
  };
}

function makeCareAccess(allow: boolean) {
  return {
    assertSubjectAccess: vi.fn().mockImplementation(async () => {
      if (!allow) {
        const err: any = new Error('denied');
        err.status = 403;
        throw err;
      }
    }),
  };
}

function makeService(repo = makeRepo(), careAccess = makeCareAccess(true)) {
  const realtime = { broadcastToSubject: vi.fn() } as any;
  const eventPublisher = { publishAlertTriggered: vi.fn() } as any;
  return new AlertsService(repo as any, realtime, eventPublisher, careAccess as any);
}

const ALERT = { id: 'alert-1', subjectId: 'patient-1', status: 'OPEN' };

describe('AlertsService.listForSubjectChecked', () => {
  it('denies a caller without receiveAlerts access', async () => {
    const careAccess = makeCareAccess(false);
    const service = makeService(makeRepo(), careAccess);
    await expect(service.listForSubjectChecked('stranger', 'patient-1')).rejects.toMatchObject({ status: 403 });
  });

  it('allows a caller with access', async () => {
    const service = makeService();
    await expect(service.listForSubjectChecked('caretaker-1', 'patient-1')).resolves.toEqual({ items: [], total: 0 });
  });
});

describe('AlertsService.getByIdChecked', () => {
  it('404s when the alert does not exist', async () => {
    const repo = makeRepo({ findById: vi.fn().mockResolvedValue(null) });
    const service = makeService(repo);
    await expect(service.getByIdChecked('caller', 'missing')).rejects.toMatchObject({ status: 404 });
  });

  it('403s when the caller lacks access to the alert subject', async () => {
    const repo = makeRepo({ findById: vi.fn().mockResolvedValue(ALERT) });
    const service = makeService(repo, makeCareAccess(false));
    await expect(service.getByIdChecked('stranger', 'alert-1')).rejects.toMatchObject({ status: 403 });
  });
});

describe('AlertsService.updateStatus', () => {
  it('403s when the caller lacks access to the alert subject', async () => {
    const repo = makeRepo({ findById: vi.fn().mockResolvedValue(ALERT) });
    const service = makeService(repo, makeCareAccess(false));
    await expect(service.updateStatus('stranger', 'alert-1', { status: 'ACKNOWLEDGED' } as any)).rejects.toMatchObject({ status: 403 });
    expect(repo.updateStatus).not.toHaveBeenCalled();
  });

  it('updates status when access is granted', async () => {
    const repo = makeRepo({ findById: vi.fn().mockResolvedValue(ALERT), updateStatus: vi.fn().mockResolvedValue({ ...ALERT, status: 'ACKNOWLEDGED' }) });
    const service = makeService(repo);
    const result = await service.updateStatus('caretaker-1', 'alert-1', { status: 'ACKNOWLEDGED' } as any);
    expect(result.status).toBe('ACKNOWLEDGED');
  });
});

describe('AlertsService.getOpenCountsForSubjects', () => {
  it('silently drops subject ids the caller cannot access', async () => {
    const careAccess = {
      assertSubjectAccess: vi
        .fn()
        .mockImplementationOnce(async () => undefined)
        .mockImplementationOnce(async () => {
          throw Object.assign(new Error('denied'), { status: 403 });
        }),
    };
    const repo = makeRepo({ countOpenBySubjects: vi.fn().mockResolvedValue({ 'patient-1': 2 }) });
    const service = makeService(repo, careAccess as any);
    const result = await service.getOpenCountsForSubjects('caretaker-1', ['patient-1', 'patient-2']);
    expect(result).toEqual({ 'patient-1': 2 });
    expect(repo.countOpenBySubjects).toHaveBeenCalledWith(['patient-1']);
  });
});
