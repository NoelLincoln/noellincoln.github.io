/** Pure motion helpers for the interactive hero; kept out of the scene so they can be unit-tested. */

/** x position of block `i` of `count`, one unit apart, centred on 0. */
export function blockX(i: number, count: number): number {
  return i - (count - 1) / 2;
}

export function nextAutoTarget(opened: boolean[]): number | null {
  const i = opened.indexOf(false);
  return i === -1 ? null : i;
}

/** Height of a jump at progress `t` (0→1): a parabola that peaks at `height` when t = 0.5. */
export function jumpY(t: number, height: number): number {
  const c = Math.min(1, Math.max(0, t));
  return 4 * height * c * (1 - c);
}

/** Move `x` toward `target` at `speed` units/s for `dt` seconds, stopping exactly on it. */
export function stepToward(x: number, target: number, speed: number, dt: number): number {
  const step = speed * dt;
  return Math.abs(target - x) <= step ? target : x + Math.sign(target - x) * step;
}
