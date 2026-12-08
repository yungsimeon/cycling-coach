import { describe, it, expect } from "vitest";
import { formatPaceSeconds, formatStepDuration } from "./units";

describe("formatPaceSeconds", () => {
  it("formats whole minutes and seconds", () => {
    expect(formatPaceSeconds(225)).toBe("3:45 min/km");
  });
  it("returns a dash for null", () => {
    expect(formatPaceSeconds(null)).toBe("–");
  });
  it("pads single-digit seconds with a zero", () => {
    expect(formatPaceSeconds(248)).toBe("4:08 min/km");
  });
  it("rounds decimal input to whole seconds", () => {
    expect(formatPaceSeconds(233.4)).toBe("3:53 min/km");
  });
  it("returns a dash for 0 and negative numbers", () => {
    expect(formatPaceSeconds(-13)).toBe("–");
    expect(formatPaceSeconds(0)).toBe("–");
  });
  it("rounds before splitting, so it never shows :60", () => {
    expect(formatPaceSeconds(59.6)).toBe("1:00 min/km");
  });
});

describe("formatStepDuration", () => {
  it("shows seconds below one minute", () => {
    expect(formatStepDuration(30)).toBe("30 s");
  });
  it("shows whole minutes without seconds", () => {
    expect(formatStepDuration(240)).toBe("4 min");
  });
  it("shows minutes and padded seconds", () => {
    expect(formatStepDuration(285)).toBe("4:45 min");
  });
  it("switches to hours from one hour on", () => {
    expect(formatStepDuration(6000)).toBe("1:40 h");
  });
});
