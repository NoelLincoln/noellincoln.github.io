import { blockX, jumpY, nextAutoTarget, stepToward } from "./heroGame";

describe("heroGame", () => {
  it("spaces blocks evenly around the centre", () => {
    expect([0, 1, 2, 3, 4].map((i) => blockX(i, 5))).toEqual([-2, -1, 0, 1, 2]);
    expect(blockX(0, 1)).toBe(0);
  });

  it("auto-targets the first unopened block, or null when all are open", () => {
    expect(nextAutoTarget([true, false, false])).toBe(1);
    expect(nextAutoTarget([true, true])).toBeNull();
  });

  it("jump arc starts and ends on the ground and peaks at the middle", () => {
    expect(jumpY(0, 1.2)).toBe(0);
    expect(jumpY(1, 1.2)).toBe(0);
    expect(jumpY(0.5, 1.2)).toBeCloseTo(1.2);
    // clamps outside [0, 1]
    expect(jumpY(-1, 1.2)).toBe(0);
    expect(jumpY(2, 1.2)).toBe(0);
  });

  it("moves toward the target without overshooting", () => {
    expect(stepToward(0, 1, 2, 0.1)).toBeCloseTo(0.2);
    expect(stepToward(0, -1, 2, 0.1)).toBeCloseTo(-0.2);
    expect(stepToward(0.95, 1, 2, 0.1)).toBe(1);
  });
});
