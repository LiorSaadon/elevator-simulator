import { createElevator } from "../models/elevator.js";

 // True if the elevator's current path will pass the pickup floor (it can stop to pick up).
function isPickupInPath(elevator, pickupFloor) {
  const cur = elevator.currentElevatorPosition;
  if (elevator.direction === "up") return cur <= pickupFloor;
  return cur >= pickupFloor;
}

// returns the Set.size which is actually the stop count, or -1 if the elevator cannot reach the pickup floor (not in path).
function countStopsUntilPickup(elevator, pickupFloor) {
  const cur = elevator.currentElevatorPosition;
  const dir = elevator.direction;
  if (dir === "up") {
    if (cur > pickupFloor) return -1;
    const between = new Set(elevator.stopsQueue.filter((f) => f > cur && f < pickupFloor));
    return between.size;
  } else {
    if (cur < pickupFloor) return -1;
    const between = new Set(elevator.stopsQueue.filter((f) => f < cur && f > pickupFloor));
    return between.size;
  }
}

// Adding this so i can say that stops are more important than distance
const SCORE_STOPS_WEIGHT = 10;

// Score meaning "do not choose this elevator it is not in path
const SCORE_NEVER_CHOOSE = Infinity;

// Score for an elevator: lower is better.
// Primary: fewest stops until it picks up the person (wait time).
// Secondary: distance from elevator to pickup floor.
function scoreElevator(elevator, fromPosition) {
  const stopsUntilPickup = countStopsUntilPickup(elevator, fromPosition);
  const distance = Math.abs(elevator.currentElevatorPosition - fromPosition); //Math.abs is used since we don't care about negative distances
  const score = stopsUntilPickup === -1 ? SCORE_NEVER_CHOOSE : stopsUntilPickup * SCORE_STOPS_WEIGHT + distance;
  return { stopsUntilPickup, distance, score };
}

// Pick the best elevator: only considers elevators that have the pickup floor in their path.
// Among those, chooses minimum stops until it picks you up, then closest.
// Assignments are sequential: call once per request, in order.
export function findBestElevator(elevators, fromPosition, toPosition) {
  let best = null;
  let bestScore = null;
  let bestStopsUntilPickup = 0;
  let bestDistance = 0;

  for (const elevator of elevators) {
    // if the elevator's current path will not pass the pickup floor, skip it
    if (!isPickupInPath(elevator, fromPosition)) continue;

    const { stopsUntilPickup, distance, score } = scoreElevator(
      elevator,
      fromPosition,
      toPosition
    );
    const isBetter = (best === null) || (score < bestScore);
    if (isBetter) {
      best = elevator;
      bestScore = score;
      bestStopsUntilPickup = stopsUntilPickup;
      bestDistance = distance;
    }
  }
  if (!best) {
    return null;
  }
  return { elevator: best, stopsUntilPickup: bestStopsUntilPickup, distance: bestDistance };
}

// Assign the request to the elevator
// add from and to to its stopsQueue in order.
export function assignRequestToElevator(elevator, fromPosition, toPosition) {
  const toAdd = [fromPosition, toPosition];
  const combined = [...elevator.stopsQueue, ...toAdd];
  if (elevator.direction === "up") {
    combined.sort((a, b) => a - b);
  } else { // "down"
    combined.sort((a, b) => b - a);
  }
  elevator.stopsQueue = [...new Set(combined)]; // Set is used to remove duplicates
}


// create mock elevators for different scenarios
export function createCommandBoard() {
  return [
    createElevator("A", "up", [], 1),
    createElevator("B", "down", [], 10),
    createElevator("C", "up", [3, 5], 2),
    createElevator("D", "down", [7], 8),
    createElevator("E", "up", [], 5),
  ];
}
