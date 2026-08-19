/**
 * MOCK / UNVERIFIED fixtures for Phase 1 Slice 6 Normalized Metrics.
 *
 * Synthetic test fixtures to exercise the normalized metric repository and DB contract.
 * Do NOT represent real normalized metrics or real platform capabilities.
 */

import type { NormalizedMetricInput } from "./contract";

export type NormalizedMetricFixtureTemplate = Omit<
  NormalizedMetricInput,
  "contentId" | "sourceObservationId"
> & {
  label: string;
};

export const MOCK_NORMALIZED_FIXTURES: ReadonlyArray<NormalizedMetricFixtureTemplate> =
  [
    {
      label:
        "MOCK_UNVERIFIED YouTube views positive normalized metric (identity v1)",
      metricDefinitionId: "youtube.views.v1",
      normalizationKind: "identity",
      normalizationVersion: 1,
      targetAgeSeconds: null,
      status: "available",
      numericValue: "1250",
    },
    {
      label:
        "MOCK_UNVERIFIED YouTube views zero normalized metric (identity v1)",
      metricDefinitionId: "youtube.views.v1",
      normalizationKind: "identity",
      normalizationVersion: 1,
      targetAgeSeconds: null,
      status: "available",
      numericValue: "0",
    },
    {
      label:
        "MOCK_UNVERIFIED Facebook reach normalized metric (permission_denied)",
      metricDefinitionId: "facebook.reach.v1",
      normalizationKind: "identity",
      normalizationVersion: 1,
      targetAgeSeconds: null,
      status: "permission_denied",
      numericValue: null,
    },
    {
      label: "MOCK_UNVERIFIED TikTok views normalized metric (not_available)",
      metricDefinitionId: "tiktok.views.v1",
      normalizationKind: "identity",
      normalizationVersion: 1,
      targetAgeSeconds: null,
      status: "not_available",
      numericValue: null,
    },
  ];
