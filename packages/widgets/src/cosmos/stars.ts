/**
 * Deterministic starfield generation.
 *
 * Positions are generated once with a fixed seed so the scene renders
 * identically on the server and the client (no Math.random at render time,
 * which would cause hydration mismatches) and identically on every reload.
 */

export interface Star {
  x: number; // 0..160 (viewBox units)
  y: number; // 0..100
  r: number; // radius
  opacity: number; // base opacity
  dur: number; // twinkle duration (s)
  delay: number; // twinkle delay (s)
}

function mulberry32(seed: number): () => number {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generate(count: number, seed: number): Star[] {
  const rand = mulberry32(seed);
  const stars: Star[] = [];
  for (let i = 0; i < count; i++) {
    const big = rand() > 0.86;
    stars.push({
      x: +(rand() * 160).toFixed(2),
      y: +(rand() * 100).toFixed(2),
      r: +(big ? 1.1 + rand() * 0.8 : 0.4 + rand() * 0.6).toFixed(2),
      opacity: +(0.35 + rand() * 0.6).toFixed(2),
      dur: +(2.2 + rand() * 3).toFixed(2),
      delay: +(rand() * 4).toFixed(2),
    });
  }
  return stars;
}

/** Dense field used by the "moon" and "meteor" variants. */
export const STAR_FIELD: Star[] = generate(48, 20260301);

/** Sparser field used behind the "orbit" scene so the orbits stay readable. */
export const STAR_FIELD_SPARSE: Star[] = generate(26, 77001);

export interface Planet {
  /** orbit radii */
  rx: number;
  ry: number;
  /** planet dot radius */
  size: number;
  /** orbit period (s) */
  dur: number;
  /** starting angle offset (deg) */
  offset: number;
  /** 0..1 — how far along accent<->dim the planet color sits */
  shade: number;
}

/** Planets for the "orbit" variant (centered at 80,50). */
export const PLANETS: Planet[] = [
  { rx: 24, ry: 14, size: 2.2, dur: 14, offset: 0, shade: 0 },
  { rx: 40, ry: 23, size: 3, dur: 26, offset: 120, shade: 0.5 },
  { rx: 56, ry: 32, size: 2.4, dur: 40, offset: 230, shade: 1 },
];

export interface Meteor {
  /** start point (viewBox units) */
  x: number;
  y: number;
  /** tail length */
  len: number;
  dur: number;
  delay: number;
}

export const METEORS: Meteor[] = [
  { x: 20, y: 10, len: 24, dur: 5, delay: 0 },
  { x: 112, y: 6, len: 28, dur: 5, delay: 1.7 },
  { x: 64, y: 22, len: 22, dur: 5, delay: 3.4 },
];
