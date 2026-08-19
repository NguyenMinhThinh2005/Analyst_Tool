-- Channel identity: one row per (workspace, platform, external_channel_id).
-- Duplicate external identities are prevented by the UNIQUE constraint.
-- timezone is the IANA timezone string for the channel; stored as metadata.
-- display_name is nullable because it may not be available at upsert time.
CREATE TABLE channels (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id       uuid NOT NULL REFERENCES workspaces(id) ON DELETE RESTRICT,
  platform           text NOT NULL CHECK (platform IN ('youtube', 'facebook', 'tiktok')),
  external_channel_id text NOT NULL,
  display_name       text,
  timezone           text NOT NULL DEFAULT 'UTC',
  created_at         timestamptz NOT NULL DEFAULT now(),
  UNIQUE (workspace_id, platform, external_channel_id)
);

-- Index to support listing channels for a workspace in deterministic order.
CREATE INDEX channels_workspace_idx
  ON channels (workspace_id, platform, created_at, id);

-- Content identity: one row per (channel, external_content_id).
-- The same external piece of content must not produce duplicate logical rows.
-- Raw API payloads are NOT stored here; they belong in raw_api_snapshots.
-- Analytics metrics are NOT stored here; they belong in metric_observations.
-- published_at uses TIMESTAMPTZ to preserve the exact UTC instant regardless
-- of the originating timezone; timezone context is available via channels.timezone.
-- content_type covers the content formats across YouTube, Facebook and TikTok.
-- duration_seconds is optional: unavailable for post/reel/story content types.
-- title is nullable: the application must not invent a title when absent.
CREATE TABLE contents (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  channel_id          uuid NOT NULL REFERENCES channels(id) ON DELETE RESTRICT,
  external_content_id text NOT NULL,
  content_type        text NOT NULL CHECK (
    content_type IN ('video', 'short', 'post', 'reel', 'story')
  ),
  title               text,
  published_at        timestamptz NOT NULL,
  duration_seconds    integer CHECK (duration_seconds IS NULL OR duration_seconds >= 0),
  created_at          timestamptz NOT NULL DEFAULT now(),
  UNIQUE (channel_id, external_content_id)
);

-- Index to support deterministic listing of contents for a channel.
CREATE INDEX contents_channel_idx
  ON contents (channel_id, published_at DESC, id);
