import { describe, expect, it } from "vitest";
import { createSessionToken, verifySessionToken } from "./session";

const secret = "01234567890123456789012345678901";

describe("internal auth session", () => {
  it("accepts a valid signed token", async () => {
    const token = await createSessionToken(secret, "owner", 1_000);
    await expect(verifySessionToken(secret, token, 1_001)).resolves.toBe(true);
  });

  it("rejects an expired token", async () => {
    const token = await createSessionToken(secret, "owner", 1_000);
    await expect(verifySessionToken(secret, token, 100_000)).resolves.toBe(
      false,
    );
  });

  it("rejects a tampered token", async () => {
    const token = await createSessionToken(secret, "owner", 1_000);
    const tampered = `${token.slice(0, -1)}x`;
    await expect(verifySessionToken(secret, tampered, 1_001)).resolves.toBe(
      false,
    );
  });
});
