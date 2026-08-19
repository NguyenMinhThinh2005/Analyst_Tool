import { describe, expect, it } from "vitest";
import { calculateContentAgeSeconds } from "./content-age";
import { validateObservationStatusValue } from "./contract";

describe("calculateContentAgeSeconds", () => {
  it("returns 0 when observedAt equals publishedAt (same instant)", () => {
    const publishedAt = new Date("2026-08-19T08:00:00.000Z");
    const observedAt = new Date("2026-08-19T08:00:00.000Z");
    expect(calculateContentAgeSeconds(publishedAt, observedAt)).toBe(0);
  });

  it("returns 3600 for an observation exactly 1 hour after publication", () => {
    const publishedAt = new Date("2026-08-19T08:00:00.000Z");
    const observedAt = new Date("2026-08-19T09:00:00.000Z");
    expect(calculateContentAgeSeconds(publishedAt, observedAt)).toBe(3600);
  });

  it("returns 86400 for an observation exactly 24 hours after publication", () => {
    const publishedAt = new Date("2026-08-19T08:00:00.000Z");
    const observedAt = new Date("2026-08-20T08:00:00.000Z");
    expect(calculateContentAgeSeconds(publishedAt, observedAt)).toBe(86400);
  });

  it("yields identical content age regardless of input timezone offsets representing the same instant", () => {
    // 2026-08-19T15:00:00+07:00 is 2026-08-19T08:00:00Z
    const publishedAtOffset = new Date("2026-08-19T15:00:00.000+07:00");
    // 2026-08-19T11:00:00-04:00 is 2026-08-19T15:00:00Z (7 hours after publication)
    const observedAtOffset = new Date("2026-08-19T11:00:00.000-04:00");

    const publishedAtUtc = new Date("2026-08-19T08:00:00.000Z");
    const observedAtUtc = new Date("2026-08-19T15:00:00.000Z");

    const ageFromOffset = calculateContentAgeSeconds(
      publishedAtOffset,
      observedAtOffset,
    );
    const ageFromUtc = calculateContentAgeSeconds(
      publishedAtUtc,
      observedAtUtc,
    );

    expect(ageFromOffset).toBe(7 * 3600);
    expect(ageFromOffset).toBe(ageFromUtc);
  });

  it("rejects observation timestamps prior to publication with a clear error", () => {
    const publishedAt = new Date("2026-08-19T08:00:00.000Z");
    const observedAt = new Date("2026-08-19T07:59:59.000Z");

    expect(() =>
      calculateContentAgeSeconds(publishedAt, observedAt),
    ).toThrowError(
      "Observation time cannot be before content publication time.",
    );
  });
});

describe("validateObservationStatusValue", () => {
  it("accepts available status with positive numeric string", () => {
    expect(validateObservationStatusValue("available", "150")).toBe(true);
  });

  it("accepts available status with decimal string (exact precision)", () => {
    expect(validateObservationStatusValue("available", "0.125")).toBe(true);
    expect(validateObservationStatusValue("available", "98.75")).toBe(true);
  });

  it("accepts available status with '0' (zero is a valid value, distinct from null)", () => {
    expect(validateObservationStatusValue("available", "0")).toBe(true);
  });

  it("accepts large numeric strings beyond JS safe integer range without corruption", () => {
    expect(
      validateObservationStatusValue("available", "9007199254740993.123456789"),
    ).toBe(true);
  });

  it("rejects available status with null value or invalid numeric string", () => {
    expect(validateObservationStatusValue("available", null)).toBe(false);
    expect(validateObservationStatusValue("available", "abc")).toBe(false);
    expect(validateObservationStatusValue("available", "")).toBe(false);
    expect(validateObservationStatusValue("available", "12.34.56")).toBe(false);
  });

  it("accepts not_available status with null value", () => {
    expect(validateObservationStatusValue("not_available", null)).toBe(true);
  });

  it("rejects not_available status with non-null value", () => {
    expect(validateObservationStatusValue("not_available", "0")).toBe(false);
    expect(validateObservationStatusValue("not_available", "100")).toBe(false);
  });

  it("accepts permission_denied status with null value", () => {
    expect(validateObservationStatusValue("permission_denied", null)).toBe(
      true,
    );
  });

  it("rejects permission_denied status with non-null value", () => {
    expect(validateObservationStatusValue("permission_denied", "0")).toBe(
      false,
    );
    expect(validateObservationStatusValue("permission_denied", "50")).toBe(
      false,
    );
  });
});
