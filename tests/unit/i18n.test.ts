import { describe, expect, it } from "vitest";
import en from "@/messages/en.json";
import ta from "@/messages/ta.json";
import { routing } from "@/i18n/routing";

function keys(obj: object, prefix = ""): string[] {
  return Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === "object" ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`],
  );
}

describe("i18n", () => {
  it("defaults to Tamil and supports English", () => {
    expect(routing.defaultLocale).toBe("ta");
    expect(routing.locales).toEqual(["ta", "en"]);
  });

  it("has the same message keys in Tamil and English", () => {
    expect(keys(ta).sort()).toEqual(keys(en).sort());
  });

  it("has no empty strings", () => {
    for (const messages of [ta, en]) {
      const flat = JSON.stringify(messages);
      expect(flat).not.toMatch(/:""/);
    }
  });
});
