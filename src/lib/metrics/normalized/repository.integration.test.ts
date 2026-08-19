import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { Pool } from "pg";
import { upsertChannel } from "@/lib/content/repository";
import { upsertContent } from "@/lib/content/repository";
import { upsertMetricObservation } from "@/lib/metrics/observations/repository";
import { MOCK_NORMALIZED_FIXTURES } from "./fixtures";
import * as repository from "./repository";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error(
    "DATABASE_URL is required for normalized metric integration tests.",
  );
}

const TEST_WORKSPACE_ID = "00000000-0000-4000-8000-000000000006";
const pool = new Pool({ connectionString, max: 2 });

let testContentId: string;
let testObsIdPositive: string;
let testObsIdZero: string;
let testObsIdUnavailable: string;
let testObsIdPermissionDenied: string;

beforeAll(async () => {
  // Ensure the test workspace exists
  await pool.query(
    `INSERT INTO workspaces (id, slug, name)
     VALUES ($1, $2, $3)
     ON CONFLICT (id) DO NOTHING`,
    [
      TEST_WORKSPACE_ID,
      "norm-integration-workspace",
      "Normalized Integration Test",
    ],
  );

  // Clean up any leftovers from prior runs
  await pool.query(
    `DELETE FROM normalized_metrics
     WHERE content_id IN (
       SELECT c.id FROM contents c
       JOIN channels ch ON c.channel_id = ch.id
       WHERE ch.workspace_id = $1
     )`,
    [TEST_WORKSPACE_ID],
  );
  await pool.query(
    `DELETE FROM metric_observations
     WHERE content_id IN (
       SELECT c.id FROM contents c
       JOIN channels ch ON c.channel_id = ch.id
       WHERE ch.workspace_id = $1
     )`,
    [TEST_WORKSPACE_ID],
  );
  await pool.query(
    `DELETE FROM contents
     WHERE channel_id IN (
       SELECT id FROM channels WHERE workspace_id = $1
     )`,
    [TEST_WORKSPACE_ID],
  );
  await pool.query("DELETE FROM channels WHERE workspace_id = $1", [
    TEST_WORKSPACE_ID,
  ]);

  // Create test channel
  const channel = await upsertChannel(
    {
      workspaceId: TEST_WORKSPACE_ID,
      platform: "youtube",
      externalChannelId: "norm_test_yt_channel",
      displayName: "Normalized Test Channel",
      timezone: "Asia/Ho_Chi_Minh",
    },
    pool,
  );

  // Create test content
  const content = await upsertContent(
    {
      channelId: channel.id,
      externalContentId: "norm_test_yt_video",
      contentType: "video",
      title: "Normalized Test Video",
      publishedAt: new Date("2026-08-19T01:00:00.000Z"),
      durationSeconds: 300,
    },
    pool,
  );
  testContentId = content.id;

  // Create source observations
  const obsPositive = await upsertMetricObservation(
    {
      contentId: testContentId,
      metricDefinitionId: "youtube.views.v1",
      observedAt: new Date("2026-08-19T02:00:00.000Z"),
      contentAgeSeconds: 3600,
      status: "available",
      numericValue: "1250",
    },
    pool,
  );
  testObsIdPositive = obsPositive.id;

  const obsZero = await upsertMetricObservation(
    {
      contentId: testContentId,
      metricDefinitionId: "youtube.views.v1",
      observedAt: new Date("2026-08-19T01:00:00.000Z"),
      contentAgeSeconds: 0,
      status: "available",
      numericValue: "0",
    },
    pool,
  );
  testObsIdZero = obsZero.id;

  const obsUnavailable = await upsertMetricObservation(
    {
      contentId: testContentId,
      metricDefinitionId: "tiktok.views.v1",
      observedAt: new Date("2026-08-19T03:00:00.000Z"),
      contentAgeSeconds: 7200,
      status: "not_available",
      numericValue: null,
    },
    pool,
  );
  testObsIdUnavailable = obsUnavailable.id;

  const obsPermissionDenied = await upsertMetricObservation(
    {
      contentId: testContentId,
      metricDefinitionId: "facebook.reach.v1",
      observedAt: new Date("2026-08-19T04:00:00.000Z"),
      contentAgeSeconds: 10800,
      status: "permission_denied",
      numericValue: null,
    },
    pool,
  );
  testObsIdPermissionDenied = obsPermissionDenied.id;
});

afterAll(async () => {
  await pool.query(
    `DELETE FROM normalized_metrics
     WHERE content_id IN (
       SELECT c.id FROM contents c
       JOIN channels ch ON c.channel_id = ch.id
       WHERE ch.workspace_id = $1
     )`,
    [TEST_WORKSPACE_ID],
  );
  await pool.query(
    `DELETE FROM metric_observations
     WHERE content_id IN (
       SELECT c.id FROM contents c
       JOIN channels ch ON c.channel_id = ch.id
       WHERE ch.workspace_id = $1
     )`,
    [TEST_WORKSPACE_ID],
  );
  await pool.query(
    `DELETE FROM contents
     WHERE channel_id IN (
       SELECT id FROM channels WHERE workspace_id = $1
     )`,
    [TEST_WORKSPACE_ID],
  );
  await pool.query("DELETE FROM channels WHERE workspace_id = $1", [
    TEST_WORKSPACE_ID,
  ]);
  await pool.query("DELETE FROM workspaces WHERE id = $1", [TEST_WORKSPACE_ID]);
  await pool.end();
});

describe("Normalized metric repository integration tests", () => {
  it("1. inserts an available normalized result and verifies fields", async () => {
    const fixture = MOCK_NORMALIZED_FIXTURES[0]!;
    const inserted = await repository.upsertNormalizedMetric(
      {
        contentId: testContentId,
        metricDefinitionId: fixture.metricDefinitionId,
        sourceObservationId: testObsIdPositive,
        normalizationKind: fixture.normalizationKind,
        normalizationVersion: fixture.normalizationVersion,
        targetAgeSeconds: fixture.targetAgeSeconds,
        status: fixture.status,
        numericValue: fixture.numericValue,
      },
      pool,
    );

    expect(inserted.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
    expect(inserted.contentId).toBe(testContentId);
    expect(inserted.metricDefinitionId).toBe("youtube.views.v1");
    expect(inserted.sourceObservationId).toBe(testObsIdPositive);
    expect(inserted.normalizationKind).toBe("identity");
    expect(inserted.normalizationVersion).toBe(1);
    expect(inserted.targetAgeSeconds).toBeNull();
    expect(inserted.status).toBe("available");
    expect(inserted.numericValue).toBe("1250");
    expect(inserted.calculatedAt).toBeInstanceOf(Date);
    expect(inserted.createdAt).toBeInstanceOf(Date);
  });

  it("2. roundtrips numeric decimal values without precision loss", async () => {
    const decimalValue = "98.75";
    const inserted = await repository.upsertNormalizedMetric(
      {
        contentId: testContentId,
        metricDefinitionId: "youtube.views.v1",
        sourceObservationId: testObsIdPositive,
        normalizationKind: "identity",
        normalizationVersion: 10,
        targetAgeSeconds: null,
        status: "available",
        numericValue: decimalValue,
      },
      pool,
    );

    expect(inserted.numericValue).toBe(decimalValue);

    // Exact fractional decimal roundtrip
    const fracInserted = await repository.upsertNormalizedMetric(
      {
        contentId: testContentId,
        metricDefinitionId: "youtube.views.v1",
        sourceObservationId: testObsIdPositive,
        normalizationKind: "identity",
        normalizationVersion: 11,
        targetAgeSeconds: null,
        status: "available",
        numericValue: "0.125",
      },
      pool,
    );
    expect(fracInserted.numericValue).toBe("0.125");
  });

  it("3. preserves zero exactly as '0' (distinct from null)", async () => {
    const fixture = MOCK_NORMALIZED_FIXTURES[1]!;
    const inserted = await repository.upsertNormalizedMetric(
      {
        contentId: testContentId,
        metricDefinitionId: fixture.metricDefinitionId,
        sourceObservationId: testObsIdZero,
        normalizationKind: fixture.normalizationKind,
        normalizationVersion: fixture.normalizationVersion,
        targetAgeSeconds: fixture.targetAgeSeconds,
        status: fixture.status,
        numericValue: fixture.numericValue,
      },
      pool,
    );

    expect(inserted.numericValue).toBe("0");
    expect(inserted.numericValue).not.toBeNull();
    expect(inserted.status).toBe("available");
  });

  it("4. persists not_available normalized metric with null numeric value", async () => {
    const fixture = MOCK_NORMALIZED_FIXTURES[3]!;
    const inserted = await repository.upsertNormalizedMetric(
      {
        contentId: testContentId,
        metricDefinitionId: fixture.metricDefinitionId,
        sourceObservationId: testObsIdUnavailable,
        normalizationKind: fixture.normalizationKind,
        normalizationVersion: fixture.normalizationVersion,
        targetAgeSeconds: fixture.targetAgeSeconds,
        status: fixture.status,
        numericValue: fixture.numericValue,
      },
      pool,
    );

    expect(inserted.status).toBe("not_available");
    expect(inserted.numericValue).toBeNull();
  });

  it("5. persists permission_denied normalized metric with null numeric value", async () => {
    const fixture = MOCK_NORMALIZED_FIXTURES[2]!;
    const inserted = await repository.upsertNormalizedMetric(
      {
        contentId: testContentId,
        metricDefinitionId: fixture.metricDefinitionId,
        sourceObservationId: testObsIdPermissionDenied,
        normalizationKind: fixture.normalizationKind,
        normalizationVersion: fixture.normalizationVersion,
        targetAgeSeconds: fixture.targetAgeSeconds,
        status: fixture.status,
        numericValue: fixture.numericValue,
      },
      pool,
    );

    expect(inserted.status).toBe("permission_denied");
    expect(inserted.numericValue).toBeNull();
  });

  it("6. enforces foreign key to metric_observation (rejects non-existent observation)", async () => {
    const nonExistentObsId = "00000000-0000-4000-8000-000000000999";
    await expect(
      repository.upsertNormalizedMetric(
        {
          contentId: testContentId,
          metricDefinitionId: "youtube.views.v1",
          sourceObservationId: nonExistentObsId,
          normalizationKind: "identity",
          normalizationVersion: 1,
          targetAgeSeconds: null,
          status: "available",
          numericValue: "100",
        },
        pool,
      ),
    ).rejects.toThrow();
  });

  it("7. enforces foreign key to content", async () => {
    const nonExistentContentId = "00000000-0000-4000-8000-000000000999";
    await expect(
      repository.upsertNormalizedMetric(
        {
          contentId: nonExistentContentId,
          metricDefinitionId: "youtube.views.v1",
          sourceObservationId: testObsIdPositive,
          normalizationKind: "identity",
          normalizationVersion: 90,
          targetAgeSeconds: null,
          status: "available",
          numericValue: "100",
        },
        pool,
      ),
    ).rejects.toThrow();
  });

  it("8. enforces foreign key to metric_definition", async () => {
    await expect(
      repository.upsertNormalizedMetric(
        {
          contentId: testContentId,
          metricDefinitionId: "non_existent_metric.v1",
          sourceObservationId: testObsIdPositive,
          normalizationKind: "identity",
          normalizationVersion: 91,
          targetAgeSeconds: null,
          status: "available",
          numericValue: "100",
        },
        pool,
      ),
    ).rejects.toThrow();
  });

  it("9. idempotent upsert updates calculated value without duplicate rows", async () => {
    const first = await repository.upsertNormalizedMetric(
      {
        contentId: testContentId,
        metricDefinitionId: "youtube.views.v1",
        sourceObservationId: testObsIdPositive,
        normalizationKind: "identity",
        normalizationVersion: 20,
        targetAgeSeconds: null,
        status: "available",
        numericValue: "1250",
      },
      pool,
    );

    // Re-run with updated value
    const second = await repository.upsertNormalizedMetric(
      {
        contentId: testContentId,
        metricDefinitionId: "youtube.views.v1",
        sourceObservationId: testObsIdPositive,
        normalizationKind: "identity",
        normalizationVersion: 20,
        targetAgeSeconds: null,
        status: "available",
        numericValue: "1260",
      },
      pool,
    );

    expect(first.id).toBe(second.id);
    expect(second.numericValue).toBe("1260");

    const { rows } = await pool.query<{ count: string }>(
      `SELECT COUNT(*) AS count FROM normalized_metrics
       WHERE source_observation_id = $1
         AND normalization_kind    = $2
         AND normalization_version = $3
         AND target_age_seconds IS NULL`,
      [testObsIdPositive, "identity", 20],
    );
    expect(Number(rows[0]?.count)).toBe(1);
  });

  it("10. allows different normalization versions to coexist", async () => {
    const v1 = await repository.upsertNormalizedMetric(
      {
        contentId: testContentId,
        metricDefinitionId: "youtube.views.v1",
        sourceObservationId: testObsIdPositive,
        normalizationKind: "identity",
        normalizationVersion: 30,
        targetAgeSeconds: null,
        status: "available",
        numericValue: "100",
      },
      pool,
    );

    const v2 = await repository.upsertNormalizedMetric(
      {
        contentId: testContentId,
        metricDefinitionId: "youtube.views.v1",
        sourceObservationId: testObsIdPositive,
        normalizationKind: "identity",
        normalizationVersion: 31,
        targetAgeSeconds: null,
        status: "available",
        numericValue: "100",
      },
      pool,
    );

    expect(v1.id).not.toBe(v2.id);
  });

  it("11. allows different observations to coexist", async () => {
    const n1 = await repository.upsertNormalizedMetric(
      {
        contentId: testContentId,
        metricDefinitionId: "youtube.views.v1",
        sourceObservationId: testObsIdPositive,
        normalizationKind: "identity",
        normalizationVersion: 40,
        targetAgeSeconds: null,
        status: "available",
        numericValue: "1250",
      },
      pool,
    );

    const n2 = await repository.upsertNormalizedMetric(
      {
        contentId: testContentId,
        metricDefinitionId: "youtube.views.v1",
        sourceObservationId: testObsIdZero,
        normalizationKind: "identity",
        normalizationVersion: 40,
        targetAgeSeconds: null,
        status: "available",
        numericValue: "0",
      },
      pool,
    );

    expect(n1.id).not.toBe(n2.id);
  });

  it("12. lists normalized metrics in deterministic order (calculated_at DESC, id ASC)", async () => {
    const list = await repository.listNormalizedMetrics(
      { contentId: testContentId },
      pool,
    );

    expect(list.length).toBeGreaterThanOrEqual(2);
    for (let i = 1; i < list.length; i++) {
      expect(list[i]!.calculatedAt.getTime()).toBeLessThanOrEqual(
        list[i - 1]!.calculatedAt.getTime(),
      );
    }
  });

  it("13. lookup by identity preserves full provenance chain", async () => {
    const targetAge = 3600;
    const inserted = await repository.upsertNormalizedMetric(
      {
        contentId: testContentId,
        metricDefinitionId: "youtube.views.v1",
        sourceObservationId: testObsIdPositive,
        normalizationKind: "identity",
        normalizationVersion: 50,
        targetAgeSeconds: targetAge,
        status: "available",
        numericValue: "1250",
      },
      pool,
    );

    const found = await repository.getNormalizedMetricByIdentity(
      testObsIdPositive,
      "identity",
      50,
      targetAge,
      pool,
    );

    expect(found).not.toBeNull();
    expect(found?.id).toBe(inserted.id);
    expect(found?.sourceObservationId).toBe(testObsIdPositive);
    expect(found?.targetAgeSeconds).toBe(3600);
  });

  it("14. returns null for unknown normalized metric lookup", async () => {
    const result = await repository.getNormalizedMetricByIdentity(
      testObsIdPositive,
      "identity",
      999,
      null,
      pool,
    );
    expect(result).toBeNull();
  });

  it("15. does NOT duplicate metric definition metadata in normalized_metrics table", async () => {
    const { rows } = await pool.query<{ column_name: string }>(
      `SELECT column_name FROM information_schema.columns
       WHERE table_name = 'normalized_metrics'`,
    );
    const columnNames = rows.map((r) => r.column_name);

    expect(columnNames).not.toContain("display_name");
    expect(columnNames).not.toContain("unit");
    expect(columnNames).not.toContain("description");
    expect(columnNames).not.toContain("formula");
  });

  it("16. protects source observation provenance with ON DELETE RESTRICT", async () => {
    // Attempting to delete the source observation must be rejected by foreign key
    await expect(
      pool.query("DELETE FROM metric_observations WHERE id = $1", [
        testObsIdPositive,
      ]),
    ).rejects.toThrow();
  });
});
