export const FLOORS = 10;
export const ELEVATOR_IDS = ["A", "B", "C", "D", "E"];

export function createElevator(elevatorId, direction, stopsQueue = [], currentElevatorPosition = 1) {
  return {
    elevatorId,
    direction,
    stopsQueue: [...stopsQueue],
    currentElevatorPosition,
  };
}
