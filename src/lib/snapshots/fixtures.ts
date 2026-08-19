import type { JsonValue } from "./contract";
import type { MetricPlatform } from "@/lib/metrics/registry";

export type MockRawSnapshotFixture = {
  platform: MetricPlatform;
  sourceOperation: string;
  externalResourceId: string;
  payload: JsonValue;
};

export const MOCK_RAW_SNAPSHOT_FIXTURES = [
  {
    platform: "youtube",
    sourceOperation: "MOCK_UNVERIFIED:youtube_content_list",
    externalResourceId: "mock-youtube-resource",
    payload: {
      mock: true,
      unverified: true,
      items: [{ fixtureId: "youtube-1", value: 11 }],
    },
  },
  {
    platform: "facebook",
    sourceOperation: "MOCK_UNVERIFIED:facebook_content_list",
    externalResourceId: "mock-facebook-resource",
    payload: {
      mock: true,
      unverified: true,
      items: [{ fixtureId: "facebook-1", value: 7 }],
    },
  },
  {
    platform: "tiktok",
    sourceOperation: "MOCK_UNVERIFIED:tiktok_content_list",
    externalResourceId: "mock-tiktok-resource",
    payload: {
      mock: true,
      unverified: true,
      items: [{ fixtureId: "tiktok-1", value: 5 }],
    },
  },
] as const satisfies readonly MockRawSnapshotFixture[];
