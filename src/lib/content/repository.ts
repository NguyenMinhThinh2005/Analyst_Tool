import "server-only";
import type { Pool } from "pg";
import { getDbPool } from "@/lib/db";
import type { MetricPlatform } from "@/lib/metrics/registry";
import type {
  Channel,
  ChannelInput,
  Content,
  ContentInput,
  ContentType,
} from "./contract";

// ---------------------------------------------------------------------------
// Column lists (explicit; no SELECT *)
// ---------------------------------------------------------------------------

const CHANNEL_COLUMNS = `
  id,
  workspace_id,
  platform,
  external_channel_id,
  display_name,
  timezone,
  created_at
`;

const CONTENT_COLUMNS = `
  id,
  channel_id,
  external_content_id,
  content_type,
  title,
  published_at,
  duration_seconds,
  created_at
`;

// ---------------------------------------------------------------------------
// Row types (raw DB rows)
// ---------------------------------------------------------------------------

type ChannelRow = {
  id: string;
  workspace_id: string;
  platform: string;
  external_channel_id: string;
  display_name: string | null;
  timezone: string;
  created_at: Date;
};

type ContentRow = {
  id: string;
  channel_id: string;
  external_content_id: string;
  content_type: string;
  title: string | null;
  published_at: Date;
  duration_seconds: number | null;
  created_at: Date;
};

// ---------------------------------------------------------------------------
// Row mappers
// ---------------------------------------------------------------------------

function parsePlatform(value: string): MetricPlatform {
  if (value === "youtube" || value === "facebook" || value === "tiktok") {
    return value;
  }
  throw new Error(`Invalid platform in database: ${value}`);
}

function parseContentType(value: string): ContentType {
  if (
    value === "video" ||
    value === "short" ||
    value === "post" ||
    value === "reel" ||
    value === "story"
  ) {
    return value;
  }
  throw new Error(`Invalid content_type in database: ${value}`);
}

function mapChannel(row: ChannelRow): Channel {
  return {
    id: row.id,
    workspaceId: row.workspace_id,
    platform: parsePlatform(row.platform),
    externalChannelId: row.external_channel_id,
    displayName: row.display_name,
    timezone: row.timezone,
    createdAt: row.created_at,
  };
}

function mapContent(row: ContentRow): Content {
  return {
    id: row.id,
    channelId: row.channel_id,
    externalContentId: row.external_content_id,
    contentType: parseContentType(row.content_type),
    title: row.title,
    publishedAt: row.published_at,
    durationSeconds: row.duration_seconds,
    createdAt: row.created_at,
  };
}

// ---------------------------------------------------------------------------
// Channel operations
// ---------------------------------------------------------------------------

/**
 * Insert or update a channel by its external identity.
 *
 * Idempotent: re-running with the same (workspaceId, platform,
 * externalChannelId) updates display_name and timezone without creating
 * a duplicate row. This prepares the repository for future idempotent sync.
 */
export async function upsertChannel(
  input: ChannelInput,
  pool: Pool = getDbPool(),
): Promise<Channel> {
  const result = await pool.query<ChannelRow>(
    `INSERT INTO channels (
       workspace_id,
       platform,
       external_channel_id,
       display_name,
       timezone
     )
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (workspace_id, platform, external_channel_id)
     DO UPDATE SET
       display_name = EXCLUDED.display_name,
       timezone     = EXCLUDED.timezone
     RETURNING ${CHANNEL_COLUMNS}`,
    [
      input.workspaceId,
      input.platform,
      input.externalChannelId,
      input.displayName ?? null,
      input.timezone ?? "UTC",
    ],
  );

  const row = result.rows[0];
  if (!row) throw new Error("Channel upsert returned no row.");
  return mapChannel(row);
}

/**
 * Return the channel for a given workspace + platform + external identity,
 * or null if it does not exist.
 */
export async function getChannelByExternalId(
  workspaceId: string,
  platform: MetricPlatform,
  externalChannelId: string,
  pool: Pool = getDbPool(),
): Promise<Channel | null> {
  const result = await pool.query<ChannelRow>(
    `SELECT ${CHANNEL_COLUMNS}
     FROM channels
     WHERE workspace_id       = $1
       AND platform            = $2
       AND external_channel_id = $3`,
    [workspaceId, platform, externalChannelId],
  );
  const row = result.rows[0];
  return row ? mapChannel(row) : null;
}

// ---------------------------------------------------------------------------
// Content operations
// ---------------------------------------------------------------------------

/**
 * Insert a content row if it does not already exist for the given
 * (channel_id, external_content_id). Re-running with the same logical
 * content is idempotent: no duplicate row is created.
 *
 * Returns the existing or newly inserted row.
 */
export async function upsertContent(
  input: ContentInput,
  pool: Pool = getDbPool(),
): Promise<Content> {
  const result = await pool.query<ContentRow>(
    `INSERT INTO contents (
       channel_id,
       external_content_id,
       content_type,
       title,
       published_at,
       duration_seconds
     )
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (channel_id, external_content_id)
     DO UPDATE SET
       content_type     = EXCLUDED.content_type,
       title            = EXCLUDED.title,
       published_at     = EXCLUDED.published_at,
       duration_seconds = EXCLUDED.duration_seconds
     RETURNING ${CONTENT_COLUMNS}`,
    [
      input.channelId,
      input.externalContentId,
      input.contentType,
      input.title ?? null,
      input.publishedAt,
      input.durationSeconds ?? null,
    ],
  );

  const row = result.rows[0];
  if (!row) throw new Error("Content upsert returned no row.");
  return mapContent(row);
}

/**
 * List all contents for a channel, ordered deterministically by
 * published_at DESC, id ASC.
 */
export async function listContents(
  channelId: string,
  pool: Pool = getDbPool(),
): Promise<Content[]> {
  const result = await pool.query<ContentRow>(
    `SELECT ${CONTENT_COLUMNS}
     FROM contents
     WHERE channel_id = $1
     ORDER BY published_at DESC, id ASC`,
    [channelId],
  );
  return result.rows.map(mapContent);
}

/**
 * Return the content for a given (channel_id, external_content_id),
 * or null if it does not exist.
 */
export async function getContentByExternalId(
  channelId: string,
  externalContentId: string,
  pool: Pool = getDbPool(),
): Promise<Content | null> {
  const result = await pool.query<ContentRow>(
    `SELECT ${CONTENT_COLUMNS}
     FROM contents
     WHERE channel_id          = $1
       AND external_content_id = $2`,
    [channelId, externalContentId],
  );
  const row = result.rows[0];
  return row ? mapContent(row) : null;
}
