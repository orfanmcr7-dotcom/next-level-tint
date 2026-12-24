import { type CSSProperties, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

import { studios } from "@/content";
import { bodyFor, getCarLoad, onCarLoad, RANGE_ROVER, setSky, setVehicle, SKIES, studio, type SkyId, type Vehicle } from "@/three/studio";

/* ------------------------------------------------------------------ the visitor's car */

const CAR_KEY = "nlt-vehicle";
const SKY_KEY = "nlt-sky";
const FIRST_YEAR = 2000;
const LAST_YEAR = 2026;
const YEARS = Array.from({ length: LAST_YEAR - FIRST_YEAR + 1 }, (_, i) => LAST_YEAR - i);

type Model = { name: string; body: string; spans: [number, number][] };
type Catalog = { makes: string[]; models: Map<string, Model[]> };

/** The vehicle list is its own chunk, fetched once the first picker shows. */
let catalog: Promise<Catalog> | null = null;
function loadCatalog() {
  catalog ??= import("@/vehicles").then(({ VPIC }) => {
    const models = new Map<string, Model[]>();
    for (const [make, list] of VPIC) {
      models.set(
        make,
        list.split(";").map((entry) => {
          const [name, body, years] = entry.split("|");
          const spans = years.split(",").map((r) => {
            const [a, b = a] = r.split("-").map(Number);
            return [FIRST_YEAR + a, FIRST_YEAR + b] as [number, number];
          });
          return { name, body, spans };
        }),
      );
    }
    return { makes: VPIC.map(([m]) => m), models };
  });
  return catalog;
}
const madeIn = (m: Model, year: number) => m.spans.some(([a, b]) => year >= a && year <= b);

/** Year, make and model as chosen so far, shared by the tint and wrap studios and kept between visits. */
type Draft = { year: number | null; make: string | null; model: string | null };
let draft: Draft = { year: null, make: null, model: null };
const listeners = new Set<() => void>();
function setDraft(next: Draft, vehicle?: Vehicle | null) {
  draft = next;
  if (vehicle !== undefined) {
    setVehicle(vehicle);
    try {
      if (vehicle) localStorage.setItem(CAR_KEY, JSON.stringify(vehicle));
      else localStorage.removeItem(CAR_KEY);
    } catch {
      // Private browsing can refuse storage; the pick still works for this visit.
    }
  }
  for (const l of listeners) l();
}
try {
  const v = JSON.parse(localStorage.getItem(CAR_KEY) ?? "null") as Vehicle | null;
  if (v && typeof v.year === "number" && typeof v.make === "string" && typeof v.model === "string" && typeof v.body === "string") {
    draft = { year: v.year, make: v.make, model: v.model };
    setVehicle(v);
  }
} catch {
  // Nothing saved, or something unreadable: start fresh.
}
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const useDraft = () => useSyncExternalStore(subscribe, () => draft);

export function VehiclePicker({ id }: { id: string }) {
  const c = studios.vehicle;
  const d = useDraft();
  const load = useSyncExternalStore(onCarLoad, getCarLoad);
  const [cat, setCat] = useState<Catalog | null>(null);
  useEffect(() => {
    let on = true;
    loadCatalog().then(
      (x) => on && setCat(x),
      () => {},
    );
    return () => {
      on = false;
    };
  }, []);

  const makes = useMemo(() => (cat && d.year ? cat.makes.filter((m) => cat.models.get(m)!.some((x) => madeIn(x, d.year!))) : []), [cat, d.year]);
  const models = useMemo(() => (cat && d.year && d.make ? (cat.models.get(d.make) ?? []).filter((x) => madeIn(x, d.year!)) : []), [cat, d.year, d.make]);
  const v = studio.vehicle;
  const chosen = v && d.model === v.model && d.make === v.make && d.year === v.year ? v : null;

  const pickYear = (year: number | null) => {
    if (!year) return setDraft({ year: null, make: null, model: null }, null);
    // Keep the make and model when they were made that year too.
    const keepMake = d.make && cat?.models.get(d.make)?.some((x) => madeIn(x, year)) ? d.make : null;
    const keepModel = keepMake && d.model ? cat?.models.get(keepMake)?.find((x) => x.name === d.model && madeIn(x, year)) : undefined;
    setDraft({ year, make: keepMake, model: keepModel ? keepModel.name : null }, keepModel ? { year, make: keepMake!, model: keepModel.name, body: keepModel.body } : null);
  };
  const pickMake = (make: string | null) => setDraft({ year: d.year, make, model: null }, null);
  const pickModel = (name: string | null) => {
    const m = models.find((x) => x.name === name);
    setDraft({ ...d, model: m ? m.name : null }, m && d.year && d.make ? { year: d.year, make: d.make, model: m.name, body: m.body } : null);
  };

  // Say which 3D car is on screen, and how close it is to theirs.
  const yours = chosen ? bodyFor(chosen) : null;
  let note = cat ? c.help : c.loading;
  if (chosen && yours) {
    const state = load?.id === yours.car.id ? load.state : null;
    const said = c.fit[yours.fit]
      .replace("{name}", yours.car.name)
      .replace("{year}", String(chosen.year))
      .replace(/\{make\}/g, chosen.make)
      .replace("{model}", chosen.model)
      .replace("{body}", c.bodies[chosen.body] ?? "a car");
    note = state === "failed" ? c.failedCar : `${said} ${c.exactFilm}${state === "loading" ? ` ${c.loadingCar}` : ""}`;
  }

  return (
    <fieldset className="car-pick min-w-0">
      <legend className="studio-legend">{c.label}</legend>
      <div className="car-selects">
        <label className="sr-only" htmlFor={`${id}-year`}>
          {c.year}
        </label>
        <select id={`${id}-year`} className="car-select" value={d.year ?? ""} onChange={(e) => pickYear(e.target.value ? Number(e.target.value) : null)}>
          <option value="">{c.year}</option>
          {YEARS.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
        <label className="sr-only" htmlFor={`${id}-make`}>
          {c.make}
        </label>
        <select id={`${id}-make`} className="car-select" value={d.make ?? ""} disabled={!d.year || !cat} onChange={(e) => pickMake(e.target.value || null)}>
          <option value="">{c.make}</option>
          {makes.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
        <label className="sr-only" htmlFor={`${id}-model`}>
          {c.model}
        </label>
        <select id={`${id}-model`} className="car-select" value={d.model ?? ""} disabled={!d.make} onChange={(e) => pickModel(e.target.value || null)}>
          <option value="">{c.model}</option>
          {models.map((m) => (
            <option key={m.name} value={m.name}>
              {m.name}
            </option>
          ))}
        </select>
      </div>
      <p className="car-note" aria-live="polite">
        {note}
        {chosen && (
          <>
            {" "}
            <button type="button" className="wrap-clear" onClick={() => setDraft({ year: null, make: null, model: null }, null)}>
              {yours?.car.id === RANGE_ROVER ? c.clearSame : c.clear}
            </button>
          </>
        )}
      </p>
    </fieldset>
  );
}

/* ------------------------------------------------------------------ the backdrop */

try {
  const s = JSON.parse(localStorage.getItem(SKY_KEY) ?? "null") as { id: SkyId; color: string } | null;
  if (s && (SKIES as readonly string[]).includes(s.id) && /^#[0-9a-f]{6}$/i.test(s.color)) setSky(s.id, s.color);
} catch {
  // Nothing saved yet.
}
let skyNow = { ...studio.sky };
const skyListeners = new Set<() => void>();
function chooseSky(id: SkyId, color?: string) {
  setSky(id, color);
  skyNow = { ...studio.sky };
  try {
    localStorage.setItem(SKY_KEY, JSON.stringify(skyNow));
  } catch {
    // Storage refused: the pick lasts this visit.
  }
  for (const l of skyListeners) l();
}
const useSky = () =>
  useSyncExternalStore(
    (l) => {
      skyListeners.add(l);
      return () => skyListeners.delete(l);
    },
    () => skyNow,
  );

/** A swatch for each backdrop, drawn in CSS. */
const skyStyle = (color: string) => ({ "--sky": color }) as CSSProperties;

export function SkyPicker({ id }: { id: string }) {
  const c = studios.sky;
  const sky = useSky();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const name = c.options.find((o) => o.id === sky.id)?.name ?? "";

  // Close on a click elsewhere or on Escape.
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: globalThis.KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <div ref={box} className="sky-pick">
      <button
        type="button"
        className="hud-btn sky-btn"
        aria-expanded={open}
        aria-controls={`${id}-skies`}
        aria-label={`${c.label}: ${name}`}
        title={`${c.label}: ${name}`}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="sky-dot" data-sky={sky.id} style={skyStyle(sky.color)} aria-hidden="true" />
      </button>
      {open && (
        <div id={`${id}-skies`} className="sky-pop" role="group" aria-label={c.label}>
          <p className="studio-legend">{c.label}</p>
          <div className="sky-list">
            {c.options.map((o) =>
              o.id === "custom" ? (
                <label key={o.id} className="sky-opt" data-on={sky.id === "custom" || undefined} onClick={() => sky.id !== "custom" && chooseSky("custom")}>
                  <span className="sky-dot" data-sky="custom" style={skyStyle(sky.color)} aria-hidden="true" />
                  <span>{o.name}</span>
                  <input
                    type="color"
                    className="sky-color"
                    value={sky.color}
                    aria-label={o.name}
                    onInput={(e) => chooseSky("custom", (e.target as HTMLInputElement).value)}
                    onChange={(e) => chooseSky("custom", e.target.value)}
                  />
                </label>
              ) : (
                <button key={o.id} type="button" className="sky-opt" aria-pressed={sky.id === o.id} onClick={() => chooseSky(o.id as SkyId)}>
                  <span className="sky-dot" data-sky={o.id} style={skyStyle(sky.color)} aria-hidden="true" />
                  <span>{o.name}</span>
                </button>
              ),
            )}
          </div>
        </div>
      )}
    </div>
  );
}
