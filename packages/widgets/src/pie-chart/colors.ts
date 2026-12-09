/** Small color helpers for building an accent-derived, monochromatic ramp. */

interface Rgb {
  r: number;
  g: number;
  b: number;
}

function hexToRgb(hex: string): Rgb {
  const h = hex.replace("#", "");
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  };
}

function rgbToHex({ r, g, b }: Rgb): string {
  const to = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
  return `#${to(r)}${to(g)}${to(b)}`;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function mix(a: Rgb, b: Rgb, t: number): Rgb {
  return { r: lerp(a.r, b.r, t), g: lerp(a.g, b.g, t), b: lerp(a.b, b.b, t) };
}

export function hexToRgba(hex: string, opacity: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r},${g},${b},${opacity})`;
}

/**
 * Produce `n` distinguishable slice colors sampled across the accent family,
 * so the palette stays entirely derived from the resolved accent (no
 * hardcoded hues) yet each slice reads as its own tone.
 */
export function buildRamp(stops: string[], n: number): string[] {
  if (n <= 0) return [];
  if (n === 1) return [stops[0]];
  const rgbStops = stops.map(hexToRgb);
  const segs = rgbStops.length - 1;
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1); // 0..1 across the whole ramp
    const pos = t * segs;
    const idx = Math.min(segs - 1, Math.floor(pos));
    const localT = pos - idx;
    out.push(rgbToHex(mix(rgbStops[idx], rgbStops[idx + 1], localT)));
  }
  return out;
}
