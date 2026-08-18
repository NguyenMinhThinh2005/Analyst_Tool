import { describe, expect, it } from "vitest";
import { MOCK_METRIC_DEFINITIONS } from "./fixtures";
import {
  MetricRegistry,
  resolveMetricObservationValue,
  type MetricDefinition,
} from "./registry";

describe("MetricRegistry", () => {
  const registry = new MetricRegistry(MOCK_METRIC_DEFINITIONS);

  it("rejects duplicate platform, key and version tuples", () => {
    expect(
      () =>
        new MetricRegistry([
          MOCK_METRIC_DEFINITIONS[0],
          { ...MOCK_METRIC_DEFINITIONS[0], id: "duplicate-id" },
        ]),
    ).toThrow("Duplicate metric definition: youtube:views:v1");
  });

  it("filters definitions by platform", () => {
    expect(registry.list("facebook")).toEqual([MOCK_METRIC_DEFINITIONS[1]]);
  });

  it("looks up a metric by platform, key and version", () => {
    expect(registry.find("youtube", "views", 1)).toEqual(
      MOCK_METRIC_DEFINITIONS[0],
    );
    expect(registry.find("youtube", "views", 2)).toBeUndefined();
  });

  it("preserves timezone, caveat and availability metadata", () => {
    const definition = registry.find("tiktok", "views", 1);

    expect(definition).toMatchObject({
      availability: "not_available",
      timezoneBehavior:
        "Store observations in UTC and retain the account timezone as metadata.",
      caveat:
        "Mock only; this status is a fixture scenario, not an API capability claim.",
    } satisfies Partial<MetricDefinition>);
  });
});

describe("resolveMetricObservationValue", () => {
  it("never converts unavailable or permission-denied values to zero", () => {
    expect(
      resolveMetricObservationValue({ status: "not_available", value: null }),
    ).toBeNull();
    expect(
      resolveMetricObservationValue({
        status: "permission_denied",
        value: null,
      }),
    ).toBeNull();
  });

  it("preserves available zero values", () => {
    expect(
      resolveMetricObservationValue({ status: "available", value: 0 }),
    ).toBe(0);
  });
});
