import type { MetricPlatform } from "@/lib/metrics/registry";

export type { MetricPlatform };

// ---------------------------------------------------------------------------
// Channel
// ---------------------------------------------------------------------------

export type ChannelInput = {
  workspaceId: string;
  platform: MetricPlatform;
  /** External identifier assigned by the platform (e.g. YouTube channel ID). */
  externalChannelId: string;
  /** Human-readable name; nullable — do not invent a name when absent. */
  displayName?: string | null;
  /**
   * IANA timezone string for the channel (e.g. "Asia/Ho_Chi_Minh").
   * Stored as metadata; published_at instants are always stored in UTC
   * regardless of this field.
   */
  timezone?: string;
};

export type Channel = {
  id: string;
  workspaceId: string;
  platform: MetricPlatform;
  externalChannelId: string;
  displayName: string | null;
  timezone: string;
  createdAt: Date;
};

// ---------------------------------------------------------------------------
// Content
// ---------------------------------------------------------------------------

/**
 * Content types across YouTube, Facebook and TikTok.
 * Raw API payloads are in raw_api_snapshots, not here.
 * Analytics metrics are in metric_observations, not here.
 */
export type ContentType = "video" | "short" | "post" | "reel" | "story";

export type ContentInput = {
  channelId: string;
  /** External identifier assigned by the platform (e.g. YouTube video ID). */
  externalContentId: string;
  contentType: ContentType;
  /** Human-readable title/caption; nullable — do not invent when absent. */
  title?: string | null;
  /**
   * Publication timestamp.
   * Must be stored as an exact UTC instant (timestamptz).
   * The originating offset is normalised at insert time; the instant is preserved.
   */
  publishedAt: Date;
  /** Duration in seconds for video-type content; null when not applicable. */
  durationSeconds?: number | null;
};

export type Content = {
  id: string;
  channelId: string;
  externalContentId: string;
  contentType: ContentType;
  title: string | null;
  /** UTC instant; see channel.timezone for originating timezone context. */
  publishedAt: Date;
  durationSeconds: number | null;
  createdAt: Date;
};
