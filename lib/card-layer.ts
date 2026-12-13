import type { CardId } from "@/content/cards";
import tracks from "./card-tracks.json";

/**
 * Pins the HTML text to the glass cards in the footage.
 * card-tracks.json holds the four corners of each card on every frame (0-1 of the frame).
 */
type Slot = {
  track: keyof typeof tracks;
  /** layout size of the HTML, in px, before it is mapped onto the glass */
  w: number;
  h: number;
  /** frames: start fading in, fully in, start fading out, gone */
  show: [number, number, number, number];
  /** shown as a plain card on phones, where the glass itself is out of shot */
  phone?: boolean;
  /** different timing on phones, where only one card fits at a time */
  phoneShow?: [number, number, number, number];
};

export const SLOTS: Record<CardId, Slot> = {
  hero: { track: "A", w: 720, h: 365, show: [-2, -1, 28, 33], phone: true },
  "stones-sign": { track: "B", w: 300, h: 172, show: [37, 41, 66, 71] },
  stones: { track: "C", w: 560, h: 490, show: [42, 47, 76, 81], phone: true },
  boulder: { track: "D", w: 440, h: 380, show: [61, 66, 103, 108], phone: true, phoneShow: [84, 88, 100, 105] },
  doors: { track: "E", w: 420, h: 181, show: [109, 112, 121, 125], phone: true },
  "doors-left": { track: "F", w: 300, h: 196, show: [110, 114, 123, 127] },
  "doors-right": { track: "G", w: 360, h: 200, show: [111, 115, 123, 127] },
  "doors-info": { track: "H", w: 360, h: 243, show: [110, 114, 119, 123] },
  wall: { track: "I", w: 640, h: 390, show: [149, 154, 169, 174], phone: true },
  bridge: { track: "J", w: 420, h: 290, show: [201, 206, 217, 221], phone: true },
  castle: { track: "K", w: 500, h: 325, show: [227, 232, 999, 999], phone: true },
  "castle-side": { track: "L", w: 420, h: 272, show: [239, 244, 999, 999] },
  "castle-button": { track: "M", w: 440, h: 101, show: [231, 235, 999, 999], phone: true },
};


/** CSS matrix that maps a w x h box onto four corners (TL, TR, BR, BL). */
function quadMatrix(w: number, h: number, p: number[]) {
  const [x0, y0, x1, y1, x2, y2, x3, y3] = p;
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / den;
  const k = (dx1 * dy3 - dx3 * dy1) / den;
  const a = x1 - x0 + g * x1, b = x3 - x0 + k * x3;
  const d = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
  return `matrix3d(${a / w},${d / w},0,${g / w},${b / h},${e / h},0,${k / h},0,0,1,0,${x0},${y0},0,1)`;
}

const fade = (f: number, [a, b, c, d]: Slot["show"]) =>
  f <= a || f >= d ? 0 : f < b ? (f - a) / (b - a) : f > c ? (d - f) / (d - c) : 1;

export type View = { frame: number; x: number; y: number; w: number; h: number; phone: boolean };

export class CardLayer {
  private items: { el: HTMLElement; slot: Slot; id: CardId; on: boolean }[];

  constructor(els: HTMLElement[]) {
    this.items = els.map((el) => {
      const id = el.dataset.card as CardId;
      return { el, id, slot: SLOTS[id], on: false };
    });
  }

  render(v: View) {
    for (const it of this.items) {
      const { el, slot } = it;
      const t = tracks[slot.track];
      const q = t.quads[v.frame - t.from];
      const o = v.phone && !slot.phone ? 0 : v.phone || q ? fade(v.frame, (v.phone && slot.phoneShow) || slot.show) : 0;
      if (!o) {
        if (it.on) el.style.visibility = "hidden";
        it.on = false;
        continue;
      }
      it.on = true;
      el.style.visibility = "visible";
      el.style.opacity = String(o);
      el.style.transform = v.phone
        ? "none"
        : quadMatrix(slot.w, slot.h, q.map((n, i) => (i % 2 ? v.y + n * v.h : v.x + n * v.w)));
    }
  }
}
