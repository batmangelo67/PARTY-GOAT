import { describe, expect, it } from "vitest";
import { readSwipe, swipeTilt } from "./swipe";

describe("card swipes", () => {
  it("deals the next card on a drag to the left and goes back on one to the right", () => {
    expect(readSwipe(-120, 400, true)).toBe("next");
    expect(readSwipe(120, 400, true)).toBe("back");
  });

  it("counts a short fast flick but not a slow nudge or a tap", () => {
    expect(readSwipe(-40, 50, true)).toBe("next");
    expect(readSwipe(-40, 600, true)).toBe("none");
    expect(readSwipe(-3, 1, true)).toBe("none");
  });

  it("has nothing to go back to on the first card", () => {
    expect(readSwipe(200, 300, false)).toBe("none");
  });

  it("limits the tilt", () => {
    expect(swipeTilt(1000)).toBe(10);
    expect(swipeTilt(-1000)).toBe(-10);
    expect(swipeTilt(0)).toBe(0);
  });
});
