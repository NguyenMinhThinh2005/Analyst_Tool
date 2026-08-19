import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { Pool } from "pg";
import * as repository from "./repository";
import {
  MOCK_CHANNEL_FIXTURES,
  MOCK_CONTENT_FIXTURE_TEMPLATES,
} from "./fixtures";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is required for content integration tests.");
}

// Deterministic test workspace — does not collide with other integration tests.
const TEST_WORKSPACE_ID = "00000000-0000-4000-8000-000000000004";

const pool = new Pool({ connectionString, max: 2 });

beforeAll(async () => {
  // Ensure the test workspace exists; do not affect other workspaces.
  await pool.query(
    `INSERT INTO workspaces (id, slug, name)
     VALUES ($1, $2, $3)
     ON CONFLICT (id) DO NOTHING`,
    [TEST_WORKSPACE_ID, "content-integration", "Content Integration Test"],
  );
  // Clean up any content/channels left from a previous interrupted run.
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
});

afterAll(async () => {
  // Remove only fixtures created by this test suite.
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

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

async function insertFixtureChannel(
  index: number,
  suffix = "",
): Promise<{
  label: string;
  id: string;
  platform: string;
  externalChannelId: string;
  workspaceId: string;
  displayName: string | null;
  timezone: string;
  createdAt: Date;
}> {
  const fixture = MOCK_CHANNEL_FIXTURES[index]!;
  const channel = await repository.upsertChannel(
    {
      workspaceId: TEST_WORKSPACE_ID,
      platform: fixture.platform,
      externalChannelId: fixture.externalChannelId + suffix,
      displayName: fixture.displayName,
      timezone: fixture.timezone,
    },
    pool,
  );
  return { ...channel, label: fixture.label };
}

// ---------------------------------------------------------------------------
// Channel tests
// ---------------------------------------------------------------------------

describe("Channel repository", () => {
  it("creates and reads a YouTube channel", async () => {
    const channel = await insertFixtureChannel(0, "-yt-read");

    expect(channel.platform).toBe("youtube");
    expect(channel.externalChannelId).toBe("mock_yt_channel_001-yt-read");
    expect(channel.workspaceId).toBe(TEST_WORKSPACE_ID);
    expect(channel.displayName).toBe("Mock YouTube Channel");
    expect(channel.timezone).toBe("Asia/Ho_Chi_Minh");
    expect(channel.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
    expect(channel.createdAt).toBeInstanceOf(Date);
  });

  it("creates and reads a Facebook channel", async () => {
    const channel = await insertFixtureChannel(1, "-fb-read");

    expect(channel.platform).toBe("facebook");
    expect(channel.externalChannelId).toBe("mock_fb_page_001-fb-read");
    expect(channel.timezone).toBe("America/New_York");
  });

  it("creates and reads a TikTok channel with null display_name", async () => {
    const channel = await insertFixtureChannel(2, "-tt-read");

    expect(channel.platform).toBe("tiktok");
    expect(channel.displayName).toBeNull();
    expect(channel.timezone).toBe("Europe/London");
  });

  it("enforces channel identity uniqueness (workspace + platform + externalChannelId)", async () => {
    // First upsert — creates the row.
    const first = await insertFixtureChannel(0, "-unique-test");
    // Second upsert with the same external identity — must not create a duplicate.
    const second = await insertFixtureChannel(0, "-unique-test");

    expect(first.id).toBe(second.id);

    // Verify only one row exists for this identity.
    const { rows } = await pool.query<{ count: string }>(
      `SELECT COUNT(*) AS count FROM channels
       WHERE workspace_id = $1 AND platform = $2 AND external_channel_id = $3`,
      [TEST_WORKSPACE_ID, "youtube", "mock_yt_channel_001-unique-test"],
    );
    expect(Number(rows[0]?.count)).toBe(1);
  });

  it("preserves channel timezone metadata", async () => {
    await insertFixtureChannel(1, "-tz-meta");

    const found = await repository.getChannelByExternalId(
      TEST_WORKSPACE_ID,
      "facebook",
      "mock_fb_page_001-tz-meta",
      pool,
    );

    expect(found).not.toBeNull();
    expect(found?.timezone).toBe("America/New_York");
  });

  it("returns null for unknown channel identity", async () => {
    const result = await repository.getChannelByExternalId(
      TEST_WORKSPACE_ID,
      "youtube",
      "does-not-exist",
      pool,
    );
    expect(result).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// Content tests
// ---------------------------------------------------------------------------

describe("Content repository", () => {
  let youtubeChannelId: string;
  let facebookChannelId: string;

  beforeAll(async () => {
    const ytChannel = await insertFixtureChannel(0, "-content-suite");
    const fbChannel = await insertFixtureChannel(1, "-content-suite");
    youtubeChannelId = ytChannel.id;
    facebookChannelId = fbChannel.id;
  });

  it("inserts and reads content for a channel", async () => {
    const template = MOCK_CONTENT_FIXTURE_TEMPLATES[0]!;
    const content = await repository.upsertContent(
      {
        channelId: youtubeChannelId,
        ...template,
        externalContentId: template.externalContentId + "-insert-read",
      },
      pool,
    );

    expect(content.channelId).toBe(youtubeChannelId);
    expect(content.externalContentId).toBe("mock_yt_video_001-insert-read");
    expect(content.contentType).toBe("video");
    expect(content.title).toBe("Mock YouTube Video");
    expect(content.durationSeconds).toBe(612);
    expect(content.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
  });

  it("prevents duplicate logical content (same channel + externalContentId)", async () => {
    const template = MOCK_CONTENT_FIXTURE_TEMPLATES[0]!;
    const extId = template.externalContentId + "-dedup";

    const first = await repository.upsertContent(
      { channelId: youtubeChannelId, ...template, externalContentId: extId },
      pool,
    );
    const second = await repository.upsertContent(
      { channelId: youtubeChannelId, ...template, externalContentId: extId },
      pool,
    );

    expect(first.id).toBe(second.id);

    const { rows } = await pool.query<{ count: string }>(
      `SELECT COUNT(*) AS count FROM contents
       WHERE channel_id = $1 AND external_content_id = $2`,
      [youtubeChannelId, extId],
    );
    expect(Number(rows[0]?.count)).toBe(1);
  });

  it("allows multiple distinct contents on the same channel", async () => {
    const t0 = MOCK_CONTENT_FIXTURE_TEMPLATES[0]!;
    const t1 = MOCK_CONTENT_FIXTURE_TEMPLATES[0]!;

    await repository.upsertContent(
      {
        channelId: youtubeChannelId,
        ...t0,
        externalContentId: "multi-content-a",
      },
      pool,
    );
    await repository.upsertContent(
      {
        channelId: youtubeChannelId,
        ...t1,
        externalContentId: "multi-content-b",
      },
      pool,
    );

    const all = await repository.listContents(youtubeChannelId, pool);
    const ids = all.map((c) => c.externalContentId);
    expect(ids).toContain("multi-content-a");
    expect(ids).toContain("multi-content-b");
  });

  it("returns null for unknown content identity", async () => {
    const result = await repository.getContentByExternalId(
      youtubeChannelId,
      "does-not-exist",
      pool,
    );
    expect(result).toBeNull();
  });

  // -------------------------------------------------------------------------
  // Timezone tests (A–E)
  // -------------------------------------------------------------------------

  it("A: published_at roundtrip preserves the exact UTC instant", async () => {
    const publishedAt = new Date("2026-08-19T01:00:00.000Z");
    const content = await repository.upsertContent(
      {
        channelId: youtubeChannelId,
        externalContentId: "tz-roundtrip-test",
        contentType: "video",
        title: null,
        publishedAt,
        durationSeconds: null,
      },
      pool,
    );

    expect(content.publishedAt.toISOString()).toBe("2026-08-19T01:00:00.000Z");
  });

  it("B: +07:00 and UTC representations of the same instant compare equal after roundtrip", async () => {
    // 2026-08-19T08:00:00+07:00 === 2026-08-19T01:00:00Z (same instant)
    const localOffset = new Date("2026-08-19T08:00:00.000+07:00");
    const utcEquivalent = new Date("2026-08-19T01:00:00.000Z");

    expect(localOffset.getTime()).toBe(utcEquivalent.getTime());

    const content = await repository.upsertContent(
      {
        channelId: facebookChannelId,
        externalContentId: "tz-offset-equivalence",
        contentType: "post",
        title: null,
        publishedAt: localOffset,
        durationSeconds: null,
      },
      pool,
    );

    // PostgreSQL stores TIMESTAMPTZ as UTC; the returned Date must equal the UTC equivalent.
    expect(content.publishedAt.getTime()).toBe(utcEquivalent.getTime());
    expect(content.publishedAt.toISOString()).toBe("2026-08-19T01:00:00.000Z");
  });

  it("C: channel timezone metadata is preserved and independent of published_at", async () => {
    // Facebook channel uses America/New_York timezone.
    const channel = await repository.getChannelByExternalId(
      TEST_WORKSPACE_ID,
      "facebook",
      "mock_fb_page_001-content-suite",
      pool,
    );

    expect(channel).not.toBeNull();
    expect(channel?.timezone).toBe("America/New_York");

    // published_at is stored as UTC regardless of channel timezone.
    const published = new Date("2026-08-18T14:30:00.000Z");
    const content = await repository.upsertContent(
      {
        channelId: facebookChannelId,
        externalContentId: "tz-channel-metadata",
        contentType: "post",
        title: null,
        publishedAt: published,
        durationSeconds: null,
      },
      pool,
    );

    // Timezone metadata on channel is America/New_York; instant is UTC.
    expect(content.publishedAt.toISOString()).toBe("2026-08-18T14:30:00.000Z");
  });

  it("D: UTC conversion does not change the stored instant", async () => {
    // Insert with a non-UTC offset; read back must equal the same UTC instant.
    const withOffset = new Date("2026-08-17T16:00:00.000+07:00"); // UTC = 09:00Z
    const utc = new Date("2026-08-17T09:00:00.000Z");

    const content = await repository.upsertContent(
      {
        channelId: youtubeChannelId,
        externalContentId: "tz-utc-conversion",
        contentType: "video",
        title: null,
        publishedAt: withOffset,
        durationSeconds: null,
      },
      pool,
    );

    expect(content.publishedAt.getTime()).toBe(utc.getTime());
  });

  it("E: explicit UTC offsets are used — no silent machine-timezone inference", async () => {
    // All test timestamps use explicit offsets (Z or +HH:MM).
    // This test asserts that two explicitly specified instants 1 hour apart
    // remain 1 hour apart after roundtrip — no machine-timezone drift.
    const t1 = new Date("2026-08-17T00:00:00.000Z");
    const t2 = new Date("2026-08-17T01:00:00.000Z");

    const c1 = await repository.upsertContent(
      {
        channelId: youtubeChannelId,
        externalContentId: "tz-no-machine-tz-c1",
        contentType: "video",
        title: null,
        publishedAt: t1,
        durationSeconds: null,
      },
      pool,
    );
    const c2 = await repository.upsertContent(
      {
        channelId: youtubeChannelId,
        externalContentId: "tz-no-machine-tz-c2",
        contentType: "video",
        title: null,
        publishedAt: t2,
        durationSeconds: null,
      },
      pool,
    );

    const diffMs = c2.publishedAt.getTime() - c1.publishedAt.getTime();
    expect(diffMs).toBe(60 * 60 * 1000); // exactly 1 hour
  });

  // -------------------------------------------------------------------------
  // Deterministic ordering
  // -------------------------------------------------------------------------

  it("lists contents in deterministic published_at DESC order", async () => {
    const channelForOrder = await repository.upsertChannel(
      {
        workspaceId: TEST_WORKSPACE_ID,
        platform: "tiktok",
        externalChannelId: "mock_tt_channel_001-order-test",
        timezone: "UTC",
      },
      pool,
    );

    const timestamps = [
      new Date("2026-08-15T00:00:00.000Z"),
      new Date("2026-08-17T00:00:00.000Z"),
      new Date("2026-08-16T00:00:00.000Z"),
    ];
    for (let i = 0; i < timestamps.length; i++) {
      await repository.upsertContent(
        {
          channelId: channelForOrder.id,
          externalContentId: `order-test-${i}`,
          contentType: "short",
          title: null,
          publishedAt: timestamps[i]!,
          durationSeconds: null,
        },
        pool,
      );
    }

    const listed = await repository.listContents(channelForOrder.id, pool);
    for (let i = 1; i < listed.length; i++) {
      expect(listed[i]!.publishedAt.getTime()).toBeLessThanOrEqual(
        listed[i - 1]!.publishedAt.getTime(),
      );
    }
  });

  it("getContentByExternalId returns the correct row", async () => {
    const template = MOCK_CONTENT_FIXTURE_TEMPLATES[1]!;
    const extId = template.externalContentId + "-get-by-id";

    await repository.upsertContent(
      {
        channelId: facebookChannelId,
        ...template,
        externalContentId: extId,
      },
      pool,
    );

    const found = await repository.getContentByExternalId(
      facebookChannelId,
      extId,
      pool,
    );

    expect(found).not.toBeNull();
    expect(found?.externalContentId).toBe(extId);
    expect(found?.contentType).toBe("post");
    expect(found?.durationSeconds).toBeNull();
  });

  it("FK integrity: content cannot reference a non-existent channel_id", async () => {
    const nonExistentChannelId = "00000000-0000-4000-8000-000000000099";

    await expect(
      repository.upsertContent(
        {
          channelId: nonExistentChannelId,
          externalContentId: "fk-violation-test",
          contentType: "video",
          title: null,
          publishedAt: new Date(),
          durationSeconds: null,
        },
        pool,
      ),
    ).rejects.toThrow();
  });
});
