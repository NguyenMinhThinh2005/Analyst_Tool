import { describe, expect, it } from "vitest";
import {
  formatContentAgeDisplay,
  formatMetricDisplay,
  formatPublishedAtDisplay,
  MOCK_OVERVIEW_DATA,
} from "./mock-overview";

describe("Mock overview view-model and pure formatters", () => {
  describe("formatMetricDisplay", () => {
    it("preserves positive decimal string directly without floating point conversion", () => {
      expect(formatMetricDisplay("available", "1250")).toBe("1250");
      expect(formatMetricDisplay("available", "98.75")).toBe("98.75");
      expect(formatMetricDisplay("available", "0.125")).toBe("0.125");
    });

    it("preserves zero as '0' (distinct from null)", () => {
      expect(formatMetricDisplay("available", "0")).toBe("0");
    });

    it("formats 'not_available' as 'Not available' and never as '0'", () => {
      const result = formatMetricDisplay("not_available", null);
      expect(result).toBe("Not available");
      expect(result).not.toBe("0");
    });

    it("formats 'permission_denied' as 'Permission denied' and never as '0'", () => {
      const result = formatMetricDisplay("permission_denied", null);
      expect(result).toBe("Permission denied");
      expect(result).not.toBe("0");
    });
  });

  describe("formatContentAgeDisplay", () => {
    it("formats 0 seconds as '0h (0s)'", () => {
      expect(formatContentAgeDisplay(0)).toBe("0h (0s)");
    });

    it("formats 3600 seconds as '1h (3,600s)'", () => {
      expect(formatContentAgeDisplay(3600)).toBe("1h (3,600s)");
    });

    it("formats 54000 seconds as '15h (54,000s)'", () => {
      expect(formatContentAgeDisplay(54000)).toBe("15h (54,000s)");
    });

    it("throws when passed negative age seconds", () => {
      expect(() => formatContentAgeDisplay(-10)).toThrow(
        "Age seconds cannot be negative.",
      );
    });
  });

  describe("formatPublishedAtDisplay", () => {
    it("formats ISO instant with explicit timezone label deterministically", () => {
      const formatted = formatPublishedAtDisplay(
        "2026-08-19T01:00:00.000Z",
        "Asia/Ho_Chi_Minh",
      );
      expect(formatted).toBe("2026-08-19 01:00:00 UTC [Asia/Ho_Chi_Minh]");
    });
  });

  describe("MOCK_OVERVIEW_DATA fixture integrity", () => {
    it("contains YouTube, Facebook, and TikTok platforms marked as 'Not connected / Mock data'", () => {
      const platformNames = MOCK_OVERVIEW_DATA.platforms.map((p) => p.platform);
      expect(platformNames).toContain("YouTube");
      expect(platformNames).toContain("Facebook");
      expect(platformNames).toContain("TikTok");

      for (const p of MOCK_OVERVIEW_DATA.platforms) {
        expect(p.statusBadge).toBe("Not connected / Mock data");
      }
    });

    it("ensures all mock rows use normalizationKind 'identity' and version > 0", () => {
      for (const row of MOCK_OVERVIEW_DATA.rows) {
        expect(row.normalizationKind).toBe("identity");
        expect(row.normalizationVersion).toBeGreaterThan(0);
      }
    });

    it("contains header with MOCK / UNVERIFIED badge and health notice", () => {
      expect(MOCK_OVERVIEW_DATA.header.title).toBe("Channel Profit Analyst");
      expect(MOCK_OVERVIEW_DATA.header.badge).toBe("MOCK / UNVERIFIED");
      expect(MOCK_OVERVIEW_DATA.header.healthNotice).toContain(
        "MOCK / UNVERIFIED",
      );
    });
  });
});
