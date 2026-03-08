import { describe, it, expect } from "vitest";
import { createElevator, FLOORS, ELEVATOR_IDS } from "./elevator.js";

describe("createElevator", () => {
  it("creates elevator with required fields", () => {
    const e = createElevator("A", "up", [], 1);
    expect(e).toHaveProperty("elevatorId", "A");
    expect(e).toHaveProperty("direction", "up");
    expect(e).toHaveProperty("stopsQueue", []);
    expect(e).toHaveProperty("currentElevatorPosition", 1);
  });

  it("copies stopsQueue so original is not mutated", () => {
    const queue = [2, 4];
    const e = createElevator("A", "up", queue, 1);
    e.stopsQueue.push(6);
    expect(queue).toEqual([2, 4]);
  });

  it("defaults stopsQueue to empty array when not provided", () => {
    const e = createElevator("A", "down", undefined, 10);
    expect(e.stopsQueue).toEqual([]);
  });

  it("defaults currentElevatorPosition to 1 when not provided", () => {
    const e = createElevator("B", "up", []);
    expect(e.currentElevatorPosition).toBe(1);
  });
});

describe("elevator constants", () => {
  it("FLOORS is 10", () => {
    expect(FLOORS).toBe(10);
  });

  it("ELEVATOR_IDS contains A through E", () => {
    expect(ELEVATOR_IDS).toEqual(["A", "B", "C", "D", "E"]);
  });
});
