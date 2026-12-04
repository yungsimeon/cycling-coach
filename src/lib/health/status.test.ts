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
  it("returns null if no events present", () => {
    const events: HealthEvent[] = [];
    expect(healthStatus(events, TODAY)).toBeNull();
  });

  it("for sickness covering today it returns 'resting' ", () => {
    const sick = event("sick", "2026-12-02", "2026-12-06");
    const events = [sick];

    expect(healthStatus(events, TODAY)).toEqual({
      id: "resting",
      event: sick,
    });
  });

  it("for still ongoing sickness returns 'resting' ", () => {
    const sick = event("sick", "2026-12-01");
    const events = [sick];
    expect(healthStatus(events, TODAY)).toEqual({ id: "resting", event: sick });
  });

  it("for sickness ending today return 'resting' ", () => {
    const sick = event("sick", "2026-11-30", TODAY);
    const events = [sick];
    expect(healthStatus(events, TODAY)).toEqual({ id: "resting", event: sick });
  });

  it("for sickness ending 7days ago or less, return 'returning", () => {
    const sick = event("sick", "2026-11-30", "2026-12-01");
    const events = [sick];
    expect(healthStatus(events, TODAY)).toEqual({
      id: "returning",
      event: sick,
    });
  });

  it("for recently sick and travelling today, return 'returning'", () => {
    const sick = event("sick", "2026-11-28", "2026-11-27");
    const travel = event("travel", "2026-12-01", "2026-12-08");
    const events = [sick, travel];
    expect(healthStatus(events, TODAY)).toEqual({
      id: "returning",
      event: sick,
    });
  });

  it("for travel that ended recently, return null", () => {
    const travel = event("travel", "2026-12-01", "2026-12-03");
    const events = [travel];
    expect(healthStatus(events, TODAY)).toBeNull();
  });

  it("for travelling today, return travelling", () => {
    const travel = event("travel", "2026-12-01", TODAY);
    const events = [travel];
    expect(healthStatus(events, TODAY)).toEqual({
      id: "travelling",
      event: travel,
    });
  });

  it("for sickness/injury longer than 7days ago, return null", () => {
    const injury = event("injured", "2026-11-01", "2026-11-26");
    const events = [injury];
    expect(healthStatus(events, TODAY)).toBeNull();
  });
});
