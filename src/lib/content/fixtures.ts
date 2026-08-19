/**
 * MOCK / UNVERIFIED fixtures for Phase 1 Slice 4 integration tests.
 *
 * These fixtures are synthetic data used to exercise the channel and content
 * repository contract. They do NOT represent real channels, real content, real
 * API responses or real platform capabilities. No API calls are made.
 *
 * Fields marked with MOCK_UNVERIFIED must not be cited as evidence of actual
 * platform behavior.
 */

import type { ChannelInput, ContentInput } from "./contract";

// ---------------------------------------------------------------------------
// Channel fixtures
// ---------------------------------------------------------------------------

export const MOCK_CHANNEL_FIXTURES: ReadonlyArray<
  Omit<ChannelInput, "workspaceId"> & { label: string }
> = [
  {
    label: "MOCK_UNVERIFIED YouTube channel",
    platform: "youtube",
    externalChannelId: "mock_yt_channel_001", // MOCK_UNVERIFIED — not a real channel ID
    displayName: "Mock YouTube Channel",
    timezone: "Asia/Ho_Chi_Minh",
  },
  {
    label: "MOCK_UNVERIFIED Facebook Page channel",
    platform: "facebook",
    externalChannelId: "mock_fb_page_001", // MOCK_UNVERIFIED — not a real page ID
    displayName: "Mock Facebook Page",
    timezone: "America/New_York",
  },
  {
    label: "MOCK_UNVERIFIED TikTok channel",
    platform: "tiktok",
    externalChannelId: "mock_tt_channel_001", // MOCK_UNVERIFIED — not a real account ID
    displayName: null, // nullable display_name is valid
    timezone: "Europe/London",
  },
];

// ---------------------------------------------------------------------------
// Content fixtures (require a resolved channel_id at test time)
// ---------------------------------------------------------------------------

export type ContentFixtureTemplate = Omit<ContentInput, "channelId"> & {
  label: string;
};

export const MOCK_CONTENT_FIXTURE_TEMPLATES: ReadonlyArray<ContentFixtureTemplate> =
  [
    {
      label: "MOCK_UNVERIFIED YouTube video",
      externalContentId: "mock_yt_video_001", // MOCK_UNVERIFIED
      contentType: "video",
      title: "Mock YouTube Video",
      // 2026-08-19T08:00:00+07:00 expressed as UTC — timezone roundtrip test anchor
      publishedAt: new Date("2026-08-19T01:00:00.000Z"),
      durationSeconds: 612,
    },
    {
      label: "MOCK_UNVERIFIED Facebook post",
      externalContentId: "mock_fb_post_001", // MOCK_UNVERIFIED
      contentType: "post",
      title: "Mock Facebook Post Caption",
      publishedAt: new Date("2026-08-18T14:30:00.000Z"),
      durationSeconds: null, // post content type has no duration
    },
    {
      label: "MOCK_UNVERIFIED TikTok short",
      externalContentId: "mock_tt_short_001", // MOCK_UNVERIFIED
      contentType: "short",
      title: null, // title nullable
      publishedAt: new Date("2026-08-17T09:00:00.000Z"),
      durationSeconds: 58,
    },
  ];
