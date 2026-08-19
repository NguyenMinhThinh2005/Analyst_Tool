/**
 * MOCK / UNVERIFIED fixtures for Phase 1 Slice 5 Metric Observations.
 *
 * Synthetic test fixtures to exercise the metric observation repository and DB contract.
 * Do NOT represent real metric observations, real API data or real platform capabilities.
 *
 * Invariant exercised:
 *   0 != null != not_available != permission_denied
 */

import type { MetricObservationInput } from "./contract";

export type MetricObservationFixtureTemplate = Omit<
  MetricObservationInput,
  "contentId"
> & {
  label: string;
};

export const MOCK_OBSERVATION_FIXTURES: ReadonlyArray<MetricObservationFixtureTemplate> =
  [
    {
      label: "MOCK_UNVERIFIED YouTube views positive observation (available)",
      metricDefinitionId: "youtube.views.v1",
      observedAt: new Date("2026-08-19T02:00:00.000Z"),
      contentAgeSeconds: 3600, // 1 hour after publication at 01:00:00Z
      status: "available",
      numericValue: "1250",
    },
    {
      label: "MOCK_UNVERIFIED YouTube views zero observation (available zero)",
      metricDefinitionId: "youtube.views.v1",
      observedAt: new Date("2026-08-19T01:00:00.000Z"),
      contentAgeSeconds: 0, // published at 01:00:00Z
      status: "available",
      numericValue: "0", // "0" is a valid available number, distinct from null
    },
    {
      label: "MOCK_UNVERIFIED Facebook reach observation (available)",
      metricDefinitionId: "facebook.reach.v1",
      observedAt: new Date("2026-08-18T15:30:00.000Z"),
      contentAgeSeconds: 3600,
      status: "available",
      numericValue: "3400",
    },
    {
      label: "MOCK_UNVERIFIED Facebook reach observation (permission_denied)",
      metricDefinitionId: "facebook.reach.v1",
      observedAt: new Date("2026-08-18T16:30:00.000Z"),
      contentAgeSeconds: 7200,
      status: "permission_denied",
      numericValue: null,
    },
    {
      label: "MOCK_UNVERIFIED TikTok views observation (available)",
      metricDefinitionId: "tiktok.views.v1",
      observedAt: new Date("2026-08-17T10:00:00.000Z"),
      contentAgeSeconds: 3600,
      status: "available",
      numericValue: "8900",
    },
    {
      label: "MOCK_UNVERIFIED TikTok views observation (not_available)",
      metricDefinitionId: "tiktok.views.v1",
      observedAt: new Date("2026-08-17T11:00:00.000Z"),
      contentAgeSeconds: 7200,
      status: "not_available",
      numericValue: null,
    },
  ];
