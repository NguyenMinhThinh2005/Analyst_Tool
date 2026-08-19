import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { Pool } from "pg";
import { upsertChannel } from "@/lib/content/repository";
import { upsertContent } from "@/lib/content/repository";
import { insertRawApiSnapshot } from "@/lib/snapshots/repository";
import { calculateContentAgeSeconds } from "./content-age";
import { MOCK_OBSERVATION_FIXTURES } from "./fixtures";
import * as repository from "./repository";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error(
    "DATABASE_URL is required for metric observation integration tests.",
  );
}

const TEST_WORKSPACE_ID = "00000000-0000-4000-8000-000000000005";
const pool = new Pool({ connectionString, max: 2 });

let testChannelId: string;
let testContentId: string;
let testContentPublishedAt: Date;
let testSnapshotId: string;

beforeAll(async () => {
  // Ensure the test workspace exists
  await pool.query(
    `INSERT INTO workspaces (id, slug, name)
     VALUES ($1, $2, $3)
     ON CONFLICT (id) DO NOTHING`,
    [
      TEST_WORKSPACE_ID,
      "obs-integration-workspace",
      "Observation Integration Test",
    ],
  );

  // Clean up any leftovers from previous interrupted runs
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
  await pool.query("DELETE FROM raw_api_snapshots WHERE workspace_id = $1", [
    TEST_WORKSPACE_ID,
  ]);
  await pool.query("DELETE FROM channels WHERE workspace_id = $1", [
    TEST_WORKSPACE_ID,
  ]);

  // Create test channel
  const channel = await upsertChannel(
    {
      workspaceId: TEST_WORKSPACE_ID,
      platform: "youtube",
      externalChannelId: "obs_test_yt_channel",
      displayName: "Observation Test Channel",
      timezone: "Asia/Ho_Chi_Minh",
    },
    pool,
  );
  testChannelId = channel.id;

  // Create test content published at 2026-08-19T01:00:00.000Z
  testContentPublishedAt = new Date("2026-08-19T01:00:00.000Z");
  const content = await upsertContent(
    {
      channelId: testChannelId,
      externalContentId: "obs_test_yt_video",
      contentType: "video",
      title: "Observation Test Video",
      publishedAt: testContentPublishedAt,
      durationSeconds: 300,
    },
    pool,
  );
  testContentId = content.id;

  // Create test raw snapshot for provenance testing
  const snapshot = await insertRawApiSnapshot(
    {
      workspaceId: TEST_WORKSPACE_ID,
      platform: "youtube",
      sourceOperation: "videos.list",
      externalResourceId: "obs_test_yt_video",
      payload: { viewCount: "1250" },
      fetchedAt: new Date("2026-08-19T02:00:00.000Z"),
    },
    pool,
  );
  testSnapshotId = snapshot.id;
});

afterAll(async () => {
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
  await pool.query("DELETE FROM raw_api_snapshots WHERE workspace_id = $1", [
    TEST_WORKSPACE_ID,
  ]);
  await pool.query("DELETE FROM channels WHERE workspace_id = $1", [
    TEST_WORKSPACE_ID,
  ]);
  await pool.query("DELETE FROM workspaces WHERE id = $1", [TEST_WORKSPACE_ID]);
  await pool.end();
});

describe("Metric observation repository integration tests", () => {
  it("1. inserts an available observation and verifies fields", async () => {
    const fixture = MOCK_OBSERVATION_FIXTURES[0]!; // YouTube positive views
    const inserted = await repository.upsertMetricObservation(
      {
        contentId: testContentId,
        metricDefinitionId: fixture.metricDefinitionId,
        observedAt: fixture.observedAt,
        contentAgeSeconds: fixture.contentAgeSeconds,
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
    expect(inserted.status).toBe("available");
    expect(inserted.numericValue).toBe("1250");
    expect(inserted.contentAgeSeconds).toBe(3600);
    expect(inserted.createdAt).toBeInstanceOf(Date);
  });

  it("2. roundtrips numeric decimal values accurately without precision loss", async () => {
    const observedAt = new Date("2026-08-19T03:00:00.000Z");
    const decimalValue = "98.75";
    const inserted = await repository.upsertMetricObservation(
      {
        contentId: testContentId,
        metricDefinitionId: "youtube.views.v1",
        observedAt,
        contentAgeSeconds: 7200,
        status: "available",
        numericValue: decimalValue,
      },
      pool,
    );

    expect(inserted.numericValue).toBe(decimalValue);

    // Exact decimal fractional roundtrip test (0.125)
    const fracObs = await repository.upsertMetricObservation(
      {
        contentId: testContentId,
        metricDefinitionId: "youtube.views.v1",
        observedAt: new Date("2026-08-19T03:30:00.000Z"),
        contentAgeSeconds: 9000,
        status: "available",
        numericValue: "0.125",
      },
      pool,
    );
    expect(fracObs.numericValue).toBe("0.125");
  });

  it("3. preserves zero exactly as '0' (not null, distinct from null)", async () => {
    const fixture = MOCK_OBSERVATION_FIXTURES[1]!; // YouTube zero views
    const inserted = await repository.upsertMetricObservation(
      {
        contentId: testContentId,
        metricDefinitionId: fixture.metricDefinitionId,
        observedAt: fixture.observedAt,
        contentAgeSeconds: fixture.contentAgeSeconds,
        status: fixture.status,
        numericValue: fixture.numericValue,
      },
      pool,
    );

    expect(inserted.numericValue).toBe("0");
    expect(inserted.numericValue).not.toBeNull();
    expect(inserted.status).toBe("available");
  });

  it("4. persists not_available observation with null numeric value", async () => {
    const fixture = MOCK_OBSERVATION_FIXTURES[5]!; // TikTok not_available
    const inserted = await repository.upsertMetricObservation(
      {
        contentId: testContentId,
        metricDefinitionId: fixture.metricDefinitionId,
        observedAt: fixture.observedAt,
        contentAgeSeconds: fixture.contentAgeSeconds,
        status: fixture.status,
        numericValue: fixture.numericValue,
      },
      pool,
    );

    expect(inserted.status).toBe("not_available");
    expect(inserted.numericValue).toBeNull();
  });

  it("5. persists permission_denied observation with null numeric value", async () => {
    const fixture = MOCK_OBSERVATION_FIXTURES[3]!; // Facebook permission_denied
    const inserted = await repository.upsertMetricObservation(
      {
        contentId: testContentId,
        metricDefinitionId: fixture.metricDefinitionId,
        observedAt: fixture.observedAt,
        contentAgeSeconds: fixture.contentAgeSeconds,
        status: fixture.status,
        numericValue: fixture.numericValue,
      },
      pool,
    );

    expect(inserted.status).toBe("permission_denied");
    expect(inserted.numericValue).toBeNull();
  });

  it("6. rejects invalid status/value combinations in repository and DB constraint", async () => {
    // available + null must be rejected
    await expect(
      repository.upsertMetricObservation(
        {
          contentId: testContentId,
          metricDefinitionId: "youtube.views.v1",
          observedAt: new Date("2026-08-19T06:00:00.000Z"),
          contentAgeSeconds: 18000,
          status: "available",
          numericValue: null,
        },
        pool,
      ),
    ).rejects.toThrow();

    // not_available + "100" must be rejected
    await expect(
      repository.upsertMetricObservation(
        {
          contentId: testContentId,
          metricDefinitionId: "tiktok.views.v1",
          observedAt: new Date("2026-08-19T06:00:00.000Z"),
          contentAgeSeconds: 18000,
          status: "not_available",
          numericValue: "100",
        },
        pool,
      ),
    ).rejects.toThrow();

    // Direct DB check constraint test
    await expect(
      pool.query(
        `INSERT INTO metric_observations (content_id, metric_definition_id, observed_at, content_age_seconds, status, numeric_value)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          testContentId,
          "youtube.views.v1",
          new Date("2026-08-19T06:30:00.000Z"),
          19800,
          "available",
          null,
        ],
      ),
    ).rejects.toThrow();
  });

  it("7. enforces content FK constraint", async () => {
    const nonExistentContentId = "00000000-0000-4000-8000-000000000999";
    await expect(
      repository.upsertMetricObservation(
        {
          contentId: nonExistentContentId,
          metricDefinitionId: "youtube.views.v1",
          observedAt: new Date("2026-08-19T07:00:00.000Z"),
          contentAgeSeconds: 3600,
          status: "available",
          numericValue: "500",
        },
        pool,
      ),
    ).rejects.toThrow();
  });

  it("8. enforces metric_definition FK constraint", async () => {
    await expect(
      repository.upsertMetricObservation(
        {
          contentId: testContentId,
          metricDefinitionId: "non_existent_metric.v1",
          observedAt: new Date("2026-08-19T07:00:00.000Z"),
          contentAgeSeconds: 3600,
          status: "available",
          numericValue: "500",
        },
        pool,
      ),
    ).rejects.toThrow();
  });

  it("9. idempotent upsert updates value without creating duplicate rows", async () => {
    const observedAt = new Date("2026-08-19T08:00:00.000Z");
    const first = await repository.upsertMetricObservation(
      {
        contentId: testContentId,
        metricDefinitionId: "youtube.views.v1",
        observedAt,
        contentAgeSeconds: 25200,
        status: "available",
        numericValue: "2000",
      },
      pool,
    );

    // Re-run with updated value at the exact same observedAt instant
    const second = await repository.upsertMetricObservation(
      {
        contentId: testContentId,
        metricDefinitionId: "youtube.views.v1",
        observedAt,
        contentAgeSeconds: 25200,
        status: "available",
        numericValue: "2050",
      },
      pool,
    );

    expect(first.id).toBe(second.id);
    expect(second.numericValue).toBe("2050");

    const { rows } = await pool.query<{ count: string }>(
      `SELECT COUNT(*) AS count FROM metric_observations
       WHERE content_id = $1 AND metric_definition_id = $2 AND observed_at = $3`,
      [testContentId, "youtube.views.v1", observedAt],
    );
    expect(Number(rows[0]?.count)).toBe(1);
  });

  it("10. allows different observed_at observations to coexist for same content and metric", async () => {
    const t1 = new Date("2026-08-19T09:00:00.000Z");
    const t2 = new Date("2026-08-19T10:00:00.000Z");

    const obs1 = await repository.upsertMetricObservation(
      {
        contentId: testContentId,
        metricDefinitionId: "youtube.views.v1",
        observedAt: t1,
        contentAgeSeconds: 28800,
        status: "available",
        numericValue: "3000",
      },
      pool,
    );

    const obs2 = await repository.upsertMetricObservation(
      {
        contentId: testContentId,
        metricDefinitionId: "youtube.views.v1",
        observedAt: t2,
        contentAgeSeconds: 32400,
        status: "available",
        numericValue: "3500",
      },
      pool,
    );

    expect(obs1.id).not.toBe(obs2.id);
  });

  it("11. lists observations in deterministic order (observed_at DESC, id ASC)", async () => {
    const observations = await repository.listMetricObservations(
      { contentId: testContentId, metricDefinitionId: "youtube.views.v1" },
      pool,
    );

    expect(observations.length).toBeGreaterThanOrEqual(2);
    for (let i = 1; i < observations.length; i++) {
      expect(observations[i]!.observedAt.getTime()).toBeLessThanOrEqual(
        observations[i - 1]!.observedAt.getTime(),
      );
    }
  });

  it("12. validates content_age_seconds calculation against published_at", async () => {
    const observedAt = new Date("2026-08-19T07:00:00.000Z"); // 6 hours after 01:00:00Z
    const ageSeconds = calculateContentAgeSeconds(
      testContentPublishedAt,
      observedAt,
    );

    expect(ageSeconds).toBe(6 * 3600);

    const obs = await repository.upsertMetricObservation(
      {
        contentId: testContentId,
        metricDefinitionId: "youtube.views.v1",
        observedAt,
        contentAgeSeconds: ageSeconds,
        status: "available",
        numericValue: "4000",
      },
      pool,
    );

    expect(obs.contentAgeSeconds).toBe(21600);
  });

  it("13. timezone offsets do not alter content age calculation", () => {
    // 2026-08-19T14:00:00+07:00 is 2026-08-19T07:00:00Z
    const observedWithOffset = new Date("2026-08-19T14:00:00.000+07:00");
    const age = calculateContentAgeSeconds(
      testContentPublishedAt,
      observedWithOffset,
    );
    expect(age).toBe(6 * 3600);
  });

  it("14. returns null for unknown observation lookup", async () => {
    const result = await repository.getMetricObservationByIdentity(
      testContentId,
      "youtube.views.v1",
      new Date("2099-01-01T00:00:00.000Z"),
      pool,
    );
    expect(result).toBeNull();
  });

  it("15. does NOT duplicate metric definition metadata (display_name, unit, etc.) in table", async () => {
    const { rows } = await pool.query<{ column_name: string }>(
      `SELECT column_name FROM information_schema.columns
       WHERE table_name = 'metric_observations'`,
    );
    const columnNames = rows.map((r) => r.column_name);

    expect(columnNames).not.toContain("display_name");
    expect(columnNames).not.toContain("unit");
    expect(columnNames).not.toContain("description");
    expect(columnNames).not.toContain("formula");
  });

  it("16. supports optional raw_api_snapshot_id for provenance and protects evidence with ON DELETE RESTRICT", async () => {
    const observedAt = new Date("2026-08-19T12:00:00.000Z");
    const obs = await repository.upsertMetricObservation(
      {
        contentId: testContentId,
        metricDefinitionId: "youtube.views.v1",
        observedAt,
        contentAgeSeconds: 39600,
        status: "available",
        numericValue: "5000",
        rawApiSnapshotId: testSnapshotId,
      },
      pool,
    );

    expect(obs.rawApiSnapshotId).toBe(testSnapshotId);

    // Look up by identity to verify persistence
    const found = await repository.getMetricObservationByIdentity(
      testContentId,
      "youtube.views.v1",
      observedAt,
      pool,
    );
    expect(found?.rawApiSnapshotId).toBe(testSnapshotId);

    // Verify ON DELETE RESTRICT: attempting to delete the referenced raw_api_snapshot must be rejected by foreign key constraint
    await expect(
      pool.query("DELETE FROM raw_api_snapshots WHERE id = $1", [
        testSnapshotId,
      ]),
    ).rejects.toThrow();
  });
});
