// Seed patterns for the pixel canvas. Heart & diamond are authored on an 8×8
// base (digits 0–3 = intensity level) and centered inside the chosen grid.
// Frame, checker and blank are computed procedurally for any grid size.

const HEART_8: string[] = [
  "00000000",
  "01100110",
  "12211221",
  "12333321",
  "12333321",
  "01233210",
  "00122100",
  "00011000",
];

const DIAMOND_8: string[] = [
  "00011000",
  "00122100",
  "01233210",
  "12333321",
  "12333321",
  "01233210",
  "00122100",
  "00011000",
];

function centered(base: string[], n: number): number[] {
  const grid = new Array(n * n).fill(0);
  const b = base.length; // 8
  const offset = Math.floor((n - b) / 2);
  if (offset < 0) return grid; // base larger than grid — shouldn't happen (min 8)
  for (let r = 0; r < b; r++) {
    for (let c = 0; c < b; c++) {
      const v = base[r].charCodeAt(c) - 48; // '0'..'3'
      grid[(r + offset) * n + (c + offset)] = v;
    }
  }
  return grid;
}

/** Build the seed cell-level array for a given pattern + grid size. */
export function seedPattern(pattern: string, n: number): number[] {
  switch (pattern) {
    case "heart":
      return centered(HEART_8, n);
    case "diamond":
      return centered(DIAMOND_8, n);
    case "frame": {
      const grid = new Array(n * n).fill(0);
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          const edge = r === 0 || c === 0 || r === n - 1 || c === n - 1;
          const inner = r === 1 || c === 1 || r === n - 2 || c === n - 2;
          grid[r * n + c] = edge ? 3 : inner ? 1 : 0;
        }
      }
      return grid;
    }
    case "checker": {
      const grid = new Array(n * n).fill(0);
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          grid[r * n + c] = (r + c) % 2 === 0 ? 2 : 0;
        }
      }
      return grid;
    }
    case "blank":
    default:
      return new Array(n * n).fill(0);
  }
}
