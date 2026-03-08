import { useState } from "react";
import "./App.css";
import { FLOORS } from "./models/elevator";
import {
  createCommandBoard,
  findBestElevator,
  assignRequestToElevator,
} from "./logic/commandBoard";

function App() {
  const [elevators, setElevators] = useState(() => createCommandBoard());
  const [fromFloor, setFromFloor] = useState("");
  const [toFloor, setToFloor] = useState("");
  const [message, setMessage] = useState(null);

  const floorOptions = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  const handleOrder = (e) => {
    e.preventDefault();
    setMessage(null);
    const from = Number(fromFloor);
    const to = Number(toFloor);
    if (!from || !to || from < 1 || from > FLOORS || to < 1 || to > FLOORS) {
      setMessage({
        type: "error",
        text: `Please choose floors between 1 and ${FLOORS}.`,
      });
      return;
    }
    if (from === to) {
      setMessage({ type: "error", text: "From and To must be different floors." });
      return;
    }

    const result = findBestElevator(elevators, from, to);
    if (!result) {
      setMessage({
        type: "error",
        text: "No elevator could be assigned. No elevator has your floor in its path right now. Try again or reset the board.",
      });
      return;
    }

    assignRequestToElevator(result.elevator, from, to);
    setElevators([...elevators]);

    const stopsText =
      result.stopsUntilPickup === 0
        ? "no stops until it picks you up"
        : `${result.stopsUntilPickup} stop${result.stopsUntilPickup === 1 ? "" : "s"} until it picks you up`;
    setMessage({
      type: "success",
      text: `Elevator ${result.elevator.elevatorId} is assigned. It has the minimum stops until it picks you up (${stopsText}) and is ${result.distance} floor${result.distance === 1 ? "" : "s"} away.`,
    });
  };

  const handleReset = () => {
    setElevators(createCommandBoard());
    setFromFloor("");
    setToFloor("");
    setMessage(null);
  };

  return (
    <div className="app">
      <h1>Elevator Command Panel</h1>
      <p className="subtitle">
        {FLOORS} floors · Elevators A–E · Requests assigned sequentially
      </p>

      <form className="command-panel card" onSubmit={handleOrder}>
        <div className="field">
          <label htmlFor="from">From floor</label>
          <select
            id="from"
            value={fromFloor}
            onChange={(e) => setFromFloor(e.target.value)}
          >
            <option value="">Select</option>
            {floorOptions.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="to">To floor</label>
          <select
            id="to"
            value={toFloor}
            onChange={(e) => setToFloor(e.target.value)}
          >
            <option value="">Select</option>
            {floorOptions.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
        <div className="actions">
          <button type="submit">Order elevator</button>
          <button type="button" onClick={handleReset} className="secondary">
            Reset board
          </button>
        </div>
      </form>

      {message && (
        <div className={`message ${message.type}`} role="alert">
          {message.text}
        </div>
      )}

      <section className="elevators card">
        <h2>Command board</h2>
        <ul className="elevator-list">
          {elevators.map((e) => (
            <li key={e.elevatorId} className="elevator-item">
              <span className="elevator-id">Elevator {e.elevatorId}</span>
              <span className="elevator-dir">{e.direction}</span>
              <span className="elevator-pos">Floor {e.currentElevatorPosition}</span>
              <span className="elevator-stops">
                Stops: {e.stopsQueue.length ? e.stopsQueue.join(", ") : "—"}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default App;
