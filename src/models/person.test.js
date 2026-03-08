import { describe, it, expect } from "vitest";
import { createPerson } from "./person.js";

describe("createPerson", () => {
  it("creates person with fromPosition and toPosition", () => {
    const p = createPerson(3, 7);
    expect(p.fromPosition).toBe(3);
    expect(p.toPosition).toBe(7);
  });
});
