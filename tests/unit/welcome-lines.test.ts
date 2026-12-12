import { describe, expect, it } from "vitest";
import { lines } from "@/components/welcome/lines";

describe("welcome lines", () => {
  it("keeps initials inside a sentence", () => {
    expect(lines("Welcome! I'm your MTC N. Thanika. Every street matters.")).toEqual([
      "Welcome!",
      "I'm your MTC N. Thanika.",
      "Every street matters.",
    ]);
  });
  it("handles Tamil initials", () => {
    expect(lines("வருக! நான் உங்கள் எம்.டி.சி. என். தணிகா. நன்றி.")).toEqual([
      "வருக!",
      "நான் உங்கள் எம்.டி.சி. என். தணிகா.",
      "நன்றி.",
    ]);
  });
});
