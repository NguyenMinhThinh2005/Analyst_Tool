import { describe, expect, it } from "vitest";
import { computeRawPayloadChecksum } from "./checksum";

describe("computeRawPayloadChecksum", () => {
  it("normalizes top-level object key order", () => {
    const a = { z: 1, a: 2, m: 3 };
    const b = { m: 3, z: 1, a: 2 };
    expect(computeRawPayloadChecksum(a)).toBe(computeRawPayloadChecksum(b));
  });

  it("normalizes nested object key order", () => {
    const a = { outer: { z: "last", a: "first" }, id: 1 };
    const b = { id: 1, outer: { a: "first", z: "last" } };
    expect(computeRawPayloadChecksum(a)).toBe(computeRawPayloadChecksum(b));
  });

  it("changes checksum when a scalar value changes", () => {
    expect(computeRawPayloadChecksum({ mock: true, count: 1 })).not.toBe(
      computeRawPayloadChecksum({ mock: true, count: 2 }),
    );
  });

  it("changes checksum when array element order changes", () => {
    const a = { items: [1, 2, 3] };
    const b = { items: [3, 2, 1] };
    expect(computeRawPayloadChecksum(a)).not.toBe(computeRawPayloadChecksum(b));
  });

  it("is deterministic across repeated calls with the same payload", () => {
    const payload = { mock: true, unverified: true, items: [{ id: "x" }] };
    const first = computeRawPayloadChecksum(payload);
    const second = computeRawPayloadChecksum(payload);
    const third = computeRawPayloadChecksum(payload);
    expect(first).toBe(second);
    expect(second).toBe(third);
  });
});
