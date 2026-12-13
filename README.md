# FitPanda: Castle Run

A scroll-driven site for FitPanda, a sponsor of tournaments, leagues and obstacle games. As you scroll, a runner in a panda helmet takes on seven games at sunset and reaches the castle as the fireworks go off.

Built with Next.js, GSAP ScrollTrigger and Lenis.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. For the faster production version:

```bash
npm run build
npm start
```

## Change the card text

All the wording on the glass cards is in [`content/cards.ts`](content/cards.ts), along with the text and bar colours. Edit, save, and the page updates.

## How it works

- `public/frames` holds the 360 frames of the run as WebP, in a desktop (`hd`) and a phone (`sd`) size.
- `lib/frame-player.ts` loads the frames and draws the right one on a canvas for each scroll position.
- `lib/card-tracks.json` stores where each glass card is on every frame, and `lib/card-layer.ts` uses it to pin the HTML text to the glass.
- `lib/run.ts` sets how much scroll each game gets.
- `components/CastleRun.tsx` ties it together, including the loading screen.

The event details, times and numbers on the site are sample copy.
