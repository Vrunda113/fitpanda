import type { View } from "./card-layer";
import { CUT, FRAMES, cardsX, focusY, frameUrl, runnerX } from "./run";

const KEEP = 36; // decoded frames held in memory (about 8 MB each at 1080p)
const PARALLEL = 8;
const MAX_DECODES = 5; // more than this at once and stale frames hold up the one we need

/**
 * Draws the run on a canvas, one still per scroll position.
 * Files are kept compressed in memory and only the frames around the playhead are decoded,
 * off the main thread, so scrubbing stays smooth without using gigabytes of memory.
 */
export class FramePlayer {
  private blobs: (Blob | undefined)[] = new Array(FRAMES.length);
  private bitmaps = new Map<number, ImageBitmap>();
  private decoding = new Set<number>();
  private ctx: CanvasRenderingContext2D;
  private abort = new AbortController();
  private queue: number[];
  private loaded = 0;
  private pos = 0;
  private dir = 1;
  private raf = 0;
  private dead = false;

  constructor(
    private canvas: HTMLCanvasElement,
    private size: "hd" | "sd",
    private onProgress: (p: number) => void,
    private onDraw: (view: View) => void,
  ) {
    this.ctx = canvas.getContext("2d", { alpha: false })!;
    // Opening first, then a coarse pass over the whole run so any jump has a picture, then the rest.
    const all = FRAMES.map((_, i) => i);
    this.queue = [...new Set([...all.slice(0, 18), ...all.filter((i) => i % 8 === 0), ...all])];
    this.resize();
    for (let i = 0; i < PARALLEL; i++) void this.worker();
  }

  destroy() {
    this.dead = true;
    this.abort.abort();
    cancelAnimationFrame(this.raf);
    this.bitmaps.forEach((b) => b.close());
    this.bitmaps.clear();
  }

  resize() {
    const r = this.canvas.getBoundingClientRect();
    // The footage is 1080p: a bigger canvas costs time on every frame and adds no detail.
    const dpr = Math.min(2, window.devicePixelRatio || 1, Math.max(1, 1920 / Math.max(r.width, (r.height * 16) / 9)));
    this.canvas.width = Math.round(r.width * dpr);
    this.canvas.height = Math.round(r.height * dpr);
    this.ctx.imageSmoothingQuality = "high";
    this.request();
  }

  seek(pos: number) {
    if (pos === this.pos) return;
    this.dir = pos > this.pos ? 1 : -1;
    this.pos = pos;
    this.request();
  }

  private request() {
    if (!this.raf && !this.dead) this.raf = requestAnimationFrame(() => this.draw());
  }

  /** Not-yet-loaded frames nearest the playhead jump the queue. */
  private next() {
    const at = Math.round(this.pos);
    for (let d = 0; d < 10; d++) {
      const k = this.queue.indexOf(at + d * this.dir);
      if (k >= 0) return this.queue.splice(k, 1)[0];
    }
    return this.queue.shift();
  }

  private async worker() {
    for (let i = this.next(); i !== undefined && !this.dead; i = this.next()) {
      for (let attempt = 0; attempt < 3 && !this.dead; attempt++) {
        try {
          const res = await fetch(frameUrl(i, this.size), { signal: this.abort.signal });
          if (res.status === 404) break;
          if (!res.ok) throw new Error(String(res.status));
          this.blobs[i] = await res.blob();
          this.request();
          break;
        } catch {
          await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
        }
      }
      if (!this.dead) this.onProgress(++this.loaded / FRAMES.length);
    }
  }

  private async decode(i: number) {
    const blob = this.blobs[i];
    if (!blob || this.bitmaps.has(i) || this.decoding.has(i) || this.decoding.size >= MAX_DECODES) return;
    this.decoding.add(i);
    try {
      const bmp = await createImageBitmap(blob);
      if (this.dead) return bmp.close();
      this.bitmaps.set(i, bmp);
      if (this.bitmaps.size > KEEP) {
        const far = [...this.bitmaps.keys()].sort((a, b) => Math.abs(b - this.pos) - Math.abs(a - this.pos))[0];
        this.bitmaps.get(far)!.close();
        this.bitmaps.delete(far);
      }
      this.request();
    } catch {
      this.blobs[i] = undefined;
    } finally {
      this.decoding.delete(i);
    }
  }

  private nearest(i: number) {
    let best: number | undefined;
    for (const k of this.bitmaps.keys())
      if (best === undefined || Math.abs(k - i) < Math.abs(best - i)) best = k;
    return best;
  }

  private draw() {
    this.raf = 0;
    const inCut = this.pos > CUT && this.pos < CUT + 1;
    const want = inCut ? CUT : Math.round(this.pos);

    if (inCut) void this.decode(CUT + 1);
    for (let d = 0; d < 12; d++) void this.decode(want + d * this.dir);
    for (let d = 1; d < 5; d++) void this.decode(want - d * this.dir);
    if (!this.bitmaps.has(want)) {
      // Jumped somewhere that has not finished loading: show the closest coarse frame.
      for (let d = 1; d < 40; d++) {
        const k = this.blobs[want - d] ? want - d : this.blobs[want + d] ? want + d : -1;
        if (k >= 0) { void this.decode(k); break; }
      }
    }

    const got = this.nearest(want);
    if (got === undefined) return;
    const view = this.paint(got, 1);
    if (inCut && this.bitmaps.has(CUT + 1)) this.paint(CUT + 1, this.pos - CUT);
    this.onDraw(view);
  }

  private paint(i: number, alpha: number): View {
    const bmp = this.bitmaps.get(i)!;
    const { width: w, height: h } = this.canvas;
    const s = Math.max(w / bmp.width, h / bmp.height);
    const dw = bmp.width * s;
    const dh = bmp.height * s;
    const phone = w / h < 1.15;
    const fx = phone ? runnerX(FRAMES[i]) : cardsX(FRAMES[i]);
    const x = Math.min(0, Math.max(w - dw, w / 2 - dw * fx));
    const y = (h - dh) * focusY(FRAMES[i]);
    this.ctx.globalAlpha = alpha;
    this.ctx.drawImage(bmp, x, y, dw, dh);
    this.ctx.globalAlpha = 1;
    const k = this.canvas.clientWidth / w; // canvas pixels to CSS pixels
    return { frame: FRAMES[i], x: x * k, y: y * k, w: dw * k, h: dh * k, phone };
  }
}
