/**
 * The film, as keyframes pinned to the page. Each key sits at a point in a section
 * (`at` is the section's data-scene name, `f` how far through its sticky stretch,
 * `dy` an extra offset in screen heights) and says what the camera and the car look
 * like there. Values carry forward, so a key only lists what changes.
 *
 * Camera: az is the angle around the car (0 = straight at the nose, 90 = driver's
 * side, 180 = the tail), el the height angle, w/h the half-width and half-height in
 * metres that must fit on screen, t* the point looked at, sx/sy where that point sits
 * on screen (fractions of the viewport from centre; +sx right, +sy up).
 */
export type Pose = {
  az: number;
  el: number;
  w: number;
  h: number;
  tx: number;
  ty: number;
  tz: number;
  sx: number;
  sy: number;
  /** Driver's door, 0 shut to 1 open. */
  door: number;
  /** Window film, 0 factory glass to 1 limo. */
  tint: number;
  /** PPF outline glow on the covered panels. */
  film: number;
  /** PPF going on, front to back. */
  ppf: number;
  /** Which wrap color: 0 is the first, 1.5 is halfway through laying the third. */
  wrap: number;
  /** Ceramic coating poured from the roof down. */
  gloss: number;
  /** Light and sparks: 0 forge bronze, 1 deep sapphire. */
  hue: number;
  /** Darkens the scene while there's reading to do. */
  dim: number;
  sparks: number;
  flare: number;
  /** The shop-footage screens: which clip is in front, and how far they're shown. */
  reel: number;
  screens: number;
  /** The camera is close on the side glass: shows the floating shade tag beside it. */
  glass: number;
};

export const CAMERA_KEYS = ["az", "el", "w", "h", "tx", "ty", "tz", "sx", "sy"] as const;
export const STATE_KEYS = ["door", "tint", "film", "ppf", "wrap", "gloss", "hue", "dim", "sparks", "flare", "reel", "screens", "glass"] as const;

import { chapters, work } from "@/content";

export const WRAPS = chapters.wraps.colors.length;
export const CLIPS = work.clips.length;
/** The footage screens sit on a ring around the car; the camera stops in front of each. */
export const REEL = { radius: 4.9, height: 1.5, az: -250 - 360 };

export type Key = { at: string; f?: number; dy?: number; pose: Partial<Pose>; phone?: Partial<Pose> };

/** Untinted factory glass lets about 85% through; limo film 5%. */
export const FACTORY_VLT = 85;
export const tintFor = (vlt: number) => (FACTORY_VLT - vlt) / (FACTORY_VLT - 5);
export const vltFor = (tint: number) => FACTORY_VLT - tint * (FACTORY_VLT - 5);

const T = tintFor;
/** How far the scene dims behind a text section. The sections are solid panels now, so the car stays bright as it slides back up. */
const READ = 0;

export const START: Pose = {
  az: 34,
  el: 6,
  w: 2.55,
  h: 1.25,
  tx: 0,
  ty: 0.62,
  tz: 0.1,
  sx: 0.16,
  sy: -0.02,
  door: 0,
  tint: 0,
  film: 0,
  ppf: 0,
  wrap: 0,
  gloss: 0,
  hue: 0,
  dim: 0,
  sparks: 1,
  flare: 1,
  reel: 0,
  screens: 0,
  glass: 0,
};

export const KEYS: Key[] = [
  { at: "hero", f: 0, pose: START, phone: { sx: 0, sy: 0.17, w: 2.35 } },

  // Window tint: round to the driver's side and the door swings open. Then the door shuts and
  // the camera moves in close on the side glass, drifting back along it as the film goes on
  // shade by shade, and pulls out at limo to show the whole car blacked out.
  { at: "tint", f: 0, pose: { az: 76, el: 4, w: 2.6, h: 1.2, ty: 0.7, tz: -0.05, sx: 0.2, sy: 0, flare: 0.6 }, phone: { sx: 0, sy: 0.2, w: 2.2 } },
  { at: "tint", f: 0.1, pose: { az: 84, w: 2.4, door: 1, tint: 0 }, phone: { w: 2.05 } },
  { at: "tint", f: 0.2, pose: { az: 82, w: 1.55, h: 0.72, tx: 0.55, ty: 1.0, tz: -0.05, door: 0 }, phone: { w: 1.35 } },
  { at: "tint", f: 0.27, pose: { az: 78, el: 5, w: 0.66, h: 0.3, tx: 0.78, ty: 1.14, tz: 0.18, sx: 0.24, glass: 1 }, phone: { w: 0.8, sx: 0 } },
  { at: "tint", f: 0.33, pose: { tint: T(70), az: 80 } },
  { at: "tint", f: 0.4, pose: { tint: T(70), tz: 0.0 } },
  { at: "tint", f: 0.47, pose: { tint: T(50), az: 84 } },
  { at: "tint", f: 0.53, pose: { tint: T(50), tz: -0.22 } },
  { at: "tint", f: 0.6, pose: { tint: T(35), az: 88 } },
  { at: "tint", f: 0.66, pose: { tint: T(35), tz: -0.46 } },
  { at: "tint", f: 0.73, pose: { tint: T(20), az: 93 } },
  { at: "tint", f: 0.79, pose: { tint: T(20), tz: -0.72 } },
  { at: "tint", f: 0.87, pose: { tint: T(5), az: 98 } },
  { at: "tint", f: 0.92, pose: { tint: T(5), tz: -0.9, w: 0.85, glass: 1 }, phone: { w: 0.98 } },
  { at: "tint", f: 1, pose: { tint: T(5), az: 116, el: 4, w: 2.4, h: 1.2, tx: 0, ty: 0.7, tz: -0.05, sx: 0.2, glass: 0 }, phone: { w: 2.05, sx: 0 } },
  { at: "tint-more", dy: -1, pose: { dim: 0 } },
  { at: "tint-more", dy: -0.45, pose: { dim: READ, az: 132, tint: T(20) } },
  ...riseKeys("tint-more", "ppf", 0.22),

  // PPF: low at the nose, film sweeps from the bumper back over hood, fenders and mirrors.
  { at: "ppf", dy: -0.6, pose: { dim: READ, az: 168, sy: -0.6 }, phone: { sy: 0.22 - 0.6 } },
  { at: "ppf", f: 0, pose: { az: 26, el: 3, w: 1.85, h: 0.95, ty: 0.6, tz: 1.35, sx: 0.2, sy: 0, dim: 0, film: 0, ppf: 0, flare: 0.7 }, phone: { sx: 0, sy: 0.22, w: 1.75 } },
  { at: "ppf", f: 0.14, pose: { film: 1, az: 22 } },
  { at: "ppf", f: 0.24, pose: { ppf: 0 } },
  { at: "ppf", f: 0.78, pose: { ppf: 1, az: -10, el: 7 } },
  { at: "ppf", f: 0.88, pose: { film: 1 } },
  { at: "ppf", f: 1, pose: { film: 0.3, az: -20 } },
  { at: "ppf-more", dy: -1, pose: { dim: 0 } },
  { at: "ppf-more", dy: -0.45, pose: { dim: READ, az: -42, film: 0.1 } },
  ...riseKeys("ppf-more", "wraps", 0.2),

  // Wrap: a full 360 around the car while each color goes on tail to nose, one after another.
  { at: "wraps", dy: -0.6, pose: { dim: READ, az: -56, sy: -0.6 }, phone: { sy: 0.2 - 0.6 } },
  { at: "wraps", f: 0, pose: { az: -60, el: 16, w: 2.8, h: 1.35, ty: 0.55, tz: 0, sx: 0.18, sy: 0, dim: 0, film: 0, wrap: 0, hue: 0 }, phone: { sx: 0, sy: 0.2, w: 2.4 } },
  ...wrapKeys(),
  { at: "wraps-more", dy: -1, pose: { dim: 0 } },
  { at: "wraps-more", dy: -0.45, pose: { dim: READ, az: -146 - 360 } },
  ...riseKeys("wraps-more", "coating", 0.22),

  // Ceramic coating: close on the tail, the coating pours over the paint from the roof down.
  { at: "coating", dy: -0.6, pose: { dim: READ, az: -154 - 360, sy: -0.6 }, phone: { sy: 0.22 - 0.6 } },
  { at: "coating", f: 0, pose: { az: -158 - 360, el: 5, w: 2.05, h: 1.05, ty: 0.65, tz: -0.95, sx: 0.2, sy: 0, dim: 0, gloss: 0 }, phone: { sx: 0, sy: 0.22, w: 1.85 } },
  { at: "coating", f: 0.18, pose: { gloss: 0 } },
  { at: "coating", f: 0.82, pose: { gloss: 1, az: -200 - 360, el: 9 } },
  { at: "coating", f: 1, pose: { az: -210 - 360 } },
  { at: "coating-more", dy: -1, pose: { dim: 0 } },
  { at: "coating-more", dy: -0.45, pose: { dim: READ, az: -226 - 360, w: 2.8, h: 1.25, tz: 0 }, phone: { w: 2.4 } },
  ...riseKeys("coating-more", "work", 0.2),

  // Shop footage: the screens rise on their ring and turn past the camera one clip at a time.
  { at: "work", dy: -0.6, pose: { dim: READ, az: -238 - 360, sy: -0.6 }, phone: { sy: 0.2 - 0.6 } },
  ...reelKeys(),

  // The rest of the page: a slow lap while you read.
  { at: "reviews", dy: -0.5, pose: { dim: 0.84, screens: 0, az: -262 - 360, el: 10, w: 2.8, h: 1.3, tx: 0, ty: 0.6, tz: 0, sx: 0, sy: 0 } },
  { at: "quote", dy: -0.6, pose: { dim: 0.84, az: -300 - 360, el: 8 } },

  // Finale: back to the opening angle, door open.
  { at: "quote", dy: -0.05, pose: { ...START, az: 34 - 720, sx: 0.24, sy: -0.12, dim: 0.5, door: 1, tint: T(20), film: 0, ppf: 1, wrap: WRAPS - 1, gloss: 1, hue: 1, sparks: 1.5, reel: CLIPS - 1, screens: 0 }, phone: { sx: 0, sy: 0.17, w: 2.35 } },
];

/**
 * A text panel covers the screen, then the next chapter slides up over it (src/lib/sheets.ts).
 * Hold the camera while the panel arrives, drop the car a screen down while it's hidden, and
 * let it rise with the chapter's top edge so it rides up into place. `phoneSy` is where the
 * chapter itself frames the car on a phone.
 */
function riseKeys(panel: string, chapter: string, phoneSy: number): Key[] {
  return [
    { at: panel, dy: 0, pose: {} },
    { at: chapter, dy: -1, pose: { sy: -1 }, phone: { sy: phoneSy - 1 } },
  ];
}

/** Each wrap goes on over 9% of the chapter, then holds so the color can be seen. */
function wrapKeys(): Key[] {
  const keys: Key[] = [];
  const n = WRAPS - 1;
  const span = 0.86 / n;
  for (let i = 1; i <= n; i++) {
    const start = 0.08 + (i - 1) * span;
    const done = start + span * 0.55;
    const az = -60 - ((360 + 70) * i) / n;
    keys.push({ at: "wraps", f: start, pose: { wrap: i - 1 } });
    keys.push({ at: "wraps", f: done, pose: { wrap: i, hue: i / n, az, el: 16 - (6 * i) / n } });
  }
  keys.push({ at: "wraps", f: 1, pose: { az: -134 - 360 } });
  return keys;
}

/** The camera holds on each screen while the ring turns the next one round. */
function reelKeys(): Key[] {
  const a = (REEL.az * Math.PI) / 180;
  const front = { tx: Math.sin(a) * REEL.radius, ty: REEL.height, tz: Math.cos(a) * REEL.radius };
  const keys: Key[] = [
    { at: "work", f: 0, pose: { ...front, az: REEL.az, el: 4, w: 1.45, h: 1.3, sx: 0.2, sy: 0, dim: 0, screens: 1, reel: 0, flare: 0.8 }, phone: { sx: 0, sy: 0.2, w: 1.0, h: 1.35 } },
  ];
  const n = CLIPS - 1;
  const span = 0.9 / Math.max(1, n);
  for (let i = 1; i <= n; i++) {
    const start = 0.05 + (i - 1) * span + span * 0.45;
    keys.push({ at: "work", f: start, pose: { reel: i - 1 } });
    keys.push({ at: "work", f: start + span * 0.55, pose: { reel: i } });
  }
  keys.push({ at: "work", f: 1, pose: { reel: n } });
  return keys;
}
