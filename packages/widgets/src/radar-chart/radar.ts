export interface Axis {
  label: string;
  value: number;
}

/** Angle in degrees for axis i (0 at top / 12 o'clock, clockwise). */
export function axisAngle(i: number, count: number): number {
  return -90 + (360 / count) * i;
}

/** Polar → cartesian. deg measured from 12 o'clock, clockwise. */
export function polar(cx: number, cy: number, r: number, deg: number): { x: number; y: number } {
  const rad = (deg * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

/**
 * Parse the comma-separated `labels` and `values` params into aligned axes.
 * Labels drive the axis count (clamped 3..8); values are padded/truncated and
 * clamped to [0, max].
 */
export function parseAxes(labelsStr: string, valuesStr: string, max: number): Axis[] {
  const labels = labelsStr
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .slice(0, 8);
  while (labels.length < 3) labels.push("—");

  const values = valuesStr
    .split(",")
    .map((s) => Number(s.trim()))
    .map((n) => (Number.isFinite(n) ? n : 0));

  return labels.map((label, i) => ({
    label,
    value: Math.max(0, Math.min(max, values[i] ?? 0)),
  }));
}

/** Build the "M x y L x y … Z" path for a polygon through the given points. */
export function polygonPath(pts: Array<{ x: number; y: number }>): string {
  if (pts.length === 0) return "";
  return pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(" ") + " Z";
}
