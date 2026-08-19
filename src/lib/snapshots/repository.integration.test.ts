import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { Pool } from "pg";
import { computeRawPayloadChecksum } from "./checksum";
import { MOCK_RAW_SNAPSHOT_FIXTURES } from "./fixtures";
import * as repository from "./repository";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error(
    "DATABASE_URL is required for raw snapshot integration tests.",
  );
}

const TEST_WORKSPACE_ID = "00000000-0000-4000-8000-000000000003";
const pool = new Pool({ connectionString, max: 2 });

beforeAll(async () => {
  await pool.query("DELETE FROM raw_api_snapshots WHERE workspace_id = $1", [
    TEST_WORKSPACE_ID,
  ]);
  await pool.query(
    `INSERT INTO workspaces (id, slug, name)
     VALUES ($1, $2, $3)
     ON CONFLICT (id) DO NOTHING`,
    [TEST_WORKSPACE_ID, "raw-snapshot-integration", "Raw Snapshot Integration"],
  );
});

afterAll(async () => {
  await pool.query("DELETE FROM raw_api_snapshots WHERE workspace_id = $1", [
    TEST_WORKSPACE_ID,
  ]);
  await pool.query("DELETE FROM workspaces WHERE id = $1", [TEST_WORKSPACE_ID]);
  await pool.end();
});

describe("PostgreSQL raw API snapshot repository", () => {
  it("inserts and reads the exact JSON payload back from the database", async () => {
    const fixture = MOCK_RAW_SNAPSHOT_FIXTURES[0];
    const fetchedAt = new Date("2026-08-18T01:00:00.000Z");
    const inserted = await repository.insertRawApiSnapshot(
      {
        workspaceId: TEST_WORKSPACE_ID,
        ...fixture,
        fetchedAt,
      },
      pool,
    );
    const snapshots = await repository.listRawApiSnapshots(
      {
        workspaceId: TEST_WORKSPACE_ID,
        externalResourceId: fixture.externalResourceId,
      },
      pool,
    );

    expect(snapshots.length).toBeGreaterThanOrEqual(1);
    const found = snapshots.find((s) => s.id === inserted.id);
    expect(found).toBeDefined();
    expect(found?.payload).toEqual(fixture.payload);
    expect(found?.payloadSchemaVersion).toBe(1);
  });

  it("stores and retrieves the YouTube mock fixture", async () => {
    const fixture = MOCK_RAW_SNAPSHOT_FIXTURES.find(
      (f) => f.platform === "youtube",
    )!;
    const fetchedAt = new Date("2026-08-18T02:00:00.000Z");
    await repository.insertRawApiSnapshot(
      {
        workspaceId: TEST_WORKSPACE_ID,
        ...fixture,
        externalResourceId: `${fixture.externalResourceId}-yt`,
        fetchedAt,
      },
      pool,
    );
    const results = await repository.listRawApiSnapshots(
      { workspaceId: TEST_WORKSPACE_ID, platform: "youtube" },
      pool,
    );
    expect(results.some((s) => s.platform === "youtube")).toBe(true);
  });

  it("stores and retrieves the Facebook mock fixture", async () => {
    const fixture = MOCK_RAW_SNAPSHOT_FIXTURES.find(
      (f) => f.platform === "facebook",
    )!;
    const fetchedAt = new Date("2026-08-18T02:10:00.000Z");
    await repository.insertRawApiSnapshot(
      {
        workspaceId: TEST_WORKSPACE_ID,
        ...fixture,
        externalResourceId: `${fixture.externalResourceId}-fb`,
        fetchedAt,
      },
      pool,
    );
    const results = await repository.listRawApiSnapshots(
      { workspaceId: TEST_WORKSPACE_ID, platform: "facebook" },
      pool,
    );
    expect(results.some((s) => s.platform === "facebook")).toBe(true);
  });

  it("stores and retrieves the TikTok mock fixture", async () => {
    const fixture = MOCK_RAW_SNAPSHOT_FIXTURES.find(
      (f) => f.platform === "tiktok",
    )!;
    const fetchedAt = new Date("2026-08-18T02:20:00.000Z");
    await repository.insertRawApiSnapshot(
      {
        workspaceId: TEST_WORKSPACE_ID,
        ...fixture,
        externalResourceId: `${fixture.externalResourceId}-tt`,
        fetchedAt,
      },
      pool,
    );
    const results = await repository.listRawApiSnapshots(
      { workspaceId: TEST_WORKSPACE_ID, platform: "tiktok" },
      pool,
    );
    expect(results.some((s) => s.platform === "tiktok")).toBe(true);
  });

  it("preserves the SHA-256 checksum of the raw payload", async () => {
    const fixture = MOCK_RAW_SNAPSHOT_FIXTURES[0];
    const fetchedAt = new Date("2026-08-18T03:00:00.000Z");
    const inserted = await repository.insertRawApiSnapshot(
      {
        workspaceId: TEST_WORKSPACE_ID,
        ...fixture,
        externalResourceId: `${fixture.externalResourceId}-chk`,
        fetchedAt,
      },
      pool,
    );
    expect(inserted.checksum).toBe(computeRawPayloadChecksum(fixture.payload));
    expect(inserted.checksum).toMatch(/^[0-9a-f]{64}$/);
  });

  it("preserves source operation and external resource metadata", async () => {
    const fixture = MOCK_RAW_SNAPSHOT_FIXTURES[1];
    const fetchedAt = new Date("2026-08-18T03:30:00.000Z");
    const inserted = await repository.insertRawApiSnapshot(
      {
        workspaceId: TEST_WORKSPACE_ID,
        ...fixture,
        externalResourceId: `${fixture.externalResourceId}-src`,
        fetchedAt,
      },
      pool,
    );
    expect(inserted.platform).toBe(fixture.platform);
    expect(inserted.sourceOperation).toBe(fixture.sourceOperation);
    expect(inserted.externalResourceId).toBe(
      `${fixture.externalResourceId}-src`,
    );
  });

  it("preserves fetched_at timestamp with timezone accuracy", async () => {
    const fixture = MOCK_RAW_SNAPSHOT_FIXTURES[2];
    const fetchedAt = new Date("2026-08-18T09:15:30.123Z");
    const inserted = await repository.insertRawApiSnapshot(
      {
        workspaceId: TEST_WORKSPACE_ID,
        ...fixture,
        externalResourceId: `${fixture.externalResourceId}-ts`,
        fetchedAt,
      },
      pool,
    );
    expect(inserted.fetchedAt.toISOString()).toBe(fetchedAt.toISOString());
    expect(inserted.createdAt).toBeInstanceOf(Date);
  });

  it("allows the same resource to have multiple historical snapshots", async () => {
    const fixture = MOCK_RAW_SNAPSHOT_FIXTURES[1];
    const externalResourceId = "mock-history-resource";
    const olderPayload = { ...fixture.payload, sequence: 1 };
    const newerPayload = { ...fixture.payload, sequence: 2 };

    await repository.insertRawApiSnapshot(
      {
        workspaceId: TEST_WORKSPACE_ID,
        ...fixture,
        externalResourceId,
        payload: newerPayload,
        fetchedAt: new Date("2026-08-18T04:00:00.000Z"),
      },
      pool,
    );
    await repository.insertRawApiSnapshot(
      {
        workspaceId: TEST_WORKSPACE_ID,
        ...fixture,
        externalResourceId,
        payload: olderPayload,
        fetchedAt: new Date("2026-08-18T03:00:00.000Z"),
      },
      pool,
    );

    const snapshots = await repository.listRawApiSnapshots(
      { workspaceId: TEST_WORKSPACE_ID, externalResourceId },
      pool,
    );
    expect(snapshots.length).toBeGreaterThanOrEqual(2);
    const checksums = snapshots.map((s) => s.checksum);
    const uniqueChecksums = new Set(checksums);
    expect(uniqueChecksums.size).toBeGreaterThanOrEqual(2);
  });

  it("lists snapshots in deterministic fetched_at, created_at, id order", async () => {
    const fixture = MOCK_RAW_SNAPSHOT_FIXTURES[1];
    const externalResourceId = "mock-order-resource";
    const t1 = new Date("2026-08-18T03:00:00.000Z");
    const t2 = new Date("2026-08-18T04:00:00.000Z");

    await repository.insertRawApiSnapshot(
      {
        workspaceId: TEST_WORKSPACE_ID,
        ...fixture,
        externalResourceId,
        payload: { ...fixture.payload, sequence: 1 },
        fetchedAt: t1,
      },
      pool,
    );
    await repository.insertRawApiSnapshot(
      {
        workspaceId: TEST_WORKSPACE_ID,
        ...fixture,
        externalResourceId,
        payload: { ...fixture.payload, sequence: 2 },
        fetchedAt: t2,
      },
      pool,
    );

    const snapshots = await repository.listRawApiSnapshots(
      { workspaceId: TEST_WORKSPACE_ID, externalResourceId },
      pool,
    );
    expect(snapshots.length).toBeGreaterThanOrEqual(2);
    for (let i = 1; i < snapshots.length; i++) {
      expect(snapshots[i]!.fetchedAt.getTime()).toBeGreaterThanOrEqual(
        snapshots[i - 1]!.fetchedAt.getTime(),
      );
    }
  });

  it("does not expose update or delete production operations", () => {
    expect(repository).not.toHaveProperty("updateRawApiSnapshot");
    expect(repository).not.toHaveProperty("deleteRawApiSnapshot");
  });
});
