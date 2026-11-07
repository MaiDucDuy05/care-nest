import { Injectable, Logger } from '@nestjs/common';

const REQUEST_TIMEOUT_MS = 2000;

/**
 * Fetches open-alert counts from alert-service over plain HTTP, forwarding
 * the caller's own JWT (no service-to-service secret needed — the forwarded
 * token is the only credential, and alert-service re-checks access itself).
 * Fails open (returns {}) on any error so a flaky alert-service never
 * breaks the caregiver overview page.
 */
@Injectable()
export class AlertCountsClient {
  private readonly logger = new Logger(AlertCountsClient.name);
  private readonly baseUrl = process.env.ALERT_SERVICE_URL || 'http://localhost:3007';

  async getOpenCounts(subjectIds: string[], authorizationHeader: string | undefined): Promise<Record<string, number>> {
    if (subjectIds.length === 0 || !authorizationHeader) return {};

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const url = `${this.baseUrl}/api/v1/alerts/counts?subjectIds=${encodeURIComponent(subjectIds.join(','))}`;
      const res = await fetch(url, {
        headers: { Authorization: authorizationHeader },
        signal: controller.signal,
      });
      if (!res.ok) {
        this.logger.warn(`alert-counts request failed: HTTP ${res.status}`);
        return {};
      }
      return (await res.json()) as Record<string, number>;
    } catch (err: any) {
      this.logger.warn(`alert-counts request error: ${err.message}`);
      return {};
    } finally {
      clearTimeout(timeout);
    }
  }
}
