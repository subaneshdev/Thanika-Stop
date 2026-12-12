import { describe, expect, it } from "vitest";
import {
  overdueDays,
  retentionCutoffs,
  safeEqual,
  statusLabel,
  trackUrl,
  waNumber,
} from "../../supabase/functions/_shared/logic";

describe("edge function helpers", () => {
  it("compares secrets exactly", () => {
    expect(safeEqual("abc", "abc")).toBe(true);
    expect(safeEqual("abc", "abd")).toBe(false);
    expect(safeEqual("abc", "abcd")).toBe(false);
    expect(safeEqual("", "")).toBe(false);
  });
  it("formats WhatsApp numbers and never messages demo numbers", () => {
    expect(waNumber("919876543210")).toBe("919876543210");
    expect(waNumber("98765 43210")).toBe("919876543210");
    expect(waNumber("910000000001")).toBeNull();
    expect(waNumber(null)).toBeNull();
  });
  it("labels statuses in both languages", () => {
    expect(statusLabel("resolved", "ta")).toBe("தீர்க்கப்பட்டது");
    expect(statusLabel("in_progress", "en")).toBe("In progress");
  });
  it("builds the track link", () => {
    expect(trackUrl("https://x.in/", "ta", "KLT-2026-000001")).toBe(
      "https://x.in/ta/track?t=KLT-2026-000001",
    );
  });
  it("computes retention cut-offs from settings", () => {
    const now = new Date("2026-12-12T00:00:00Z");
    const c = retentionCutoffs(
      { media_months_after_close: 12, anonymise_years_after_close: 3 },
      now,
    );
    expect(c.mediaBefore.startsWith("2025-12-12")).toBe(true);
    expect(c.anonymiseBefore.startsWith("2023-12-12")).toBe(true);
    expect(retentionCutoffs(null, now).mediaBefore.startsWith("2025-12-12")).toBe(true);
  });
  it("counts overdue days", () => {
    expect(overdueDays("2026-12-10T00:00:00Z", Date.parse("2026-12-12T01:00:00Z"))).toBe(2);
  });
});
