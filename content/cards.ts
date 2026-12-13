/**
 * EDIT THE CARD TEXT HERE.
 *
 * Every glass card in the run is listed below, in the order it appears.
 * Change the words, save, and the page updates. You can remove any line you
 * don't want (except `id`), or add one of these to any card:
 *
 *   label:  small text at the top
 *   title:  the big heading            (use \n to force a new line)
 *   text:   a sentence under the heading
 *   bars:   [{ name: "Balance", value: 80 }]      value is 0 to 100
 *   rows:   [{ name: "Winning time", value: "1:12.4" }]
 *   link:   "#join"                    makes the whole card clickable
 *
 * The glass itself is part of the video, so a card can't grow: keep text short.
 */

/** Colours for the text on every card. */
export const CARD_COLORS = {
  text: "#ffffff",
  muted: "rgba(255,255,255,.82)",
  bar: "#ffffff",
  barTrack: "rgba(255,255,255,.28)",
};

export type Card = {
  id: CardId;
  label?: string;
  title?: string;
  text?: string;
  bars?: { name: string; value: number }[];
  rows?: { name: string; value: string }[];
  link?: string;
};

export type CardId =
  | "hero" | "stones-sign" | "stones" | "boulder"
  | "doors" | "doors-left" | "doors-right" | "doors-info"
  | "wall" | "bridge" | "castle" | "castle-side" | "castle-button";

export const CARDS: Card[] = [
  // Opening screen
  {
    id: "hero",
    title: "We back the games\nyou love",
    text: "FitPanda sponsors tournaments, leagues and gloriously silly obstacle games.",
  },

  // Stepping stones
  { id: "stones-sign", title: "Stepping\nStones" },
  {
    id: "stones",
    title: "Stepping\nStones",
    bars: [
      { name: "Balance", value: 85 },
      { name: "Footwork", value: 70 },
      { name: "Luck", value: 40 },
    ],
  },

  // Boulder hill
  {
    id: "boulder",
    title: "Boulder\nHill",
    bars: [
      { name: "Agility", value: 80 },
      { name: "Power", value: 65 },
    ],
  },

  // Knock-knock doors: one sign above the gate and three small cards around it
  { id: "doors", title: "Knock-Knock\nDoors" },
  { id: "doors-left", label: "The odds", rows: [{ name: "Doors", value: "3" }, { name: "Open", value: "1" }] },
  { id: "doors-right", label: "You need", rows: [{ name: "Courage", value: "90%" }, { name: "Shoulders", value: "75%" }] },
  { id: "doors-info", title: "Pick one", text: "Only the middle door opens." },

  // Slippery wall
  {
    id: "wall",
    title: "Slippery Wall",
    bars: [
      { name: "Power", value: 90 },
      { name: "Grip", value: 75 },
    ],
  },

  // Cannonball bridge
  { id: "bridge", title: "Cannonball\nBridge", bars: [{ name: "Focus", value: 90 }] },

  // Castle finale
  {
    id: "castle",
    title: "Storm the Castle",
    text: "Seven games down. One flag to plant.",
    rows: [{ name: "Winning time", value: "1:12.4" }],
  },
  { id: "castle-side", title: "Got a game?", text: "You bring the players. We bring the kit, the prizes and the crowd." },
  { id: "castle-button", title: "Get sponsored", link: "#join" },
];
