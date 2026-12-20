import { describe, expect, it } from "vitest";
import { avatarColor, avatarInitial } from "./avatar";

describe("avatar", () => {
  it("cycles colors by seat and handles any index", () => {
    expect(avatarColor(0)).toBe(avatarColor(6));
    expect(avatarColor(1)).not.toBe(avatarColor(0));
    expect(avatarColor(-1)).toBe(avatarColor(5));
  });

  it("uses the first character, emoji included, uppercased", () => {
    expect(avatarInitial("  giulia")).toBe("G");
    expect(avatarInitial("🐐 Bea")).toBe("🐐");
    expect(avatarInitial("   ")).toBe("?");
  });
});
