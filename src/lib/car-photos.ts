import type { Vehicle } from "@/three/studio";

/**
 * Real photos of the visitor's car, looked up in their own browser when they pick one.
 *
 * Only freely licensed photos that allow business use are shown, each with its photographer
 * and licence:
 *   1. Wikimedia Commons, searched for photos titled with the exact year, make and model
 *      ("2019 Honda Accord Touring, front"), then the closest year of the same model.
 *   2. The model's main photo on English Wikipedia, when Commons has nothing close.
 *   3. Openverse, which searches free-licensed photos on Flickr and other sites, when neither
 *      has anything. It allows each visitor only a few searches a day, so it comes last.
 * Every source sends CORS headers, so no server of ours is involved. Results are kept for the
 * visit so flipping between cars doesn't search again.
 */
export type CarPhoto = {
  /** About 500 px wide, for the card. */
  src: string;
  /** About 960 px wide, for the enlarged view. */
  big: string;
  w: number;
  h: number;
  /** What the photo shows, from its own title: "2019 Honda Accord Touring, front". */
  title: string;
  /** The model year in the photo's title, when it gives one. */
  year: number | null;
  author: string;
  license: string;
  licenseUrl: string;
  /** The photo's own page, where its full credit and licence are. */
  page: string;
  site: string;
};

const COMMONS = "https://commons.wikimedia.org/w/api.php";
const WIKI_SUMMARY = "https://en.wikipedia.org/api/rest_v1/page/summary/";
const OPENVERSE = "https://api.openverse.org/v1/images/";
const MAX = 8;
const TIMEOUT = 9000;

/** Other spellings photographers use for a make. */
const MAKE_ALIASES: Record<string, string[]> = {
  Chevrolet: ["chevy"],
  Volkswagen: ["vw"],
  "Mercedes-Benz": ["mercedes"],
  "Land Rover": ["range rover"],
};
/** Words vPIC adds to a model name that photo titles leave out. */
const EXTRA_WORDS =
  /\b(limited|classic|heritage|police vehicle|cargo van|sedan|suv|utility|plug-in hybrid|hybrid|ld|hd)\b/gi;
/** Photos of a part of the car, or of something that isn't the car. */
const NOT_THE_CAR =
  /\b(interior|inside|cabin|dashboard|dash|engine|motor|seats?|trunk|boot|cargo|wheels?|rims?|tires?|tyres?|badges?|emblems?|logos?|gauges?|cluster|steering|console|detail|grille|headlights?|taillights?|lamps?|mirror|handle|keys?|toy|lego|hot wheels|matchbox|diecast|die cast|scale model|model kit|brochure|advert|advertisement|crash|crashed|wreck|wrecked|damaged|burned|burnt|fire|accident|chassis|cutaway|airbag|sketch|drawing|render|concept|prototype|camouflaged|spy shot)\b/;
const CAR_WORDS =
  /\b(cars?|automobiles?|vehicles?|suvs?|trucks?|pickups?|vans?|crossovers?|sedans?|saloons?|coupes?|coupés?|hatchbacks?|wagons?|estates?|convertibles?|roadsters?|minivans?|supercars?|hypercars?)\b/i;

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const compact = (s: string) => norm(s).replace(/ /g, "");
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const yearIn = (s: string) => {
  const m = /\b(19[5-9]\d|20[0-3]\d)\b/.exec(s);
  return m ? Number(m[1]) : null;
};
/** Plain text from the bits of HTML Wikimedia puts in its credit fields. */
const plain = (html: string) => {
  if (!html) return "";
  const doc = new DOMParser().parseFromString(html, "text/html");
  return (doc.body.textContent ?? "").replace(/\s+/g, " ").trim();
};
/** "File:2019 Honda Accord Touring, front 6.15.19.jpg" → "2019 Honda Accord Touring, front". */
const cleanTitle = (t: string) =>
  t
    .replace(/^File:/i, "")
    .replace(/\.(jpe?g|png|webp|tiff?)$/i, "")
    .replace(/[_]+/g, " ")
    // Drop trailing photo dates and camera numbers: "6.15.19", "07-13-2023", "2019-06-15", "(1)", "IMG 1234".
    .replace(/[\s,;]*(\(\d+\)|\d{1,2}[.-]\d{1,2}[.-]\d{2,4}|\d{4}-\d{2}-\d{2}|img\s*\d+|dsc\w*\s*\d+)[\s,;]*$/gi, "")
    .replace(/[\s,;]*(\(\d+\)|\d{1,2}[.-]\d{1,2}[.-]\d{2,4}|\d{4}-\d{2}-\d{2})[\s,;]*$/gi, "")
    .replace(/[\s,;:-]+$/, "")
    .trim();

/** Is this photo's title about this make and model, and the whole car? */
function matches(title: string, v: Vehicle, model: string) {
  const t = norm(title);
  if (NOT_THE_CAR.test(t)) return false;
  const makes = [v.make, ...(MAKE_ALIASES[v.make] ?? [])].map(norm);
  if (!makes.some((m) => t.includes(m))) return false;
  const m = norm(model);
  if (!m) return true;
  // Short names ("GT", "Z", "S") have to stand as their own word; longer ones can run
  // together, so "F150" matches "F-150" and "Model3" matches "Model 3".
  return m.replace(/ /g, "").length <= 3 ? new RegExp(`(^| )${escapeRe(m)}( |$)`).test(t) : compact(title).includes(compact(model));
}

/** Higher is better: the right year, a front three-quarter view, a wide frame. */
function score(p: CarPhoto, year: number) {
  let s = p.year === null ? -6 : p.year === year ? 12 : -2.5 * Math.abs(p.year - year);
  const t = norm(p.title);
  if (/\b(front|fr|3 4|three quarter|frontal|vorne|avant)\b/.test(t)) s += 3;
  if (/\b(rear|back|heck|arriere)\b/.test(t)) s -= 1.5;
  if (/\b(police|taxi|ambulance|race|racing|rally|stock car|nascar|drift)\b/.test(t)) s -= 4;
  const r = p.w / Math.max(1, p.h);
  s += r >= 1.25 && r <= 2.3 ? 2 : r < 1 ? -8 : 0;
  if (p.w >= 1000) s += 1;
  return s;
}

/** One search: whether any photo site answered, so "nothing found" can be told apart from "couldn't ask". */
type Search = { reached: boolean };

async function getJson<T>(url: string, ctx: Search): Promise<T | null> {
  const timer = new AbortController();
  const t = window.setTimeout(() => timer.abort(), TIMEOUT);
  try {
    const r = await fetch(url, { signal: timer.signal, credentials: "omit" });
    ctx.reached = true;
    return r.ok ? ((await r.json()) as T) : null;
  } catch {
    return null;
  } finally {
    window.clearTimeout(t);
  }
}

/* ------------------------------------------------------------------ Wikimedia Commons */

type CommonsInfo = {
  width: number;
  height: number;
  url: string;
  thumburl?: string;
  thumbwidth?: number;
  descriptionurl: string;
  mime: string;
  extmetadata?: Record<string, { value: string } | undefined>;
};
type CommonsReply = { query?: { pages?: { title: string; index?: number; imageinfo?: CommonsInfo[] }[] } };

const COMMONS_INFO = {
  prop: "imageinfo",
  iiprop: "url|size|mime|extmetadata",
  iiurlwidth: "500",
  iiextmetadatafilter: "Artist|LicenseShortName|LicenseUrl|UsageTerms",
  iiextmetadatalanguage: "en",
};
const commonsUrl = (params: Record<string, string>) =>
  `${COMMONS}?${new URLSearchParams({ action: "query", format: "json", formatversion: "2", origin: "*", ...params })}`;

function fromCommons(title: string, info: CommonsInfo): CarPhoto | null {
  if (!/^image\/(jpeg|png|webp)$/.test(info.mime)) return null;
  const meta = info.extmetadata ?? {};
  const license = plain(meta.LicenseShortName?.value ?? "") || plain(meta.UsageTerms?.value ?? "");
  // Commons accepts only free licences; skip anything without one stated.
  if (!license || /non-?free|fair use/i.test(license)) return null;
  const src = info.thumburl ?? info.url;
  // Wikimedia serves thumbnails at set widths: swap the 500 px one for 960 px when the photo is that big.
  const big = info.thumburl && info.width >= 960 ? info.thumburl.replace(/\/500px-/, "/960px-") : info.url;
  const name = cleanTitle(title);
  return {
    src,
    big,
    w: info.width,
    h: info.height,
    title: name,
    year: yearIn(name),
    author: plain(meta.Artist?.value ?? "").slice(0, 80) || "Unknown photographer",
    license,
    licenseUrl: plain(meta.LicenseUrl?.value ?? ""),
    page: info.descriptionurl,
    site: "Wikimedia Commons",
  };
}

async function searchCommons(query: string, limit: number, ctx: Search) {
  const r = await getJson<CommonsReply>(
    commonsUrl({ generator: "search", gsrnamespace: "6", gsrlimit: String(limit), gsrsearch: query, ...COMMONS_INFO }),
    ctx,
  );
  const pages = [...(r?.query?.pages ?? [])].sort((a, b) => (a.index ?? 0) - (b.index ?? 0));
  return pages.flatMap((p) => {
    const info = p.imageinfo?.[0];
    const photo = info ? fromCommons(p.title, info) : null;
    return photo ? [photo] : [];
  });
}

async function commonsFile(file: string, ctx: Search) {
  const r = await getJson<CommonsReply>(commonsUrl({ titles: `File:${file}`, ...COMMONS_INFO }), ctx);
  const p = r?.query?.pages?.[0];
  const info = p?.imageinfo?.[0];
  return p && info ? fromCommons(p.title, info) : null;
}

/* ------------------------------------------------------------------ Wikipedia */

type Summary = {
  type?: string;
  title?: string;
  description?: string;
  extract?: string;
  originalimage?: { source: string };
  thumbnail?: { source: string };
};

/** The model's main photo on its Wikipedia article, credited from Commons. */
async function wikipediaPhoto(v: Vehicle, model: string, ctx: Search) {
  for (const title of [`${v.make} ${model}`, `${v.make} ${model} (automobile)`]) {
    const s = await getJson<Summary>(WIKI_SUMMARY + encodeURIComponent(title.replace(/ /g, "_")), ctx);
    if (!s || s.type !== "standard") continue;
    if (!CAR_WORDS.test(`${s.description ?? ""} ${(s.extract ?? "").slice(0, 300)}`)) continue;
    const img = s.originalimage?.source ?? s.thumbnail?.source ?? "";
    // Only photos kept on Commons: a file kept on Wikipedia itself may be non-free.
    const file = /\/wikipedia\/commons\/(?:thumb\/)?[0-9a-f]\/[0-9a-f]{2}\/([^/?#]+)/.exec(img)?.[1];
    if (!file) return null;
    const photo = await commonsFile(decodeURIComponent(file).replace(/_/g, " "), ctx);
    if (photo) return { ...photo, title: photo.title || s.title || title };
    return null;
  }
  return null;
}

/* ------------------------------------------------------------------ Openverse */

type OpenverseReply = {
  results?: {
    id: string;
    title?: string;
    creator?: string;
    license: string;
    license_version?: string;
    license_url?: string;
    foreign_landing_url?: string;
    source?: string;
    provider?: string;
    width?: number;
    height?: number;
    mature?: boolean;
  }[];
};
const SITES: Record<string, string> = { flickr: "Flickr", wikimedia: "Wikimedia Commons", stocksnap: "StockSnap", rawpixel: "rawpixel" };
const licenseName = (l: string, ver = "") =>
  l === "cc0" ? "CC0 1.0" : l === "pdm" ? "Public domain" : `CC ${l.toUpperCase()}${ver ? ` ${ver}` : ""}`;

async function searchOpenverse(v: Vehicle, model: string, ctx: Search) {
  const q = new URLSearchParams({
    q: `${v.year} ${v.make} ${model}`,
    // Business use, and allowed to be resized and cropped.
    license_type: "commercial,modification",
    page_size: "20",
    mature: "false",
  });
  const r = await getJson<OpenverseReply>(`${OPENVERSE}?${q}`, ctx);
  return (r?.results ?? []).flatMap((x): CarPhoto[] => {
    if (x.mature || !x.title || !x.width || !x.height) return [];
    const thumb = `${OPENVERSE}${encodeURIComponent(x.id)}/thumb/`;
    return [
      {
        src: thumb,
        big: thumb,
        w: x.width,
        h: x.height,
        title: x.title,
        year: yearIn(x.title),
        author: (x.creator ?? "").slice(0, 80) || "Unknown photographer",
        license: licenseName(x.license, x.license_version),
        licenseUrl: x.license_url ?? "",
        page: x.foreign_landing_url ?? `https://openverse.org/image/${x.id}`,
        site: SITES[x.source ?? x.provider ?? ""] ?? "Openverse",
      },
    ];
  });
}

/* ------------------------------------------------------------------ all together */

const found = new Map<string, Promise<PhotoSearch>>();
const keyOf = (v: Vehicle) => `${v.year}|${v.make}|${v.model}`;

export type PhotoSearch = {
  photos: CarPhoto[];
  /** False when no photo site could be reached at all (offline, or a page that blocks them). */
  reached: boolean;
};

/**
 * Photos of this car, best first: the right year where any exist. Never throws. Both studios'
 * pickers can ask at once, so a search isn't tied to whoever asked first.
 */
export function findCarPhotos(v: Vehicle): Promise<PhotoSearch> {
  const key = keyOf(v);
  let job = found.get(key);
  if (!job) {
    const ctx: Search = { reached: false };
    job = lookUp(v, ctx)
      .catch(() => [])
      .then((photos) => ({ photos, reached: ctx.reached }));
    found.set(key, job);
    // A search cut short or empty may do better later: let it run again next time.
    job.then(({ photos }) => {
      if (!photos.length) found.delete(key);
    });
  }
  return job;
}

async function lookUp(v: Vehicle, ctx: Search): Promise<CarPhoto[]> {
  const base = v.model.replace(EXTRA_WORDS, " ").replace(/\s+/g, " ").trim() || v.model;
  // The card is landscape: upright photos would crop to a sliver of the car.
  const keep = (list: CarPhoto[], model: string) => list.filter((p) => p.w >= p.h * 1.1 && matches(p.title, v, model));
  const rank = (list: CarPhoto[]) => {
    const seen = new Set<string>();
    return list
      .filter((p) => !seen.has(p.page) && seen.add(p.page))
      .map((p) => ({ p, s: score(p, v.year) }))
      .sort((a, b) => b.s - a.s)
      .map((x) => x.p);
  };

  // 1. Commons: titled with the exact year first, then any year of the same model.
  let photos = keep(await searchCommons(`filetype:bitmap intitle:"${v.make} ${v.model}" intitle:${v.year}`, 30, ctx), v.model);
  if (photos.length < 3) {
    const more = keep(await searchCommons(`filetype:bitmap intitle:"${v.make} ${base}"`, 40, ctx), base);
    photos = photos.concat(more);
  }
  photos = rank(photos);
  const close = photos.some((p) => p.year !== null && Math.abs(p.year - v.year) <= 2);

  // 2. Wikipedia's main photo of the model, when Commons had nothing close.
  if (!close) {
    const lead = await wikipediaPhoto(v, base, ctx);
    if (lead) photos = rank([lead, ...photos]);
  }

  // 3. Other sites through Openverse, only when nothing else turned up.
  if (!photos.length) photos = rank(keep(await searchOpenverse(v, base, ctx), base));

  return photos.slice(0, MAX);
}
