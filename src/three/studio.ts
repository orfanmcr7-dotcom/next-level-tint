/**
 * The interactive studios (window tint, PPF coverage and wrap colors) share the scroll film's
 * camera. While a studio section fills the screen, the director takes the camera from
 * here instead of from the scroll keyframes. The page writes picks and drags in; the
 * director and the scene read them every frame. No three.js here, so the page can use
 * it before the 3D code has loaded.
 */

export type StudioMode = "tint" | "ppf" | "wrap";

/** Where the camera looks for a view: angle round the car, height angle, half-size to fit, point looked at. */
export type Framing = { az: number; el: number; w: number; h: number; tx: number; ty: number; tz: number };

/**
 * PPF parts as the shader knows them. Each picker option lights up one or more of these.
 * 0 front bumper, 1 hood, 2 front fenders, 3 mirrors, 4 headlights, 5 doors, 6 rockers,
 * 7 rear bumper, 8 every painted panel.
 */
export const REGIONS = 9;

export const PARTS = {
  front: { regions: [0, 1, 2, 3, 4], view: { az: 30, el: 15, w: 1.75, h: 0.95, tx: 0.1, ty: 0.78, tz: 1.3 } },
  bumper: { regions: [0], view: { az: 12, el: 7, w: 1.15, h: 0.55, tx: 0, ty: 0.6, tz: 2.0 } },
  hood: { regions: [1], view: { az: 18, el: 33, w: 1.1, h: 0.6, tx: 0, ty: 1.08, tz: 1.45 } },
  fenders: { regions: [2], view: { az: 58, el: 9, w: 1.1, h: 0.6, tx: 0.84, ty: 0.74, tz: 1.3 } },
  mirrors: { regions: [3], view: { az: 52, el: 13, w: 0.45, h: 0.27, tx: 0.9, ty: 1.18, tz: 0.44 } },
  headlights: { regions: [4], view: { az: 26, el: 9, w: 0.6, h: 0.33, tx: 0.6, ty: 0.88, tz: 1.92 } },
  doors: { regions: [5], view: { az: 88, el: 8, w: 1.45, h: 0.7, tx: 0.88, ty: 0.77, tz: -0.22 } },
  rockers: { regions: [6], view: { az: 96, el: 3, w: 1.55, h: 0.5, tx: 0.88, ty: 0.36, tz: -0.22 } },
  rear: { regions: [7], view: { az: 164, el: 9, w: 1.15, h: 0.6, tx: 0, ty: 0.56, tz: -2.0 } },
  full: { regions: [8], view: { az: 40, el: 13, w: 2.75, h: 1.25, tx: 0, ty: 0.75, tz: 0.05 } },
} satisfies Record<string, { regions: number[]; view: Framing }>;
export type PartId = keyof typeof PARTS;

/**
 * Window tint. Each glass group takes its own shade; "full" sets every window but the
 * windshield at once. Views look at the driver's side; the visitor can turn the car.
 */
export const GLASS = ["windshield", "front", "rear", "back"] as const;
export type GlassId = (typeof GLASS)[number];
export type TintWindow = GlassId | "full";
export const TINT_VIEWS: Record<TintWindow, Framing> = {
  windshield: { az: 20, el: 22, w: 0.95, h: 0.5, tx: 0, ty: 1.3, tz: 0.62 },
  front: { az: 78, el: 7, w: 0.8, h: 0.37, tx: 0.77, ty: 1.28, tz: 0.2 },
  rear: { az: 102, el: 7, w: 0.95, h: 0.35, tx: 0.74, ty: 1.32, tz: -1.12 },
  back: { az: 166, el: 20, w: 0.92, h: 0.5, tx: 0, ty: 1.3, tz: -1.87 },
  full: { az: 118, el: 11, w: 2.6, h: 1.2, tx: 0, ty: 0.77, tz: -0.15 },
};
/** No film: factory glass. */
export const NO_FILM = 0;

/** The whole car, for "view entire vehicle" and the wrap studio. */
export const OVERVIEW: Framing = { az: 38, el: 11, w: 2.75, h: 1.25, tx: 0, ty: 0.7, tz: 0.05 };

/**
 * The visitor's own car from the year, make and model picker. Body codes come from the vehicle
 * list (src/vehicles.ts): s sedan, h hatchback or wagon, c coupe or convertible, u SUV,
 * p pickup, v van, n minivan.
 */
export type Vehicle = { year: number; make: string; model: string; body: string };

/**
 * A real car the studios have in 3D: `car3d/bodies/<id>.glb`, loaded the first time someone picks
 * a car it shows ("car" is the Range Rover, always loaded). `model` and `years` say which cars it
 * is exactly; `shape` is its body code, as in the vehicle list. Credits are in the footer.
 */
export type CarBody = {
  id: string;
  /** What it is, for the note under the picker. */
  name: string;
  make: string;
  /** Makes that are the same brand family: Ram trucks were Dodge Rams until 2010. */
  family?: string[];
  model: RegExp;
  years: [number, number];
  shape: string;
  /** How strongly the tint studio's cabin light shows the seats: the pale interiors need less. */
  cabin: number;
};
export const RANGE_ROVER = "car";
export const CARS: CarBody[] = [
  { id: RANGE_ROVER, name: "2023 Range Rover Sport", make: "Land Rover", model: /^Range Rover Sport$/, years: [2023, 2026], shape: "u", cabin: 1 },
  { id: "sedan", name: "Audi A4", make: "Audi", model: /^(A4|S4|RS 4)$/, years: [2017, 2025], shape: "s", cabin: 0.55 },
  { id: "hatch", name: "2021 Volkswagen Golf GTI", make: "Volkswagen", model: /^(Golf|Golf GTI|GTI|Golf R)$/, years: [2022, 2026], shape: "h", cabin: 0.85 },
  { id: "coupe", name: "Chevrolet Corvette C8", make: "Chevrolet", model: /^Corvette$/, years: [2020, 2026], shape: "c", cabin: 0.85 },
  { id: "pickup", name: "2015 Ford F-150", make: "Ford", model: /^F-150/, years: [2015, 2020], shape: "p", cabin: 0.45 },
  { id: "van", name: "2019 Mercedes-Benz Sprinter", make: "Mercedes-Benz", model: /^Sprinter$/, years: [2019, 2026], shape: "v", cabin: 0.5 },
  { id: "model3", name: "Tesla Model 3", make: "Tesla", model: /^Model 3$/, years: [2017, 2023], shape: "s", cabin: 0.8 },
  { id: "modely", name: "2021 Tesla Model Y", make: "Tesla", model: /^Model Y$/, years: [2020, 2025], shape: "u", cabin: 0.7 },
  { id: "corolla", name: "2023 Toyota Corolla", make: "Toyota", model: /^Corolla$/, years: [2020, 2026], shape: "s", cabin: 0.7 },
  { id: "camaro", name: "2017 Chevrolet Camaro ZL1", make: "Chevrolet", model: /^Camaro$/, years: [2016, 2024], shape: "c", cabin: 0.7 },
  { id: "malibu", name: "2022 Chevrolet Malibu", make: "Chevrolet", model: /^Malibu$/, years: [2019, 2025], shape: "s", cabin: 0.8 },
  { id: "m5", name: "2018 BMW M5", make: "BMW", model: /^(5 Series|M5)\b/, years: [2017, 2023], shape: "s", cabin: 0.6 },
  { id: "x5", name: "2020 BMW X5 M", make: "BMW", model: /^X5\b/, years: [2019, 2026], shape: "u", cabin: 0.7 },
  { id: "eclass", name: "Mercedes-Benz E-Class (W212)", make: "Mercedes-Benz", model: /^E-Class$/, years: [2010, 2016], shape: "s", cabin: 0.55 },
  { id: "gle", name: "Mercedes-Benz GLE", make: "Mercedes-Benz", model: /^GLE-Class$/, years: [2020, 2026], shape: "u", cabin: 0.7 },
  { id: "crv", name: "2025 Honda CR-V", make: "Honda", model: /^CR-V$/, years: [2023, 2026], shape: "u", cabin: 0.75 },
  { id: "odyssey", name: "Honda Odyssey", make: "Honda", model: /^Odyssey$/, years: [2018, 2026], shape: "n", cabin: 0.6 },
  { id: "charger", name: "2018 Dodge Charger SRT", make: "Dodge", model: /^Charger$/, years: [2015, 2023], shape: "s", cabin: 0.45 },
  { id: "challenger", name: "Dodge Challenger SRT", make: "Dodge", model: /^Challenger$/, years: [2015, 2023], shape: "c", cabin: 0.4 },
  { id: "ram", name: "Dodge Ram 1500", make: "Dodge", family: ["Ram"], model: /^Ram$/, years: [2000, 2001], shape: "p", cabin: 0.6 },
  { id: "mustang", name: "2015 Ford Mustang", make: "Ford", model: /^Mustang$/, years: [2015, 2023], shape: "c", cabin: 0.8 },
  { id: "sportage", name: "Kia Sportage", make: "Kia", model: /^Sportage$/, years: [2023, 2026], shape: "u", cabin: 0.75 },
  { id: "versa", name: "2015 Nissan Versa", make: "Nissan", model: /^Versa$/, years: [2015, 2019], shape: "s", cabin: 0.75 },
];
/** The shapes a car of each shape may borrow from its own brand, nearest first. */
const NEAR: Record<string, string[]> = { s: ["s", "c", "h"], c: ["c", "s"], h: ["h", "s"], u: ["u", "n"], n: ["n", "u"], p: ["p"], v: ["v"] };
/** When nothing of the brand is close: one car per shape. */
const STAND_IN: Record<string, string> = { s: "sedan", h: "hatch", c: "coupe", u: RANGE_ROVER, n: "odyssey", p: "pickup", v: "van" };
const byId = new Map(CARS.map((c) => [c.id, c]));
/**
 * How the car on screen relates to the visitor's: "exact" it is their car, "year" the same model
 * from other years, "make" the closest car of their brand, "shape" another brand's car of their shape.
 */
export type Fit = "exact" | "year" | "make" | "shape";
export type BodyPick = { car: CarBody; fit: Fit };
export function bodyFor(v: Vehicle | null): BodyPick | null {
  if (!v) return null;
  const brand = (c: CarBody) => c.make === v.make || !!c.family?.includes(v.make);
  const near = NEAR[v.body] ?? ["u"];
  const same = CARS.filter((c) => brand(c) && c.model.test(v.model) && near.includes(c.shape));
  const exact = same.find((c) => v.year >= c.years[0] && v.year <= c.years[1]);
  if (exact) return { car: exact, fit: "exact" };
  if (same.length) {
    // The generation nearest the visitor's year.
    const gap = (c: CarBody) => Math.max(c.years[0] - v.year, v.year - c.years[1], 0);
    return { car: same.reduce((a, b) => (gap(b) < gap(a) ? b : a)), fit: "year" };
  }
  for (const shape of near) {
    const kin = CARS.filter((c) => brand(c) && c.shape === shape);
    // Its own make before a brand family's (a Ram truck on a Dodge Ram only when no Ram is there).
    const pick = kin.find((c) => c.make === v.make) ?? kin[0];
    if (pick) return { car: pick, fit: "make" };
  }
  return { car: byId.get(STAND_IN[v.body] ?? RANGE_ROVER)!, fit: "shape" };
}

/** A picked car still downloading, or one that failed to: the picker says so. Written by the scene. */
export type CarLoad = { id: string; state: "loading" | "failed" } | null;
let carLoad: CarLoad = null;
const carLoadListeners = new Set<() => void>();
export function setCarLoad(id: string, state: "loading" | "ready" | "failed") {
  if (state === "ready") {
    if (carLoad?.id !== id) return;
    carLoad = null;
  } else carLoad = { id, state };
  for (const l of carLoadListeners) l();
}
export const getCarLoad = () => carLoad;
export const onCarLoad = (l: () => void) => {
  carLoadListeners.add(l);
  return () => {
    carLoadListeners.delete(l);
  };
};

/** Backdrops for the studios. "shop" is the scroll film's own molten sky. */
export const SKIES = ["shop", "galaxy", "night", "aurora", "sunset", "custom"] as const;
export type SkyId = (typeof SKIES)[number];

/** A film as the scene draws it; `code` is the film's id, unique across brands. */
export type FilmLook = { code: string; hex: string; flip?: string; effect: string; line: string };
/** A wrap as the scene draws it: the base film, and a freestyle design laid over it in an accent film. */
export type WrapLook = FilmLook & { design?: number; accent?: FilmLook };
/** Text on the doors: the words, a font for the canvas, and its color. */
export type WrapText = { value: string; font: string; color: string };

export const studio = {
  /** Which studio has the camera this frame, and how fully (0–1). Written by the director. */
  mode: null as StudioMode | null,
  weight: 0,
  tint: {
    win: "front" as TintWindow,
    view: "front" as TintWindow | "overview",
    /** Film VLT on each glass group, in percent; NO_FILM for factory glass. */
    vlt: { windshield: NO_FILM, front: 35, rear: 35, back: 35 } as Record<GlassId, number>,
    /** Bumped on each change, so the scene sweeps the new film on. */
    changed: 0,
  },
  ppf: { part: "front" as PartId, view: "front" as PartId | "overview", label: "", picked: 0 },
  wrap: {
    /** The film the visitor picked; null until they pick one, so the scroll film's color stays. */
    pick: null as WrapLook | null,
    /** Below the wrap studio the car keeps the picked color; above it the scroll film plays. */
    keep: false,
    /** Shows with the pick; empty for none. */
    text: { value: "", font: "", color: "#ffffff" } as WrapText,
  },
  /** The visitor's car, shown in the tint and wrap studios on a body of the same shape. */
  vehicle: null as Vehicle | null,
  /**
   * Camera views fitted to the body on screen, written by the scene when it swaps the car;
   * null while the Range Rover is on, which uses the views above.
   */
  views: null as { tint: Record<TintWindow, Framing>; overview: Framing } | null,
  /** The studios' backdrop, and the visitor's own color for "custom". */
  sky: { id: "shop" as SkyId, color: "#1d2b4f" },
  /** The visitor's own turn on top of the view: degrees, with a fling that slows down. */
  orbit: { az: 0, el: 0, vAz: 0, dragging: false, touched: 0 },
  /** Bumped on every change, so a still (reduced-motion) scene knows to redraw. */
  version: 0,
};

export function pickPart(part: PartId) {
  studio.ppf.part = part;
  studio.ppf.view = part;
  studio.ppf.picked = performance.now();
  resetOrbit();
}

/** Look at a window (or the whole car for "full"). */
export function pickWindow(win: TintWindow) {
  studio.tint.win = win;
  studio.tint.view = win;
  resetOrbit();
}

/** Put a shade on the chosen window, or on every window but the windshield for "full". */
export function setShade(vlt: number) {
  const t = studio.tint;
  const groups: GlassId[] = t.win === "full" ? ["front", "rear", "back"] : [t.win];
  for (const g of groups) t.vlt[g] = vlt;
  // Picking a shade while backed out brings the camera in to the glass again.
  if (t.view === "overview") t.view = t.win;
  t.changed++;
  studio.version++;
}

/** The shade shown for a window choice ("full" shows the front side windows'). */
export const shadeOf = (win: TintWindow) => studio.tint.vlt[win === "full" ? "front" : win];

/** "View entire vehicle": back out to the whole car, square on again. */
export function viewWhole(mode: StudioMode) {
  if (mode === "ppf") studio.ppf.view = "overview";
  if (mode === "tint") studio.tint.view = "overview";
  resetOrbit();
}

/** Turn the car to a set angle round it, relative to the studio's own view (the wrap studio's text check). */
export function turnTo(az: number) {
  studio.orbit.az = az;
  studio.orbit.vAz = 0;
  studio.orbit.touched = performance.now();
  studio.version++;
}

export function resetOrbit() {
  studio.orbit.az = 0;
  studio.orbit.el = 0;
  studio.orbit.vAz = 0;
  studio.version++;
}

/** A turn by the buttons or the arrow keys. */
export function nudge(dAz: number, dEl = 0) {
  studio.orbit.az += dAz;
  studio.orbit.el = clampEl(studio.orbit.el + dEl);
  studio.orbit.vAz = 0;
  studio.orbit.touched = performance.now();
  studio.version++;
}

export function pickWrap(look: WrapLook) {
  studio.wrap.pick = look;
  studio.version++;
}

export function setVehicle(v: Vehicle | null) {
  studio.vehicle = v;
  studio.version++;
}

export function setSky(id: SkyId, color?: string) {
  studio.sky = { id, color: color ?? studio.sky.color };
  studio.version++;
}

export function setWrapText(text: WrapText) {
  studio.wrap.text = text;
  studio.version++;
}

const EL_MIN = -3;
const EL_MAX = 58;
/** The visitor's tilt is an offset on the view's own height; keep it from running away. */
const clampEl = (v: number) => Math.min(50, Math.max(-40, v));

/** Stacked layout (car on top, panel below) on phones and portrait tablets. */
export const stacked = () => window.matchMedia("(max-width: 1023px) and (max-aspect-ratio: 5/4), (max-width: 767px)").matches;

/** The camera pose a studio wants right now. */
export function studioPose(mode: StudioMode) {
  // The PPF studio always has the Range Rover; the others use views fitted to the car on screen.
  const views = mode !== "ppf" && studio.views ? studio.views : { tint: TINT_VIEWS, overview: OVERVIEW };
  const f =
    mode === "tint"
      ? views.tint[studio.tint.view === "overview" ? "full" : studio.tint.view]
      : mode === "ppf" && studio.ppf.view !== "overview"
        ? PARTS[studio.ppf.view].view
        : views.overview;
  const close = f.w < 2;
  const st = stacked();
  // Stacked screens are tall and narrow: give close-ups more room round the part, and let
  // the whole car fill a little more of the top half.
  const k = st ? (close ? 1.22 : 0.92) : 1;
  return {
    az: f.az + studio.orbit.az,
    el: Math.min(EL_MAX, Math.max(EL_MIN, f.el + studio.orbit.el)),
    w: f.w * k,
    h: f.h * k,
    tx: f.tx,
    ty: f.ty,
    tz: f.tz,
    // Desktop: the panel is on the left, so the car sits right of centre. Stacked: the panel
    // is the bottom half, so the car sits in the top half.
    sx: st ? 0 : mode === "wrap" ? 0.2 : close ? 0.19 : 0.17,
    // Stacked tint close-ups sit a little lower, leaving room above the glass for the shade tag.
    sy: st ? (mode === "tint" ? 0.18 : 0.24) : 0,
  };
}

/** Fling and the wrap studio's slow turntable. Called by the director each frame. */
export function stepOrbit(dt: number, reduced: boolean) {
  const o = studio.orbit;
  if (!o.dragging && o.vAz) {
    o.az += o.vAz * dt;
    o.vAz *= Math.exp(-dt * 3.2);
    if (Math.abs(o.vAz) < 1) o.vAz = 0;
  }
  const idle = performance.now() - o.touched > 4000;
  if (!reduced && studio.mode === "wrap" && studio.weight > 0.9 && idle && !o.dragging) o.az -= 6 * dt;
}

/** Pointer drags on a studio section turn the car. Returns the cleanup. */
export function bindDrag(el: HTMLElement, ignore: (t: Element) => boolean) {
  let id = -1;
  let lastX = 0;
  let lastY = 0;
  let lastT = 0;
  let v = 0;
  const down = (e: PointerEvent) => {
    if (e.button !== 0 || ignore(e.target as Element)) return;
    id = e.pointerId;
    lastX = e.clientX;
    lastY = e.clientY;
    lastT = performance.now();
    v = 0;
    studio.orbit.dragging = true;
    studio.orbit.vAz = 0;
    studio.orbit.touched = lastT;
    el.setPointerCapture?.(id);
    el.classList.add("is-dragging");
  };
  const move = (e: PointerEvent) => {
    if (e.pointerId !== id) return;
    const now = performance.now();
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    // Drag right and the car turns right with your hand, like spinning a model on a table.
    const k = 300 / Math.max(320, Math.min(window.innerWidth, 1200));
    const dAz = -dx * k;
    studio.orbit.az += dAz;
    // Touch only turns the car (vertical swipes scroll the page); a mouse can also tilt.
    if (e.pointerType === "mouse") studio.orbit.el = clampEl(studio.orbit.el + dy * 0.18);
    const dt = Math.max(1, now - lastT) / 1000;
    v = v * 0.6 + (dAz / dt) * 0.4;
    lastT = now;
    studio.orbit.touched = now;
    studio.version++;
  };
  const up = (e: PointerEvent) => {
    if (e.pointerId !== id) return;
    id = -1;
    studio.orbit.dragging = false;
    // Keep spinning on a flick, if the hand was still moving when it let go.
    const recent = performance.now() - lastT < 80;
    studio.orbit.vAz = recent ? Math.max(-720, Math.min(720, v)) : 0;
    studio.orbit.touched = performance.now();
    el.classList.remove("is-dragging");
  };
  el.addEventListener("pointerdown", down);
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerup", up);
  el.addEventListener("pointercancel", up);
  return () => {
    el.removeEventListener("pointerdown", down);
    el.removeEventListener("pointermove", move);
    el.removeEventListener("pointerup", up);
    el.removeEventListener("pointercancel", up);
  };
}
