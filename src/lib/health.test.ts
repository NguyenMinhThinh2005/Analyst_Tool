import { describe, expect, it } from "vitest";
import { getHealthSnapshot } from "./health";

describe("getHealthSnapshot", () => {
  it("returns a deterministic Phase 0 health payload", () => {
    expect(getHealthSnapshot()).toEqual({
      status: "ok",
      service: "channel-profit-analyst",
      phase: 0,
    });
  });
});
