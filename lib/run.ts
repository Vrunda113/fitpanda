/**
 * Everything that ties the scroll to the footage lives here.
 * "Source frame" = frame number in the original 24fps clip (0-359).
 */

/** Every unique frame of the clip, in order. */
export const FRAMES: number[] = Array.from({ length: 360 }, (_, i) => i);

/** Position of a source frame inside FRAMES. */
export const toIndex = (src: number) => src;

export const frameUrl = (i: number, size: "hd" | "sd") =>
  `/frames/${size}/${String(FRAMES[i]).padStart(3, "0")}.webp`;

/** The clip hard-cuts from the wall to the bridge between these two frames; we dissolve across it. */
export const CUT = toIndex(179);

/** The games: which frames each covers, and how much scroll it gets (in viewport heights). */
export const STAGES = [
  { id: "hurdle", from: 0, to: 37, vh: 190 },
  { id: "stones", from: 37, to: 84, vh: 260 },
  { id: "boulders", from: 84, to: 105, vh: 150 },
  { id: "doors", from: 105, to: 136, vh: 210 },
  { id: "wall", from: 136, to: 180, vh: 240 },
  { id: "bridge", from: 180, to: 222, vh: 230 },
  { id: "castle", from: 222, to: 359, vh: 330 },
];

export const TOTAL_VH = STAGES.reduce((n, s) => n + s.vh, 0);

/** Horizontal position of the runner (% of frame width), so narrow screens keep the panda in shot. */
const FOCUS: [number, number][] = [
  [0, 66], [19, 65], [25, 63], [30, 62], [33, 60.5], [36, 61], [40, 60.5], [48, 59.5], [56, 56], [64, 54.5], [70, 54],
  [78, 55], [90, 55], [98, 55], [108, 50], [130, 50], [140, 45], [146, 43.5], [155, 49], [168, 49], [174, 50],
  [179, 52], [180, 57], [183, 55], [186, 50], [194, 50], [207, 47], [216, 45], [222, 50], [359, 50],
];

/** On screens wider than the footage, which part of its height to show (0 = top, 1 = bottom). */
const FOCUS_Y: [number, number][] = [
  [0, 50], [44, 50], [60, 20], [134, 20], [142, 10], [180, 0], [216, 0], [228, 65], [359, 65],
];

/** On squarer screens, lean left so the glass cards stay in shot along with the runner. */
const FOCUS_CARDS: [number, number][] = [[0, 40], [214, 40], [226, 50], [359, 50]];

function at(keys: [number, number][], src: number) {
  let i = 1;
  while (i < keys.length - 1 && keys[i][0] < src) i++;
  const [a, x] = keys[i - 1];
  const [b, y] = keys[i];
  return (x + (y - x) * Math.min(1, Math.max(0, (src - a) / (b - a)))) / 100;
}

export const runnerX = (src: number) => at(FOCUS, src);
export const cardsX = (src: number) => at(FOCUS_CARDS, src);
export const focusY = (src: number) => at(FOCUS_Y, src);
