import { describe, it, expect } from "vitest";
import {
  seed,
  advanceApplication,
  validPhases,
  canApply,
  interviewClashes,
  phaseSummary,
} from "../src/domain";

describe("application workflow", () => {
  it("counts current phase names correctly across different hiring sequences", () => {
    const state = seed();
    const custom = {
      ...state.applications[0],
      phases: ["Applied", "Portfolio review", "Interview", "Offer"],
      stage: 1,
    };
    const withdrawn = { ...state.applications[1], state: "withdrawn" as const };
    const summary = phaseSummary([custom, withdrawn]);
    expect(
      summary.find((item) => item.label === "Portfolio review")?.count,
    ).toBe(1);
    expect(summary.find((item) => item.label === "Screening")?.count).toBe(0);
    expect(summary.reduce((sum, item) => sum + item.count, 0)).toBe(1);
  });
  it("preserves previous events when a recruiter advances a phase", () => {
    const state = seed();
    const original = state.applications[1];
    const changed = advanceApplication(
      original,
      "Your portfolio is ready for discussion.",
      "2026-12-03",
    );
    expect(changed.stage).toBe(original.stage + 1);
    expect(changed.events).toHaveLength(original.events.length + 1);
    expect(original.stage).toBe(1);
  });
  it("marks the final phase as an offer and prevents advancing terminal applications", () => {
    const app = seed().applications[2];
    const offer = advanceApplication(
      app,
      "We have an offer for you.",
      "2026-12-03",
    );
    expect(offer.state).toBe("offer");
    expect(() => advanceApplication(offer, "", "2026-12-03")).toThrow();
    expect(() =>
      advanceApplication({ ...app, state: "withdrawn" }, "", "2026-12-03"),
    ).toThrow();
  });
  it("prevents duplicate applications and applications to closed roles", () => {
    const state = seed();
    expect(canApply(state, "job1")).toBe(false);
    expect(canApply(state, "job5")).toBe(true);
    state.jobs.find((j) => j.id === "job5")!.status = "closed";
    expect(canApply(state, "job5")).toBe(false);
  });
  it("validates distinct nonempty phases", () => {
    expect(validPhases(["Applied", "Interview", "Offer"])).toBe(true);
    expect(validPhases(["Applied", "applied"])).toBe(false);
    expect(validPhases(["Applied", ""])).toBe(false);
  });
});
describe("interview scheduling", () => {
  it("rejects overlapping interviews but permits adjacent slots", () => {
    const events = [
      {
        id: "a",
        applicationId: "x",
        title: "Interview",
        date: "2026-12-10",
        time: "10:00",
        duration: "30",
        location: "Video",
        status: "scheduled" as const,
      },
    ];
    expect(interviewClashes(events, "2026-12-10", "10:15", "30")).toBe(true);
    expect(interviewClashes(events, "2026-12-10", "10:30", "30")).toBe(false);
    expect(interviewClashes(events, "2026-12-10", "10:00", "30", "a")).toBe(
      false,
    );
  });
  it("ignores cancelled interviews", () => {
    const state = seed();
    const e = state.interviews[0];
    e.status = "cancelled";
    expect(interviewClashes([e], e.date, e.time, e.duration)).toBe(false);
  });
});
