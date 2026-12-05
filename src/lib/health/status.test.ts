import { describe, it, expect } from "vitest";
import { healthStatus, type HealthEvent } from "./status";

const TODAY = "2026-12-04";

function event(
  type: string,
  start_date: string,
  end_date: string | null = null,
): HealthEvent {
  return { type, start_date, end_date };
}

describe("healthStatus", () => {
  it("returns null when there are no events", () => {
    const events: HealthEvent[] = [];
    expect(healthStatus(events, TODAY)).toBeNull();
  });

  it("returns resting when a sickness covers today", () => {
    const sick = event("sick", "2026-12-02", "2026-12-06");
    const events = [sick];

    expect(healthStatus(events, TODAY)).toEqual({
      id: "resting",
      event: sick,
    });
  });

  it("returns resting for an ongoing sickness without an end date", () => {
    const sick = event("sick", "2026-12-01");
    const events = [sick];
    expect(healthStatus(events, TODAY)).toEqual({ id: "resting", event: sick });
  });

  it("returns resting when the sickness ends today", () => {
    const sick = event("sick", "2026-11-30", TODAY);
    const events = [sick];
    expect(healthStatus(events, TODAY)).toEqual({ id: "resting", event: sick });
  });

  it("returns returning when the sickness ended exactly 7 days ago", () => {
    const sick = event("sick", "2026-11-20", "2026-11-27");
    const events = [sick];
    expect(healthStatus(events, TODAY)).toEqual({
      id: "returning",
      event: sick,
    });
  });

  it("prefers returning over travelling", () => {
    const sick = event("sick", "2026-11-20", "2026-11-27");
    const travel = event("travel", "2026-12-01", "2026-12-08");
    const events = [sick, travel];
    expect(healthStatus(events, TODAY)).toEqual({
      id: "returning",
      event: sick,
    });
  });

  it("returns null after a trip has ended (travel never means returning)", () => {
    const travel = event("travel", "2026-12-01", "2026-12-03");
    const events = [travel];
    expect(healthStatus(events, TODAY)).toBeNull();
  });

  it("returns travelling when a trip covers today", () => {
    const travel = event("travel", "2026-12-01", TODAY);
    const events = [travel];
    expect(healthStatus(events, TODAY)).toEqual({
      id: "travelling",
      event: travel,
    });
  });

  it("returns null when an injury ended 8 days ago", () => {
    const injury = event("injured", "2026-11-01", "2026-11-26");
    const events = [injury];
    expect(healthStatus(events, TODAY)).toBeNull();
  });
});
