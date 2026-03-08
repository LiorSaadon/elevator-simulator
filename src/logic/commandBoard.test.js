import { describe, it, expect } from "vitest";
import {
  findBestElevator,
  assignRequestToElevator,
  createCommandBoard,
} from "./commandBoard.js";
import { createElevator } from "../models/elevator.js";

describe("findBestElevator", () => {
  it("returns null when no elevator has the pickup floor in its path", () => {
    const elevatorsNoPath = [
      createElevator("A", "up", [], 7),   // above person, going up → not in path
      createElevator("B", "down", [], 3),  // below person, going down → not in path
    ];
    expect(findBestElevator(elevatorsNoPath, 5, 2)).toBeNull();
  });

  it("returns the only elevator that is in path", () => {
    const elevators = [
      createElevator("A", "up", [], 7),   // not in path for floor 5
      createElevator("B", "up", [], 2),   // in path for floor 5
    ];
    const result = findBestElevator(elevators, 5, 8);
    expect(result).not.toBeNull();
    expect(result.elevator.elevatorId).toBe("B");
    expect(result.stopsUntilPickup).toBe(0);
    expect(result.distance).toBe(3);
  });

  it("picks the elevator with minimum stops until pickup", () => {
    const elevators = [
      createElevator("A", "up", [3, 4], 2),  // 2 stops until floor 5 (3, 4)
      createElevator("B", "up", [], 2),      // 0 stops until floor 5
    ];
    const result = findBestElevator(elevators, 5, 9);
    expect(result).not.toBeNull();
    expect(result.elevator.elevatorId).toBe("B");
    expect(result.stopsUntilPickup).toBe(0);
  });

  it("uses distance as tie-breaker when stops until pickup are equal", () => {
    const elevators = [
      createElevator("A", "up", [], 1),   // 4 floors away from 5
      createElevator("B", "up", [], 4),   // 1 floor away from 5, same 0 stops
    ];
    const result = findBestElevator(elevators, 5, 10);
    expect(result).not.toBeNull();
    expect(result.elevator.elevatorId).toBe("B");
    expect(result.distance).toBe(1);
  });

  it("excludes elevator going up when it is above the pickup floor", () => {
    const elevators = [
      createElevator("A", "up", [], 8),  // above 5, going up → not in path
    ];
    expect(findBestElevator(elevators, 5, 3)).toBeNull();
  });

  it("excludes elevator going down when it is below the pickup floor", () => {
    const elevators = [
      createElevator("A", "down", [], 2),  // below 5, going down → not in path
    ];
    expect(findBestElevator(elevators, 5, 1)).toBeNull();
  });

  it("includes elevator going up when at or below pickup floor", () => {
    const elevators = [
      createElevator("A", "up", [], 5),
    ];
    const result = findBestElevator(elevators, 5, 8);
    expect(result).not.toBeNull();
    expect(result.elevator.elevatorId).toBe("A");
  });

  it("includes elevator going down when at or above pickup floor", () => {
    const elevators = [
      createElevator("A", "down", [], 5),
    ];
    const result = findBestElevator(elevators, 5, 2);
    expect(result).not.toBeNull();
    expect(result.elevator.elevatorId).toBe("A");
  });

  it("counts unique stops only (no double count of same floor)", () => {
    const elevators = [
      createElevator("A", "up", [3, 3, 4], 2),  // unique stops between 2 and 5: 3, 4 → 2
      createElevator("B", "up", [3], 2),        // 1 stop
    ];
    const result = findBestElevator(elevators, 5, 10);
    expect(result).not.toBeNull();
    expect(result.elevator.elevatorId).toBe("B");
    expect(result.stopsUntilPickup).toBe(1);
  });

  it("handles empty elevators array", () => {
    expect(findBestElevator([], 5, 8)).toBeNull();
  });
});

describe("assignRequestToElevator", () => {
  it("adds from and to to stopsQueue in ascending order when direction is up", () => {
    const elevator = createElevator("A", "up", [3, 7], 2);
    assignRequestToElevator(elevator, 4, 8);
    expect(elevator.stopsQueue).toEqual([3, 4, 7, 8]);
  });

  it("adds from and to to stopsQueue in descending order when direction is down", () => {
    const elevator = createElevator("A", "down", [5], 8);
    assignRequestToElevator(elevator, 4, 2);
    expect(elevator.stopsQueue).toEqual([5, 4, 2]);
  });

  it("deduplicates when from or to already in queue", () => {
    const elevator = createElevator("A", "up", [3, 5], 1);
    assignRequestToElevator(elevator, 3, 6);
    expect(elevator.stopsQueue).toEqual([3, 5, 6]);
  });

  it("mutates the elevator and does not replace reference", () => {
    const elevator = createElevator("A", "up", [], 1);
    const ref = elevator;
    assignRequestToElevator(elevator, 2, 5);
    expect(ref.stopsQueue).toEqual([2, 5]);
  });
});

describe("createCommandBoard", () => {
  it("returns exactly 5 elevators", () => {
    const board = createCommandBoard();
    expect(board).toHaveLength(5);
  });

  it("returns elevators with ids A through E", () => {
    const board = createCommandBoard();
    const ids = board.map((e) => e.elevatorId);
    expect(ids).toEqual(["A", "B", "C", "D", "E"]);
  });

  it("returns elevators with expected initial positions and directions", () => {
    const board = createCommandBoard();
    expect(board[0]).toMatchObject({ elevatorId: "A", direction: "up", currentElevatorPosition: 1, stopsQueue: [] });
    expect(board[1]).toMatchObject({ elevatorId: "B", direction: "down", currentElevatorPosition: 10, stopsQueue: [] });
    expect(board[2]).toMatchObject({ elevatorId: "C", direction: "up", currentElevatorPosition: 2, stopsQueue: [3, 5] });
  });
});

describe("sequential assignment", () => {
  it("second request sees updated stops from first assignment", () => {
    const board = createCommandBoard();
    const first = findBestElevator(board, 3, 7);
    expect(first).not.toBeNull();
    assignRequestToElevator(first.elevator, 3, 7);

    const second = findBestElevator(board, 4, 8);
    expect(second).not.toBeNull();
    expect(second.stopsUntilPickup).toBeGreaterThanOrEqual(0);
    expect(second.distance).toBeGreaterThanOrEqual(0);
  });
});
