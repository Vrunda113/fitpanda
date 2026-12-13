"use client";

import { useRef, type CSSProperties } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import { FramePlayer } from "@/lib/frame-player";
import { CardLayer, SLOTS } from "@/lib/card-layer";
import { CARDS, CARD_COLORS, type Card } from "@/content/cards";
import { CUT, STAGES, TOTAL_VH, toIndex } from "@/lib/run";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const keep = (t: string) => t.replaceAll("-", "\u2060-\u2060"); // never break a line at a hyphen

function GlassCard({ card }: { card: Card }) {
  const { w, h } = SLOTS[card.id];
  const Title = card.id === "hero" ? "h1" : "h2";
  const body = (
    <>
      {card.label && <div className="g-label">{card.label}</div>}
      {card.title && <Title>{keep(card.title)}</Title>}
      {card.text && <p>{card.text}</p>}
      {card.bars?.map((b) => (
        <div className="g-bar" key={b.name}>
          <span>{b.name}</span>
          <i><u style={{ width: `${b.value}%` }} /></i>
        </div>
      ))}
      {card.rows?.map((r) => (
        <div className="g-row" key={r.name}><span>{r.name}</span><b>{r.value}</b></div>
      ))}
    </>
  );
  const props = { className: "glass", "data-card": card.id, style: { "--w": `${w}px`, "--h": `${h}px` } as CSSProperties };
  return card.link ? <a {...props} href={card.link}>{body}</a> : <div {...props}>{body}</div>;
}

export default function CastleRun() {
  const root = useRef<HTMLElement>(null);
  const lenis = useRef<Lenis | null>(null);
  const start = useRef<() => void>(() => {});

  useGSAP(
    () => {
      const el = root.current!;
      const q = gsap.utils.selector(el);
      const canvas = q("canvas")[0] as HTMLCanvasElement;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      let tick: ((t: number) => void) | undefined;
      if (!reduce) {
        const l = new Lenis({ lerp: 0.11, anchors: true });
        lenis.current = l;
        l.on("scroll", ScrollTrigger.update);
        tick = (t) => l.raf(t * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);
      }

      const small = Math.max(window.innerWidth, window.innerHeight) * Math.min(2, devicePixelRatio) < 1500;
      const loader = q(".loader")[0];
      const pct = q(".loader b")[0];
      const bar = q(".loader-fill")[0];
      const runner = q(".loader-runner")[0];
      const html = document.documentElement;
      const pin = q(".pin")[0];
      const cards = new CardLayer(q(".glass") as HTMLElement[]);

      // Hold the page until the footage is in the browser.
      html.classList.add("loading");
      lenis.current?.stop();
      let started = false;
      start.current = () => {
        if (started) return;
        started = true;
        html.classList.remove("loading");
        loader.classList.add("done");
        lenis.current?.start();
        ScrollTrigger.refresh();
      };
      // On a slow connection, offer a way in: the rest keeps loading behind the page.
      const slow = window.setTimeout(() => loader.classList.add("slow"), 12000);

      const player = new FramePlayer(
        canvas,
        small ? "sd" : "hd",
        (p) => {
          pct.textContent = `${Math.round(p * 100)}%`;
          bar.style.transform = `scaleX(${p})`;
          runner.style.transform = `translateX(${p * 100}%)`;
          if (p >= 1) start.current();
        },
        (view) => {
          canvas.classList.add("ready");
          pin.classList.toggle("phone", view.phone);
          cards.render(view);
        },
      );
      const onResize = () => player.resize();
      window.addEventListener("resize", onResize);

      // One timeline, one unit = 1vh of scroll.
      const head = { f: 0 };
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: true },
        onUpdate: () => player.seek(head.f),
      });

      tl.fromTo(q(".cue"), { autoAlpha: 1 }, { autoAlpha: 0, duration: 8 }, 4);

      let at = 0;
      STAGES.forEach((s) => {
        const end = at + s.vh;
        if (s.id === "hurdle") {
          tl.to(head, { f: 19, duration: 50 }, at);
          tl.to(head, { f: toIndex(s.to), duration: s.vh - 50 }, at + 50);
        } else if (s.id === "wall") {
          tl.to(head, { f: CUT, duration: s.vh - 22 }, at);
          tl.to(head, { f: CUT + 1, duration: 22 }, end - 22);
        } else if (s.id === "castle") {
          tl.to(head, { f: toIndex(250), duration: 130 }, at);
          tl.to(head, { f: toIndex(s.to), duration: 200 }, at + 130);
        } else {
          tl.to(head, { f: toIndex(s.to), duration: s.vh }, at);
        }

        at = end;
      });

      // Which game is live (top-right counter)
      const hud = q(".hud b")[0];
      let live = -1;
      ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (st) => {
          let v = st.progress * TOTAL_VH;
          let i = 0;
          while (i < STAGES.length - 1 && v >= STAGES[i].vh) v -= STAGES[i++].vh;
          if (i === live) return;
          live = i;
          hud.textContent = `Game ${i + 1} / ${STAGES.length}`;
        },
      });

      return () => {
        window.removeEventListener("resize", onResize);
        window.clearTimeout(slow);
        html.classList.remove("loading");
        player.destroy();
        if (tick) gsap.ticker.remove(tick);
        lenis.current?.destroy();
        lenis.current = null;
      };
    },
    { scope: root },
  );

  return (
    <section ref={root} id="run" className="run" style={{ height: `${TOTAL_VH + 100}vh` }} aria-label="The Castle Run">
      <div className="pin" style={{ "--g-text": CARD_COLORS.text, "--g-muted": CARD_COLORS.muted, "--g-bar": CARD_COLORS.bar, "--g-track": CARD_COLORS.barTrack } as CSSProperties}>
        {/* eslint-disable-next-line @next/next/no-img-element -- poster shown until the canvas takes over */}
        <img className="poster" src="/frames/hd/000.webp" alt="" fetchPriority="high" />
        <canvas role="img" aria-label="A runner in a panda helmet takes on seven obstacles at sunset and reaches the castle as fireworks go off." />
        {CARDS.map((c) => <GlassCard key={c.id} card={c} />)}

        <div className="cue" aria-hidden="true">Scroll to run<span /></div>

        <div className="hud" aria-hidden="true"><i />Castle Run <b>Game 1 / {STAGES.length}</b></div>
      </div>

      <div className="loader" role="status" aria-label="Loading the Castle Run">
        <div className="loader-in" aria-hidden="true">
          <div className="loader-runner"><Image src="/brand/runner.png" alt="" width={700} height={440} sizes="96px" loading="eager" /></div>
          <div className="loader-track"><div className="loader-fill" /></div>
          <div className="loader-text"><span>Setting up the course</span><b>0%</b></div>
        </div>
        <button type="button" className="btn ghost" onClick={() => start.current()}>Start now</button>
      </div>
    </section>
  );
}
