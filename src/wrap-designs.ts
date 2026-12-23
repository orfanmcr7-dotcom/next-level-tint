/**
 * Freestyle wrap designs for the wrap studio. Each one is a pattern the 3D paint draws (see
 * nlDesign in three/shaders.ts) in two films: the base and an accent. `shader` is that pattern's
 * number. `base` and `accent` are the films its photo shows (3M ids, so they're always loaded);
 * the visitor can swap either for any film from any brand. The photo is public/wraps/<id>.webp.
 */
export type Design = {
  id: string;
  shader: number;
  name: string;
  tag: "Solid" | "Stripes" | "Two-tone" | "Graphic" | "Camo";
  blurb: string;
  base: string;
  accent: string;
};

export const DESIGNS: Design[] = [
  { id: "solid", shader: 0, name: "Full Color Change", tag: "Solid", blurb: "One film on every painted panel.", base: "3m:G217", accent: "3m:G12" },
  { id: "twin-stripe", shader: 1, name: "Heritage Twin Stripe", tag: "Stripes", blurb: "Two racing stripes nose to tail, over the roof.", base: "3m:HG61", accent: "3m:G12" },
  { id: "side-spear", shader: 2, name: "Side Spear", tag: "Stripes", blurb: "A tapered spear down each side, with a pinline over it.", base: "3m:G10", accent: "3m:G13" },
  { id: "two-tone", shader: 3, name: "Two-Tone Split", tag: "Two-tone", blurb: "Everything above the shoulder line in a second film, hood and mirrors too.", base: "3m:G201", accent: "3m:G10" },
  { id: "hood-roof", shader: 4, name: "Carbon Hood & Roof", tag: "Two-tone", blurb: "Hood and roof in carbon fiber, or any film you like.", base: "3m:HG13", accent: "3m:CFS12" },
  { id: "coachline", shader: 5, name: "Coachline", tag: "Stripes", blurb: "A fine double pinstripe along the shoulder.", base: "3m:S51", accent: "3m:G12" },
  { id: "triple-slash", shader: 6, name: "Triple Slash", tag: "Graphic", blurb: "Three slashes leaning back along each side.", base: "3m:M26", accent: "3m:HG65" },
  { id: "halftone", shader: 7, name: "Halftone Fade", tag: "Graphic", blurb: "Dots that grow from the nose into a solid tail.", base: "3m:G10", accent: "3m:G356" },
  { id: "pixel-camo", shader: 8, name: "Pixel Camo", tag: "Camo", blurb: "Digital camo in three tones: base, accent and the mix.", base: "3m:S49", accent: "3m:M26" },
  { id: "urban-camo", shader: 9, name: "Urban Camo", tag: "Camo", blurb: "Soft-edged camo blobs in three tones.", base: "3m:S51", accent: "3m:M12" },
  { id: "shattered", shader: 10, name: "Shattered", tag: "Graphic", blurb: "Shards at the back that break up toward the nose.", base: "3m:G12", accent: "3m:G54" },
  { id: "topography", shader: 11, name: "Topography", tag: "Graphic", blurb: "Contour lines all over, like a trail map.", base: "3m:S12", accent: "3m:HG65" },
  { id: "hive", shader: 12, name: "Hive", tag: "Graphic", blurb: "A honeycomb that fills in toward the back.", base: "3m:G201", accent: "3m:G55" },
];
export const DESIGN = new Map(DESIGNS.map((d) => [d.id, d]));

/** Fonts for the name on the doors; SIZE is filled in when drawing. */
export const TEXT_FONTS = [
  { id: "sport", label: "Sport", css: "italic 800 SIZE 'Archivo Variable', Archivo, system-ui, sans-serif", sample: { fontFamily: "var(--font-sans)", fontStyle: "italic", fontWeight: 800 } },
  { id: "script", label: "Script", css: "700 SIZE 'Caveat Variable', Caveat, cursive", sample: { fontFamily: "var(--font-hand)", fontWeight: 700 } },
  { id: "mono", label: "Mono", css: "600 SIZE 'JetBrains Mono Variable', 'JetBrains Mono', ui-monospace, monospace", sample: { fontFamily: "var(--font-mono)", fontWeight: 600 } },
] as const;
export type TextFont = (typeof TEXT_FONTS)[number]["id"];

export const TEXT_COLORS = [
  { id: "white", label: "White", hex: "#f4f4f2" },
  { id: "black", label: "Black", hex: "#111214" },
  { id: "accent", label: "Accent film", hex: "" },
  { id: "teal", label: "Shop teal", hex: "#82e5e5" },
] as const;
export type TextColor = (typeof TEXT_COLORS)[number]["id"];

export const TEXT_MAX = 18;
