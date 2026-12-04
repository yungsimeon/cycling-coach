import { describe, it, expect } from "vitest";
import { formatPaceSeconds } from "./units";

describe("formatPaceSeconds", () => {
  it("formats whole minutes and seconds", () => {
    expect(formatPaceSeconds(225)).toBe("3:45 min/km");
  });
  it("returns dash for null", () => {
    expect(formatPaceSeconds(null)).toBe("–");
  });
  it("pads single-digit seconds with a zero", () => {
    expect(formatPaceSeconds(248)).toBe("4:08 min/km");
  });
  it("rounds decimal input to whole number", () => {
    expect(formatPaceSeconds(233.4)).toBe("3:53 min/km");
  });
  it("returns dash for 0 and negative numbers", () => {
    expect(formatPaceSeconds(-13)).toBe("–");
    expect(formatPaceSeconds(0)).toBe("–");
  });
  it("round first and then split into minutes and seconds", () => {
    expect(formatPaceSeconds(59.6)).toBe("1:00 min/km");
  });
});
