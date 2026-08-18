import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { Pool } from "pg";
import { loadMetricDefinitionByKey, loadMetricDefinitions } from "./db-loader";
import { resolveMetricObservationValue } from "./registry";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error(
    "DATABASE_URL is required for metric loader integration tests.",
  );
}

const pool = new Pool({ connectionString, max: 2 });

beforeAll(async () => {
  await pool.query("SELECT 1");
});

afterAll(async () => {
  await pool.end();
});

describe("PostgreSQL metric definition loader", () => {
  it("loads fixture rows in deterministic order", async () => {
    const definitions = await loadMetricDefinitions(undefined, pool);

    expect(definitions.map((definition) => definition.id)).toEqual([
      "facebook.reach.v1",
      "tiktok.views.v1",
      "youtube.views.v1",
    ]);
    expect(definitions.every(({ source }) => source === "mock_fixture")).toBe(
      true,
    );
  });

  it("filters definitions by platform", async () => {
    const definitions = await loadMetricDefinitions("youtube", pool);

    expect(definitions).toHaveLength(1);
    expect(definitions[0]).toMatchObject({
      platform: "youtube",
      key: "views",
      version: 1,
    });
  });

  it("looks up a versioned metric and preserves metadata", async () => {
    const definition = await loadMetricDefinitionByKey(
      "facebook",
      "reach",
      1,
      pool,
    );

    expect(definition).toMatchObject({
      availability: "permission_dependent",
      source: "mock_fixture",
      timezoneBehavior:
        "Store observations in UTC and retain the Page timezone as metadata.",
      caveat:
        "Mock only; permissions, endpoint and actual API semantics are not verified.",
    });
  });

  it("returns null for unknown or unavailable values without inventing zero", async () => {
    await expect(
      loadMetricDefinitionByKey("youtube", "unknown", 1, pool),
    ).resolves.toBeNull();

    const unavailable = await loadMetricDefinitionByKey(
      "tiktok",
      "views",
      1,
      pool,
    );
    expect(unavailable?.availability).toBe("not_available");
    expect(
      resolveMetricObservationValue({ status: "not_available", value: null }),
    ).toBeNull();
  });
});
