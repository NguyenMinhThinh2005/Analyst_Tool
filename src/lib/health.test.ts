import { describe, expect, it } from "vitest";
import { getHealthSnapshot } from "./health";

describe("getHealthSnapshot", () => {
  it("returns a deterministic Phase 1 health payload", () => {
    expect(getHealthSnapshot()).toEqual({
      status: "ok",
      service: "channel-profit-analyst",
      phase: 1,
    });
  });
});
