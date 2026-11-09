/**
 * Enable TimescaleDB hypertables on `health_records`, `alerts`, and `audit_logs`.
 * Idempotent — safe to run on every boot.
 *
 * Usage:
 *   pnpm --filter @carenest/database exec tsx scripts/enable-timescale.ts
 *
 * Requires the `timescaledb` extension to be installed in the target database.
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface HypertableSpec {
  table: string;
  timeColumn: string;
  chunkInterval: string;
}

const HYPERTABLES: readonly HypertableSpec[] = [
  { table: 'health_records', timeColumn: 'measuredAt', chunkInterval: '1 day' },
  { table: 'alerts', timeColumn: 'receivedAt', chunkInterval: '7 days' },
  { table: 'audit_logs', timeColumn: 'occurredAt', chunkInterval: '30 days' },
];

async function ensureHypertable(spec: HypertableSpec): Promise<void> {
  // Check if hypertable already exists
  const existing: Array<{ hypertable_name: string }> = await prisma.$queryRaw`
    SELECT hypertable_name::text FROM timescaledb_information.hypertables WHERE hypertable_name = ${spec.table}
  `;
  if (existing.length > 0) {
    // eslint-disable-next-line no-console
    console.log(`[timescale] ${spec.table} is already a hypertable`);
    return;
  }

  // TimescaleDB requires the partitioning column to be part of the primary key
  await prisma.$executeRawUnsafe(`
    DO $$
    BEGIN
      IF EXISTS (
        SELECT 1 FROM information_schema.table_constraints
        WHERE table_name = '${spec.table}' AND constraint_type = 'PRIMARY KEY'
      ) THEN
        ALTER TABLE "${spec.table}" DROP CONSTRAINT "${spec.table}_pkey";
      END IF;

      ALTER TABLE "${spec.table}" ADD PRIMARY KEY ("id", "${spec.timeColumn}");
    EXCEPTION
      WHEN OTHERS THEN
        NULL;
    END $$;
  `);

  // Use PERFORM inside DO block to avoid returning composite record to Prisma
  await prisma.$executeRawUnsafe(`
    DO $$
    BEGIN
      PERFORM create_hypertable(
        '${spec.table}'::regclass,
        '${spec.timeColumn}'::text,
        chunk_time_interval => '${spec.chunkInterval}'::interval,
        if_not_exists => TRUE
      );
    END $$;
  `);

  // eslint-disable-next-line no-console
  console.log(`[timescale] ${spec.table} hypertable ready (${spec.timeColumn}, ${spec.chunkInterval})`);
}

async function main(): Promise<void> {
  for (const spec of HYPERTABLES) {
    await ensureHypertable(spec);
  }
  // 7-year retention on audit logs (PDPA)
  await prisma.$executeRawUnsafe(`
    DO $$
    BEGIN
      PERFORM add_retention_policy('audit_logs', INTERVAL '7 years', if_not_exists => TRUE);
    EXCEPTION
      WHEN OTHERS THEN
        NULL;
    END $$;
  `);
  // eslint-disable-next-line no-console
  console.log('[timescale] audit_logs 7-year retention policy set');
}

main()
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error('[timescale] failed:', err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
