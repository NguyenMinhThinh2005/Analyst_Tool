import { describe, expect, it } from "vitest";
import type { MetricObservation } from "@/lib/metrics/observations/contract";
import {
  CANONICAL_AGE_CHECKPOINTS,
  resolveAgeCheckpoint,
  validateNormalizedStatusValue,
} from "./contract";
import { normalizeObservationIdentity } from "./normalize";

function createMockObservation(
  overrides?: Partial<MetricObservation>,
): MetricObservation {
  return {
    id: "00000000-0000-4000-8000-000000000010",
    contentId: "00000000-0000-4000-8000-000000000020",
    metricDefinitionId: "youtube.views.v1",
    observedAt: new Date("2026-08-19T02:00:00.000Z"),
    contentAgeSeconds: 3600,
    status: "available",
    numericValue: "1250",
    rawApiSnapshotId: null,
    createdAt: new Date("2026-08-19T02:00:01.000Z"),
    ...overrides,
  };
}

describe("normalizeObservationIdentity", () => {
  it("1. preserves available positive numeric value", () => {
    const obs = createMockObservation({ numericValue: "1250" });
    const normalized = normalizeObservationIdentity(obs);

    expect(normalized.status).toBe("available");
    expect(normalized.numericValue).toBe("1250");
  });

  it("2. preserves available zero value as '0' (distinct from null)", () => {
    const obs = createMockObservation({ numericValue: "0" });
    const normalized = normalizeObservationIdentity(obs);

    expect(normalized.status).toBe("available");
    expect(normalized.numericValue).toBe("0");
    expect(normalized.numericValue).not.toBeNull();
  });

  it("3. preserves not_available status with null numeric value", () => {
    const obs = createMockObservation({
      status: "not_available",
      numericValue: null,
    });
    const normalized = normalizeObservationIdentity(obs);

    expect(normalized.status).toBe("not_available");
    expect(normalized.numericValue).toBeNull();
  });

  it("4. preserves permission_denied status with null numeric value", () => {
    const obs = createMockObservation({
      status: "permission_denied",
      numericValue: null,
    });
    const normalized = normalizeObservationIdentity(obs);

    expect(normalized.status).toBe("permission_denied");
    expect(normalized.numericValue).toBeNull();
  });

  it("5. preserves source observation ID as provenance link", () => {
    const obs = createMockObservation({
      id: "source-obs-uuid-1234",
    });
    const normalized = normalizeObservationIdentity(obs);

    expect(normalized.sourceObservationId).toBe("source-obs-uuid-1234");
    expect(normalized.contentId).toBe(obs.contentId);
    expect(normalized.metricDefinitionId).toBe(obs.metricDefinitionId);
  });

  it("6. preserves normalization version", () => {
    const obs = createMockObservation();
    const normalized = normalizeObservationIdentity(obs, 2);

    expect(normalized.normalizationKind).toBe("identity");
    expect(normalized.normalizationVersion).toBe(2);
  });

  it("7. produces deterministic results on repeated normalization runs", () => {
    const obs = createMockObservation();
    const run1 = normalizeObservationIdentity(obs, 1);
    const run2 = normalizeObservationIdentity(obs, 1);

    expect(run1.contentId).toBe(run2.contentId);
    expect(run1.metricDefinitionId).toBe(run2.metricDefinitionId);
    expect(run1.sourceObservationId).toBe(run2.sourceObservationId);
    expect(run1.normalizationKind).toBe(run2.normalizationKind);
    expect(run1.normalizationVersion).toBe(run2.normalizationVersion);
    expect(run1.status).toBe(run2.status);
    expect(run1.numericValue).toBe(run2.numericValue);
  });

  it("8. rejects invalid inputs (missing id, invalid version, invalid status/value)", () => {
    // Missing source id
    expect(() =>
      normalizeObservationIdentity(createMockObservation({ id: "" })),
    ).toThrowError(
      "Cannot normalize an observation without a persisted source",
    );

    // Invalid version
    expect(() =>
      normalizeObservationIdentity(createMockObservation(), 0),
    ).toThrowError("Invalid normalization version");

    // Invalid status/value (available + null)
    expect(() =>
      normalizeObservationIdentity(
        createMockObservation({ status: "available", numericValue: null }),
      ),
    ).toThrowError("Invalid observation status/value combination");

    // Invalid status/value (not_available + "100")
    expect(() =>
      normalizeObservationIdentity(
        createMockObservation({
          status: "not_available",
          numericValue: "100",
        }),
      ),
    ).toThrowError("Invalid observation status/value combination");
  });

  it("9. preserves exact decimal string precision without floating point error", () => {
    const obs = createMockObservation({ numericValue: "0.125" });
    const normalized = normalizeObservationIdentity(obs);

    expect(normalized.numericValue).toBe("0.125");

    const largeObs = createMockObservation({
      numericValue: "9007199254740993.555",
    });
    const largeNormalized = normalizeObservationIdentity(largeObs);
    expect(largeNormalized.numericValue).toBe("9007199254740993.555");
  });
});

describe("Canonical age checkpoints & resolveAgeCheckpoint", () => {
  it("defines exact canonical checkpoint constants", () => {
    expect(CANONICAL_AGE_CHECKPOINTS).toEqual([
      3600, 21600, 86400, 259200, 604800, 2419200,
    ]);
  });

  it("returns null for ages under 1 hour (3600 seconds)", () => {
    expect(resolveAgeCheckpoint(0)).toBeNull();
    expect(resolveAgeCheckpoint(1800)).toBeNull();
    expect(resolveAgeCheckpoint(3599)).toBeNull();
  });

  it("resolves exact completed checkpoints", () => {
    expect(resolveAgeCheckpoint(3600)).toBe(3600); // 1h
    expect(resolveAgeCheckpoint(7200)).toBe(3600); // 2h -> 1h completed
    expect(resolveAgeCheckpoint(21600)).toBe(21600); // 6h
    expect(resolveAgeCheckpoint(30000)).toBe(21600); // 8h20m -> 6h completed
    expect(resolveAgeCheckpoint(86400)).toBe(86400); // 24h
    expect(resolveAgeCheckpoint(259200)).toBe(259200); // 72h
    expect(resolveAgeCheckpoint(604800)).toBe(604800); // 7d
    expect(resolveAgeCheckpoint(2419200)).toBe(2419200); // 28d
    expect(resolveAgeCheckpoint(3000000)).toBe(2419200); // > 28d -> 28d completed
  });

  it("rejects negative content age", () => {
    expect(() => resolveAgeCheckpoint(-1)).toThrowError(
      "Content age cannot be negative.",
    );
  });
});

describe("validateNormalizedStatusValue", () => {
  it("validates available with valid decimal string", () => {
    expect(validateNormalizedStatusValue("available", "100")).toBe(true);
    expect(validateNormalizedStatusValue("available", "0")).toBe(true);
    expect(validateNormalizedStatusValue("available", "0.5")).toBe(true);
  });

  it("rejects available with null or invalid string", () => {
    expect(validateNormalizedStatusValue("available", null)).toBe(false);
    expect(validateNormalizedStatusValue("available", "invalid")).toBe(false);
  });

  it("validates not_available and permission_denied with null", () => {
    expect(validateNormalizedStatusValue("not_available", null)).toBe(true);
    expect(validateNormalizedStatusValue("permission_denied", null)).toBe(true);
  });

  it("rejects not_available and permission_denied with non-null", () => {
    expect(validateNormalizedStatusValue("not_available", "0")).toBe(false);
    expect(validateNormalizedStatusValue("permission_denied", "10")).toBe(
      false,
    );
  });
});
