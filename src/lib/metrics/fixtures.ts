import type { MetricDefinition } from "./registry";

export const MOCK_METRIC_DEFINITIONS = [
  {
    id: "youtube.views.v1",
    platform: "youtube",
    key: "views",
    displayName: "YouTube views",
    description: "Mock view count used to exercise the registry contract.",
    unit: "count",
    valueType: "integer",
    source: "mock_fixture",
    formula: null,
    timezoneBehavior:
      "Store observations in UTC and retain the channel timezone as metadata.",
    version: 1,
    caveat:
      "Mock only; actual API semantics and availability are not verified.",
    availability: "available",
  },
  {
    id: "facebook.reach.v1",
    platform: "facebook",
    key: "reach",
    displayName: "Facebook reach",
    description:
      "Mock reach count used to exercise permission-dependent metadata.",
    unit: "count",
    valueType: "integer",
    source: "mock_fixture",
    formula: null,
    timezoneBehavior:
      "Store observations in UTC and retain the Page timezone as metadata.",
    version: 1,
    caveat:
      "Mock only; permissions, endpoint and actual API semantics are not verified.",
    availability: "permission_dependent",
  },
  {
    id: "tiktok.views.v1",
    platform: "tiktok",
    key: "views",
    displayName: "TikTok views",
    description: "Mock view count used to exercise unavailable metadata.",
    unit: "count",
    valueType: "integer",
    source: "mock_fixture",
    formula: null,
    timezoneBehavior:
      "Store observations in UTC and retain the account timezone as metadata.",
    version: 1,
    caveat:
      "Mock only; this status is a fixture scenario, not an API capability claim.",
    availability: "not_available",
  },
] as const satisfies readonly MetricDefinition[];
