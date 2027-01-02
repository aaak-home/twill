/** Where a value is between two others, from 0 to 100. Values outside them sit on the edge. */
export function percentBetween(value: number, min: number, max: number): number {
  if (max <= min) return 0
  return Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100))
}
