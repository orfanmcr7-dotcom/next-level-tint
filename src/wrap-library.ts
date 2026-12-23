/**
 * Every wrap film the studio offers. 3M's 2080 lineup is here in full, transcribed from the
 * color chart the shop sent (3M's 2025 "Level up your color" chart): every name and code is
 * 3M's own. Hex values were sampled from that chart image and hand-corrected where the print
 * lighting skewed them (whites, flips), so treat them as screen approximations. Starred colors
 * on the chart are metallic and/or pearl.
 *
 * The other makers' films are in wrap-brands.ts, loaded after the page so they don't slow it.
 *
 * To add a color 3M releases later: add a line to LIBRARY with the code and name exactly
 * as 3M prints them.
 */

export type Line = "High Gloss" | "Gloss" | "Satin" | "Matte" | "Texture";
/** How the film looks up close; drives the 3D finish and the swatch. */
export type Effect = "solid" | "metallic" | "flip" | "carbon" | "brushed" | "sparkle" | "matrix" | "chrome";
export type Family = "black" | "gray" | "silver" | "white" | "red" | "pink" | "purple" | "blue" | "teal" | "green" | "yellow" | "orange" | "gold" | "brown";

/** Indexes used by the rows in wrap-brands.ts. */
export const FINISHES: Line[] = ["High Gloss", "Gloss", "Satin", "Matte", "Texture"];
export const EFFECTS: Effect[] = ["solid", "metallic", "flip", "carbon", "brushed", "sparkle", "matrix", "chrome"];

export type BrandId =
  | "3m"
  | "avery"
  | "oracal"
  | "kpmf"
  | "hexis"
  | "teckwrap"
  | "arlon"
  | "fedrigoni"
  | "vvivid"
  | "inozetek"
  | "grafityp"
  | "briteline"
  | "rwraps"
  | "carbins";

export type Brand = {
  id: BrandId;
  name: string;
  /** The film range, as the maker names it. */
  film: string;
  /** Extra words a visitor might search for this brand by. */
  also?: string;
  /** The maker publishes no swatch colors we could measure, so every color shown is our estimate. */
  estimated?: boolean;
};

export const BRANDS: Brand[] = [
  { id: "3m", name: "3M", film: "2080 Wrap Film" },
  { id: "avery", name: "Avery Dennison", film: "Supreme Wrapping Film", also: "sw900" },
  { id: "oracal", name: "ORAFOL", film: "ORACAL 970RA", also: "oracal" },
  { id: "kpmf", name: "KPMF", film: "", also: "k75000 k87500" },
  { id: "hexis", name: "HEXIS", film: "SKINTAC HX20000", also: "skintac" },
  { id: "teckwrap", name: "TeckWrap", film: "", also: "teck" },
  { id: "arlon", name: "Arlon Graphics", film: "Premium Color Change", also: "pcc" },
  { id: "fedrigoni", name: "Fedrigoni", film: "F-Wrap Ultimate 1000", also: "fwrap" },
  { id: "vvivid", name: "VViViD", film: "VViViD+", also: "vivid", estimated: true },
  { id: "inozetek", name: "Inozetek", film: "" },
  { id: "grafityp", name: "Grafityp", film: "GrafiWrap" },
  { id: "briteline", name: "Briteline", film: "ColorCAST" },
  { id: "rwraps", name: "Rwraps", film: "", also: "rvinyl", estimated: true },
  { id: "carbins", name: "CARBINS", film: "TPU color PPF", also: "ppf", estimated: true },
];
export const BRAND = new Map(BRANDS.map((b) => [b.id, b]));

export type WrapFilm = {
  /** Unique across brands: "3m:G217", "avery:SW900-475-O:gloss". */
  id: string;
  brand: BrandId;
  /** The maker's code; a few makers print none. */
  code: string;
  name: string;
  /** The maker's own range within its lineup, like "Gloss Metallic" or "Cast Chrome". */
  series?: string;
  line: Line;
  hex: string;
  /** Flip films: the color seen at a glancing angle. */
  flip?: string;
  effect: Effect;
  families: Family[];
  /** Shadow, Matrix, Dead Matte and the sparkle films. */
  specialty?: boolean;
  /** No published swatch to measure: the color is estimated from the name. */
  estimated?: boolean;
};

const w = (code: string, name: string, line: Line, hex: string, effect: Effect, families: string, extra: Partial<WrapFilm> = {}): WrapFilm => ({
  id: `3m:${code}`,
  brand: "3m",
  code,
  name,
  line,
  hex,
  effect,
  families: families.split(" ") as Family[],
  ...extra,
});

export const LIBRARY: WrapFilm[] = [
  // High Gloss
  w("HG13", "Hot Rod Red", "High Gloss", "#d92d27", "solid", "red"),
  w("HG14", "Burnt Orange", "High Gloss", "#e76a1c", "solid", "orange"),
  w("HG15", "Bright Yellow", "High Gloss", "#f3e02e", "solid", "yellow"),
  w("HG65", "Citric Acid", "High Gloss", "#a2d204", "solid", "green yellow"),
  w("HG336", "Green Envy", "High Gloss", "#0a8944", "solid", "green"),
  w("HG36", "Mantis Green", "High Gloss", "#124f2c", "solid", "green"),
  w("HG26", "Military Green", "High Gloss", "#4e5f4e", "solid", "green"),
  w("HG77", "Sky Blue", "High Gloss", "#12bfe3", "solid", "blue teal"),
  w("HG378", "Blue Raspberry", "High Gloss", "#264fce", "solid", "blue"),
  w("HGP278", "Flip Deep Space", "High Gloss", "#9a63c4", "flip", "purple orange", { flip: "#e8963a" }),
  w("HGP258", "Plum Explosion 2.0", "High Gloss", "#6926a5", "metallic", "purple"),
  w("HG73", "Ruby Rosso", "High Gloss", "#7d1357", "solid", "red purple"),
  w("HGP221", "Flip Black Psychedelic", "High Gloss", "#1b1c1d", "flip", "black", { flip: "#3f6f8f" }),
  w("HG12", "Black", "High Gloss", "#141414", "solid", "black"),
  w("HG212", "Black Metallic", "High Gloss", "#1f1f1e", "metallic", "black"),
  w("HG81", "Meteor Gray", "High Gloss", "#343437", "solid", "gray"),
  w("HG61", "Nardo Gray", "High Gloss", "#5f616c", "solid", "gray"),
  w("HG120", "White Aluminum", "High Gloss", "#8e9094", "metallic", "silver"),
  w("HG31", "Storm Gray", "High Gloss", "#a3a2a6", "solid", "gray"),
  w("HG10", "White", "High Gloss", "#e6e7e5", "solid", "white"),

  // Gloss
  w("G203", "Red Metallic", "Gloss", "#8e2222", "metallic", "red"),
  w("G363", "Dragon Fire Red", "Gloss", "#c13232", "metallic", "red"),
  w("G53", "Flame Red", "Gloss", "#e84a2c", "solid", "red orange"),
  w("G13", "Hot Rod Red", "Gloss", "#cf2a1c", "solid", "red"),
  w("G364", "Fiery Orange", "Gloss", "#ef7331", "metallic", "orange"),
  w("G344", "Liquid Copper", "Gloss", "#d8692a", "metallic", "orange brown"),
  w("G14", "Burnt Orange", "Gloss", "#e5681c", "solid", "orange"),
  w("G24", "Deep Orange", "Gloss", "#ee831c", "solid", "orange"),
  w("G54", "Bright Orange", "Gloss", "#ed8f1e", "solid", "orange"),
  w("G25", "Sunflower", "Gloss", "#f3c313", "solid", "yellow gold"),
  w("G15", "Bright Yellow", "Gloss", "#f3e02c", "solid", "yellow"),
  w("G55", "Lucid Yellow", "Gloss", "#eae635", "solid", "yellow"),
  w("G336", "Green Envy", "Gloss", "#2ed693", "metallic", "green teal"),
  w("G46", "Kelly Green", "Gloss", "#1abe8e", "solid", "green"),
  w("G16", "Light Green", "Gloss", "#a9e81b", "solid", "green yellow"),
  w("G356", "Atomic Teal", "Gloss", "#18aaca", "metallic", "teal blue"),
  w("GP272", "Midnight Blue", "Gloss", "#14284a", "metallic", "blue"),
  w("G127", "Boat Blue", "Gloss", "#141c42", "solid", "blue"),
  w("G217", "Deep Blue Metallic", "Gloss", "#1d4fc8", "metallic", "blue"),
  w("G227", "Blue Metallic", "Gloss", "#11448e", "metallic", "blue"),
  w("G378", "Blue Raspberry", "Gloss", "#274ecc", "metallic", "blue"),
  w("G377", "Cosmic Blue", "Gloss", "#233bba", "metallic", "blue"),
  w("G47", "Intense Blue", "Gloss", "#0c86cd", "solid", "blue"),
  w("G337", "Blue Fire", "Gloss", "#458ecc", "metallic", "blue"),
  w("G77", "Sky Blue", "Gloss", "#0da5cc", "solid", "blue teal"),
  w("G348", "Fierce Fuchsia", "Gloss", "#b41870", "metallic", "pink purple"),
  w("GP278", "Flip Deep Space", "Gloss", "#9a63c4", "flip", "purple orange", { flip: "#e8963a" }),
  w("GP282", "Ember Black", "Gloss", "#1c1518", "sparkle", "black", { specialty: true }),
  w("G212", "Black Metallic", "Gloss", "#1f1f1f", "metallic", "black"),
  w("G12", "Black", "Gloss", "#141414", "solid", "black"),
  w("G201", "Anthracite", "Gloss", "#504e52", "metallic", "gray"),
  w("G211", "Charcoal Metallic", "Gloss", "#6b645d", "metallic", "gray brown"),
  w("G120", "White Aluminum", "Gloss", "#8e9094", "metallic", "silver"),
  w("GP281", "Flip Psychedelic", "Gloss", "#a9c2d6", "flip", "silver", { flip: "#d68fcf" }),
  w("G251", "Sterling Silver", "Gloss", "#a2a8ae", "metallic", "silver"),
  w("G31", "Storm Gray", "Gloss", "#a1a1a4", "solid", "gray"),
  w("GP240", "White Gold Sparkle", "Gloss", "#ddd6bd", "sparkle", "white gold", { specialty: true }),
  w("G79", "Light Ivory", "Gloss", "#d6ccb9", "solid", "white"),
  w("G10", "White", "Gloss", "#e6e7e5", "solid", "white"),

  // Satin
  w("SP273", "Vampire Red", "Satin", "#af252f", "metallic", "red"),
  w("S363", "Smoldering Red", "Satin", "#c8202e", "metallic", "red"),
  w("SP213", "Flip Electric Coral", "Satin", "#ef8c67", "flip", "orange pink", { flip: "#e5799c" }),
  w("S23", "Velvet Rose", "Satin", "#bf7573", "solid", "pink"),
  w("S238", "Frozen Berry Metallic", "Satin", "#5e4449", "metallic", "purple brown"),
  w("SP236", "Flip Volcanic Flare", "Satin", "#9a6a48", "flip", "brown red", { flip: "#7a2f3a" }),
  w("SP264", "Flip Golden Aurora", "Satin", "#b0a656", "flip", "gold green", { flip: "#5f8f4a" }),
  w("S335", "Bitter Yellow", "Satin", "#c6c03e", "metallic", "yellow gold"),
  w("S196", "Apple Green", "Satin", "#7bd254", "solid", "green"),
  w("S57", "Key West", "Satin", "#06bfc1", "solid", "teal"),
  w("S327", "Ocean Shimmer", "Satin", "#1487b3", "metallic", "blue teal"),
  w("S347", "Perfect Blue", "Satin", "#156ec6", "metallic", "blue"),
  w("S87", "Lunar Blue", "Satin", "#5d6d8c", "solid", "blue gray"),
  w("S271", "Thundercloud", "Satin", "#637789", "metallic", "gray blue"),
  w("S261", "Dark Gray", "Satin", "#5d5c5c", "metallic", "gray"),
  w("S12", "Black", "Satin", "#1e1e1d", "solid", "black"),
  w("SP242", "Gold Dust Black", "Satin", "#3a3529", "sparkle", "black gold", { specialty: true }),
  w("S56", "Komodo Green", "Satin", "#798965", "solid", "green"),
  w("S49", "Sandstone", "Satin", "#8a8a72", "solid", "brown gray"),
  w("S51", "Battleship Gray", "Satin", "#b2bec6", "solid", "gray"),
  w("S120", "White Aluminum", "Satin", "#8e9196", "metallic", "silver"),
  w("SP240", "Frozen Vanilla", "Satin", "#dcdacd", "metallic", "white"),
  w("S10", "White", "Satin", "#dcdcd9", "solid", "white"),
  w("SP10", "Pearl White", "Satin", "#e3e2d9", "metallic", "white"),
  w("SP280", "Flip Ghost Pearl", "Satin", "#dde3e8", "flip", "white purple", { flip: "#b4b0e6" }),
  w("SP281", "Flip Psychedelic", "Satin", "#a9c2d6", "flip", "silver", { flip: "#d68fcf" }),

  // Matte
  w("M203", "Red Metallic", "Matte", "#9d2136", "metallic", "red"),
  w("M13", "Red", "Matte", "#da2e35", "solid", "red"),
  w("M33", "Strawberry Red", "Matte", "#f23645", "solid", "red pink"),
  w("M206", "Pine Green Metallic", "Matte", "#556b66", "metallic", "green"),
  w("M26", "Military Green", "Matte", "#414b3a", "solid", "green"),
  w("M27", "Indigo", "Matte", "#253259", "solid", "blue"),
  w("M217", "Slate Blue Metallic", "Matte", "#1f4693", "metallic", "blue"),
  w("M227", "Blue Metallic", "Matte", "#2e50b8", "metallic", "blue"),
  w("M12", "Black", "Matte", "#2a2b2a", "solid", "black"),
  w("M212", "Black Metallic", "Matte", "#2e2f2f", "metallic", "black"),
  w("M22", "Deep Black", "Matte", "#1a1b1a", "solid", "black"),
  w("DM12", "Dead Matte Black", "Matte", "#222222", "solid", "black", { specialty: true }),
  w("M261", "Dark Gray", "Matte", "#7e7c7c", "metallic", "gray"),
  w("M230", "Gray Aluminum", "Matte", "#a3a4a5", "metallic", "silver"),
  w("M21", "Silver", "Matte", "#9a9ea8", "metallic", "silver"),
  w("M10", "White", "Matte", "#d6d6d3", "solid", "white"),
  w("M211", "Charcoal Metallic", "Matte", "#6e6c6d", "metallic", "gray"),
  w("M209", "Brown Metallic", "Matte", "#675342", "metallic", "brown"),

  // Textures
  w("SB12", "Shadow Black", "Texture", "#2c2d2d", "sparkle", "black", { specialty: true }),
  w("BR212", "Brushed Black Metallic", "Texture", "#2c2b2b", "brushed", "black"),
  w("MX12", "Matrix Black", "Texture", "#161617", "matrix", "black", { specialty: true }),
  w("CFS12", "Carbon Fiber Black", "Texture", "#202021", "carbon", "black"),
  w("BR201", "Brushed Steel", "Texture", "#8a8b92", "brushed", "silver"),
  w("BR230", "Brushed Titanium", "Texture", "#8a887e", "brushed", "gray silver"),
  w("BR120", "Brushed Aluminum", "Texture", "#9a9ea5", "brushed", "silver"),
  w("CFS201", "Carbon Fiber Anthracite", "Texture", "#4a4a50", "carbon", "gray"),
];

/** Every film the studio knows; the other brands join once wrap-brands.ts has loaded. */
let films: WrapFilm[] = LIBRARY;
export const allFilms = () => films;
export const BY_ID = new Map(LIBRARY.map((f) => [f.id, f]));

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
let loading: Promise<void> | null = null;

/** Fetch the other makers' films (once). Resolves when allFilms() holds every brand. */
export function loadBrands() {
  loading ??= import("@/wrap-brands").then(({ BRAND_FILMS }) => {
    const more: WrapFilm[] = [];
    for (const b of BRANDS) {
      for (const [code, name, series, fin, hex, eff, fams, flip, est] of BRAND_FILMS[b.id] ?? []) {
        const line = FINISHES[fin];
        let id = `${b.id}:${slug(code || name)}:${slug(line)}`;
        for (let k = 2; BY_ID.has(id); k++) id = `${b.id}:${slug(code || name)}:${slug(line)}-${k}`;
        const f: WrapFilm = { id, brand: b.id, code, name, series, line, hex, effect: EFFECTS[eff], families: fams.split(" ") as Family[] };
        if (flip) f.flip = flip;
        if (est || b.estimated) f.estimated = true;
        BY_ID.set(id, f);
        more.push(f);
      }
    }
    films = [...LIBRARY, ...more];
  });
  return loading;
}

const FINISH_WORD = /\b(gloss|glossy|matte?|satin|chrome|texture)\b/i;

/**
 * "Gloss Hot Rod Red". Names that already say their finish (and texture films) stand alone;
 * HEXIS prints codes only, so those read "Gloss HX20008B".
 */
export const filmName = (f: WrapFilm) => (f.line === "Texture" || FINISH_WORD.test(f.name) || f.name.includes(f.line) ? f.name : `${f.line} ${f.name}`);

/** "Avery Dennison Supreme Wrapping Film", or the maker's range when it names none. */
export function brandLine(f: WrapFilm) {
  const b = BRAND.get(f.brand)!;
  return [b.name, b.film || f.series].filter(Boolean).join(" ");
}

/** The film as the quote should name it: "3M 2080 Wrap Film: Gloss Deep Blue Metallic (G217)". */
export const fullName = (f: WrapFilm) => `${brandLine(f)}: ${filmName(f)}${f.code && f.code !== f.name ? ` (${f.code})` : ""}`;

export const FINISH_FILTERS = [
  { id: "all", label: "All" },
  { id: "high-gloss", label: "High gloss" },
  { id: "gloss", label: "Gloss" },
  { id: "satin", label: "Satin" },
  { id: "matte", label: "Matte" },
  { id: "metallic", label: "Metallic" },
  { id: "flip", label: "Flip" },
  { id: "chrome", label: "Chrome" },
  { id: "carbon", label: "Carbon" },
  { id: "brushed", label: "Brushed" },
  { id: "specialty", label: "Specialty" },
] as const;
export type FinishFilter = (typeof FINISH_FILTERS)[number]["id"];

export function finishMatches(f: WrapFilm, id: FinishFilter) {
  switch (id) {
    case "all":
      return true;
    case "high-gloss":
      return f.line === "High Gloss";
    case "gloss":
      return f.line === "Gloss";
    case "satin":
      return f.line === "Satin";
    case "matte":
      return f.line === "Matte";
    case "metallic":
      return f.effect === "metallic" || (f.effect === "sparkle" && f.line !== "Texture") || f.effect === "brushed";
    case "chrome":
      return f.effect === "chrome";
    case "flip":
      return f.effect === "flip";
    case "carbon":
      return f.effect === "carbon";
    case "brushed":
      return f.effect === "brushed";
    case "specialty":
      return !!f.specialty;
  }
}

/** Dot colors for the family filter. */
export const FAMILIES: { id: Family; label: string; dot: string }[] = [
  { id: "black", label: "Black", dot: "#111214" },
  { id: "gray", label: "Gray", dot: "#6b6d72" },
  { id: "silver", label: "Silver", dot: "linear-gradient(135deg, #dfe3e8, #8d939b)" },
  { id: "white", label: "White", dot: "#eeeeec" },
  { id: "red", label: "Red", dot: "#d22b2b" },
  { id: "pink", label: "Pink", dot: "#e0479a" },
  { id: "purple", label: "Purple", dot: "#7a3bb5" },
  { id: "blue", label: "Blue", dot: "#2457d6" },
  { id: "teal", label: "Teal", dot: "#12bfc4" },
  { id: "green", label: "Green", dot: "#2ea35a" },
  { id: "yellow", label: "Yellow", dot: "#f0d82a" },
  { id: "orange", label: "Orange", dot: "#ee7a22" },
  { id: "gold", label: "Gold", dot: "linear-gradient(135deg, #f1dc8f, #a7832f)" },
  { id: "brown", label: "Brown", dot: "#7a5a3e" },
];

/**
 * Popular color names no maker uses, pointing at the closest 3M films. Searching one shows
 * those films with a note that they're the nearest match, never as if a maker sold a color by
 * that name.
 */
const ALIKE: [string[], string[]][] = [
  [["cement"], ["S51", "G31", "HG31"]],
  [["cherry"], ["G363", "G203", "SP273"]],
  [["burgundy", "maroon", "wine", "oxblood"], ["HG73", "S238", "M203", "G203"]],
  [["navy"], ["G127", "M27", "GP272"]],
  [["electric blue"], ["G47", "S347", "G378", "HG378"]],
  [["british racing", "racing green", "brg", "forest"], ["HG36", "M206", "S56"]],
  [["emerald"], ["HG336", "G336", "G46"]],
  [["lavender", "lilac"], ["SP280", "GP281", "SP281"]],
  [["violet", "plum"], ["HGP258", "GP278", "HGP278"]],
  [["rose gold"], ["S23", "SP213", "SP236"]],
  [["bronze", "copper"], ["G344", "M209", "SP236"]],
  [["champagne", "beige", "tan", "cream"], ["S49", "G79", "SP240"]],
  [["gunmetal"], ["G201", "M211", "S261"]],
  [["olive", "army"], ["M26", "HG26", "S56"]],
  [["baby blue", "light blue"], ["G77", "HG77", "S87"]],
  [["lime", "neon green"], ["HG65", "G16", "S196"]],
  [["turquoise", "tiffany", "aqua", "cyan"], ["S57", "G356", "HG77"]],
  [["magenta", "hot pink", "fuchsia"], ["G348", "HG73"]],
  [["chrome", "mirror"], ["BR120", "G251", "HG120"]],
];

export const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9.\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const EFFECT_WORDS: Record<Effect, string> = {
  solid: "solid",
  metallic: "metallic pearl",
  flip: "flip color shift colorshift chameleon",
  carbon: "carbon fiber fibre texture",
  brushed: "brushed metal metallic texture",
  sparkle: "sparkle glitter metallic flake",
  matrix: "matrix texture",
  chrome: "chrome mirror metal",
};

const haystacks = new Map<string, string[]>();
function haystack(f: WrapFilm) {
  let h = haystacks.get(f.id);
  if (!h) {
    const b = BRAND.get(f.brand)!;
    h = norm(
      `${f.code} ${f.line} ${f.name} ${f.series ?? ""} ${b.name} ${b.film} ${b.also ?? ""} ${f.families.join(" ")} ${EFFECT_WORDS[f.effect]} ${f.specialty ? "specialty" : ""}`,
    ).split(" ");
    haystacks.set(f.id, h);
  }
  return h;
}

/**
 * Films in `pool` matching a typed query, best first: every word has to start a word of the
 * film's name, finish, code, brand or color family, and films whose own name holds the words
 * rank above ones that only match by finish or family. When nothing matches, a known color
 * name (like "cherry") gives the closest 3M films instead, and `alike` says which name that was.
 */
export function searchFilms(query: string, pool: WrapFilm[]): { films: WrapFilm[] | null; alike: string } {
  const q = norm(query);
  if (!q) return { films: null, alike: "" };
  const words = q.split(" ");
  const hits: { f: WrapFilm; score: number; i: number }[] = [];
  pool.forEach((f, i) => {
    const h = haystack(f);
    if (!words.every((wd) => h.some((hw) => hw.startsWith(wd)))) return;
    const own = norm(`${f.line} ${f.name} ${f.code}`).split(" ");
    const score = words.filter((wd) => own.some((hw) => hw.startsWith(wd))).length + (norm(filmName(f)).includes(q) ? 2 : 0);
    hits.push({ f, score, i });
  });
  if (hits.length) return { films: hits.sort((a, b) => b.score - a.score || a.i - b.i).map((h) => h.f), alike: "" };
  for (const [names, list] of ALIKE) {
    const hit = names.find((n) => q.includes(n));
    if (!hit) continue;
    const near = list.map((c) => BY_ID.get(`3m:${c}`)).filter((f): f is WrapFilm => !!f && pool.includes(f));
    if (near.length) return { films: near, alike: hit };
  }
  return { films: [], alike: "" };
}
