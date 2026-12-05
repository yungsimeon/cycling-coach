import { describe, it, expect } from "vitest";
import { targetWatts } from "./power";

describe("targetWatts", () => {
  it("converts a percentage of FTP into watts", () => {
    expect(targetWatts(340, 50)).toBe(170);
  });

  it("returns 0 instead of negative watts", () => {
    // The lower end of a step's range is pctFtp - 5, so steps below 5 % would otherwise give negative watts.
    expect(targetWatts(340, -2)).toBe(0);
  });
});
