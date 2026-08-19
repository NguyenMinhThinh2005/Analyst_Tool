/**
 * Mock Overview Dashboard View-Model and Pure Formatters.
 *
 * All data in this module is explicitly MOCK / UNVERIFIED fixture data.
 * No real platform API calls or live sync operations are performed.
 *
 * Invariants:
 * - Deterministic static values (no Date.now(), no Math.random())
 * - Numeric string formatting does NOT cast to Number
 * - 0 != null != not_available != permission_denied
 * - Explicit channel timezone preservation
 */

import type { ObservationStatus } from "@/lib/metrics/observations/contract";

export type MockPlatformSummary = {
  platform: "YouTube" | "Facebook" | "TikTok";
  statusBadge: "Not connected / Mock data";
  mockContentCount: number;
  mockObservationCount: number;
};

export type MockOverviewRow = {
  id: string;
  platform: "YouTube" | "Facebook" | "TikTok";
  channelName: string;
  channelTimezone: string;
  contentTitle: string;
  contentType: string;
  publishedAtIso: string;
  contentAgeSeconds: number;
  metricDefinitionId: string;
  status: ObservationStatus;
  numericValue: string | null;
  normalizationKind: "identity";
  normalizationVersion: number;
};

export type MockOverviewViewModel = {
  header: {
    title: string;
    phase: string;
    badge: string;
    healthNotice: string;
  };
  platforms: MockPlatformSummary[];
  rows: MockOverviewRow[];
};

// ---------------------------------------------------------------------------
// Pure Deterministic Formatters
// ---------------------------------------------------------------------------

/**
 * Pure display formatter for metric values preserving the DNA invariant:
 * 0 != null != not_available != permission_denied
 *
 * Never renders 'not_available' or 'permission_denied' as '0'.
 * Preserves exact numeric decimal string without floating point conversion.
 */
export function formatMetricDisplay(
  status: ObservationStatus,
  numericValue: string | null,
): string {
  switch (status) {
    case "available":
      if (numericValue === null || numericValue === undefined) {
        return "0";
      }
      return numericValue;
    case "not_available":
      return "Not available";
    case "permission_denied":
      return "Permission denied";
    default: {
      const exhaustiveCheck: never = status;
      return exhaustiveCheck;
    }
  }
}

/**
 * Pure deterministic formatter for content age in human-readable hours and seconds.
 */
export function formatContentAgeDisplay(ageSeconds: number): string {
  if (ageSeconds < 0) {
    throw new Error("Age seconds cannot be negative.");
  }
  const hours = Math.floor(ageSeconds / 3600);
  const formattedSeconds = ageSeconds.toLocaleString("en-US");
  return `${hours}h (${formattedSeconds}s)`;
}

/**
 * Pure deterministic formatter for published timestamp with explicit channel timezone.
 * Avoids browser-dependent hydration mismatches.
 */
export function formatPublishedAtDisplay(
  isoString: string,
  timezone: string,
): string {
  const cleanInstant = isoString.replace(".000Z", " UTC").replace("T", " ");
  return `${cleanInstant} [${timezone}]`;
}

// ---------------------------------------------------------------------------
// Deterministic Static Mock Overview Data
// ---------------------------------------------------------------------------

export const MOCK_OVERVIEW_DATA: MockOverviewViewModel = {
  header: {
    title: "Channel Profit Analyst",
    phase: "Phase 1 · Mock Data",
    badge: "MOCK / UNVERIFIED",
    healthNotice:
      "This screen uses MOCK / UNVERIFIED fixtures. No platform API data has been connected.",
  },
  platforms: [
    {
      platform: "YouTube",
      statusBadge: "Not connected / Mock data",
      mockContentCount: 2,
      mockObservationCount: 2,
    },
    {
      platform: "Facebook",
      statusBadge: "Not connected / Mock data",
      mockContentCount: 1,
      mockObservationCount: 1,
    },
    {
      platform: "TikTok",
      statusBadge: "Not connected / Mock data",
      mockContentCount: 1,
      mockObservationCount: 1,
    },
  ],
  rows: [
    {
      id: "mock_row_yt_1",
      platform: "YouTube",
      channelName: "Tech Insights (Mock)",
      channelTimezone: "Asia/Ho_Chi_Minh",
      contentTitle: "Video A: System Architecture",
      contentType: "video",
      publishedAtIso: "2026-08-19T01:00:00.000Z",
      contentAgeSeconds: 3600,
      metricDefinitionId: "youtube.views.v1",
      status: "available",
      numericValue: "1250",
      normalizationKind: "identity",
      normalizationVersion: 1,
    },
    {
      id: "mock_row_yt_2",
      platform: "YouTube",
      channelName: "Tech Insights (Mock)",
      channelTimezone: "Asia/Ho_Chi_Minh",
      contentTitle: "Video B: Launch Teaser",
      contentType: "video",
      publishedAtIso: "2026-08-19T02:00:00.000Z",
      contentAgeSeconds: 0,
      metricDefinitionId: "youtube.views.v1",
      status: "available",
      numericValue: "0",
      normalizationKind: "identity",
      normalizationVersion: 1,
    },
    {
      id: "mock_row_fb_1",
      platform: "Facebook",
      channelName: "Company Page (Mock)",
      channelTimezone: "Asia/Ho_Chi_Minh",
      contentTitle: "Post: Milestone Announcement",
      contentType: "post",
      publishedAtIso: "2026-08-18T10:00:00.000Z",
      contentAgeSeconds: 54000,
      metricDefinitionId: "facebook.reach.v1",
      status: "permission_denied",
      numericValue: null,
      normalizationKind: "identity",
      normalizationVersion: 1,
    },
    {
      id: "mock_row_tt_1",
      platform: "TikTok",
      channelName: "Quick Clips (Mock)",
      channelTimezone: "Asia/Bangkok",
      contentTitle: "Clip: Behind The Scenes",
      contentType: "short_video",
      publishedAtIso: "2026-08-18T14:00:00.000Z",
      contentAgeSeconds: 39600,
      metricDefinitionId: "tiktok.views.v1",
      status: "not_available",
      numericValue: null,
      normalizationKind: "identity",
      normalizationVersion: 1,
    },
  ],
};
