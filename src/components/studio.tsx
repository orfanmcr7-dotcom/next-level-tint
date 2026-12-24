import { type CSSProperties, type KeyboardEvent, type ReactNode, useEffect, useMemo, useRef, useState } from "react";

import { CarStage } from "@/components/car-photo";
import { SkyPicker, VehiclePicker } from "@/components/vehicle-picker";
import { Words } from "@/components/words";
import { scrollToSection } from "@/lib/layout";
import { showPhoto } from "@/lib/car-photo-view";
import { fillQuoteVehicle } from "@/lib/vehicle";
import { studios, tintShades } from "@/content";
import { getDirector } from "@/three/director";
import {
  bindDrag,
  GLASS,
  NO_FILM,
  nudge,
  pickPart,
  pickWindow,
  pickWrap,
  setShade,
  setWrapText,
  studio,
  turnTo,
  viewWhole,
  type GlassId,
  type PartId,
  type StudioMode,
  type FilmLook,
  type TintWindow,
} from "@/three/studio";
import { prefersReducedMotion, supportsWebGL2 } from "@/three/support";
import { DESIGN, DESIGNS, TEXT_COLORS, TEXT_FONTS, TEXT_MAX, type Design, type TextColor, type TextFont } from "@/wrap-designs";
import {
  allFilms,
  BRAND,
  BRANDS,
  BY_ID,
  FAMILIES,
  filmName,
  FINISH_FILTERS,
  finishMatches,
  fullName,
  loadBrands,
  searchFilms,
  type BrandId,
  type Family,
  type FinishFilter,
  type WrapFilm,
} from "@/wrap-library";

/**
 * A section where the visitor drives the 3D car. While it fills the screen the camera is
 * theirs: drag (or swipe sideways) to turn the car, use the buttons, or pick something in
 * the panel. The scroll film picks up again above and below it.
 */
function Studio({
  id,
  mode,
  index,
  kicker,
  title,
  body,
  className = "",
  children,
}: {
  id: string;
  mode: StudioMode;
  index: number;
  kicker: string;
  title: string;
  body: string;
  className?: string;
  children: ReactNode;
}) {
  const section = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const [three] = useState(supportsWebGL2);
  const [touch] = useState(() => window.matchMedia("(pointer: coarse)").matches);
  const hud = studios.hud;

  useEffect(() => {
    const offStudio = getDirector().addStudio(section.current!, mode);
    const offDrag = three ? bindDrag(pin.current!, (t) => !!t.closest(".studio-panel, .studio-hud, .car-stage-frame")) : () => {};
    return () => {
      offStudio();
      offDrag();
    };
  }, [mode, three]);

  return (
    <section ref={section} id={id} data-studio={mode} className={`studio ${className}`} aria-labelledby={`${id}-title`}>
      <div ref={pin} className="studio-pin">
        <div className="studio-panel" data-fly="">
          <p className="chapter-kicker">
            <span>{String(index).padStart(2, "0")}</span>
            <span>{kicker}</span>
          </p>
          <h2 id={`${id}-title`} className="studio-title display">
            <Words text={title} />
          </h2>
          <p className="studio-body">{body}</p>
          {children}
        </div>
        {(mode === "tint" || mode === "wrap") && <CarStage />}
        {three && (
          <div className="studio-hud" role="group" aria-label="Turn the car">
            <button type="button" className="hud-btn" aria-label={hud.left} onClick={() => {
              showPhoto(false);
              nudge(35);
            }}>
              <Arrow dir="left" />
            </button>
            <span className="hud-hint" aria-hidden="true">
              {touch ? hud.hintTouch : hud.hint}
            </span>
            <button type="button" className="hud-btn" aria-label={hud.right} onClick={() => {
              showPhoto(false);
              nudge(-35);
            }}>
              <Arrow dir="right" />
            </button>
            <button type="button" className="hud-btn hud-whole" onClick={() => {
              showPhoto(false);
              viewWhole(mode);
            }}>
              {hud.whole}
            </button>
            <SkyPicker id={`${id}-sky`} />
          </div>
        )}
      </div>
    </section>
  );
}

function Arrow({ dir }: { dir: "left" | "right" }) {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
      <path
        d={dir === "left" ? "M12.5 4.5 7 10l5.5 5.5" : "M7.5 4.5 13 10l-5.5 5.5"}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Fill in the quote form below with what was picked here, then take the visitor to it. */
function requestQuote(service: string, note: string) {
  const box = document.querySelector<HTMLInputElement>(`#quote input[name="services"][value="${service}"]`);
  if (box) box.checked = true;
  fillQuoteVehicle();
  const notes = document.querySelector<HTMLTextAreaElement>("#q-notes");
  if (notes && !notes.value.includes(note)) notes.value = notes.value.trim() ? `${notes.value.trim()}\n${note}` : note;
  const quote = document.getElementById("quote");
  if (!quote) return;
  scrollToSection(quote, !prefersReducedMotion());
  window.setTimeout(() => (document.querySelector<HTMLInputElement>("#q-name") ?? quote).focus({ preventScroll: true }), prefersReducedMotion() ? 0 : 900);
}

/** Bring a chosen chip to the middle of a sideways-scrolling row on phones, without moving the page. */
function centerChip(row: HTMLElement | null, chip: HTMLElement | null | undefined) {
  if (!row || !chip || row.scrollWidth <= row.clientWidth) return;
  row.scrollTo({ left: chip.offsetLeft - row.clientWidth / 2 + chip.offsetWidth / 2, behavior: prefersReducedMotion() ? "auto" : "smooth" });
}

/* ------------------------------------------------------------------ Tint */

/** The film's look on a swatch: how much a bright scene behind the glass is darkened. */
const swatchShade = (vlt: number) => (1 - (vlt === NO_FILM ? 85 : vlt * 0.85) / 100).toFixed(3);

export function TintStudio() {
  const c = studios.tint;
  const [win, setWin] = useState<TintWindow>(studio.tint.win);
  const [vlts, setVlts] = useState<Record<GlassId, number>>(() => ({ ...studio.tint.vlt }));
  const [said, setSaid] = useState("");
  const [three] = useState(supportsWebGL2);
  const winRow = useRef<HTMLDivElement>(null);
  const shadeRow = useRef<HTMLDivElement>(null);
  const current = c.windows.find((w) => w.id === win)!;
  const short = (g: GlassId | TintWindow) => c.windows.find((w) => w.id === g)!.short;
  const sideAndBack = [vlts.front, vlts.rear, vlts.back];
  // "Full vehicle" shows one shade only when every window it covers has the same one.
  const shown: number | null = win === "full" ? (sideAndBack.every((v) => v === vlts.front) ? vlts.front : null) : vlts[win];
  const shade = shown === null || shown === NO_FILM ? null : tintShades.find((x) => x.vlt === shown)!;
  const label = (v: number) => (v === NO_FILM ? c.noFilm : `${v}%`);

  const chooseWindow = (id: TintWindow) => {
    setWin(id);
    pickWindow(id);
    showPhoto(false);
    setSaid(`${c.windows.find((w) => w.id === id)!.name}: ${label(id === "full" ? vlts.front : vlts[id])}.`);
    centerChip(winRow.current, winRow.current?.querySelector<HTMLElement>(`[data-win="${id}"]`));
  };
  const chooseShade = (v: number) => {
    setShade(v);
    showPhoto(false);
    setVlts({ ...studio.tint.vlt });
    setSaid(`${label(v)} on the ${current.short.toLowerCase()}.`);
    centerChip(shadeRow.current, shadeRow.current?.querySelector<HTMLElement>(`[data-vlt="${v}"]`));
  };
  const summary = GLASS.map((g) => `${short(g)} ${label(vlts[g])}`).join(", ");

  return (
    <Studio id={c.id} mode="tint" index={1} kicker={c.kicker} title={c.title} body={c.body} className="studio-tint">
      <VehiclePicker id="tint-car" />
      <fieldset className="mt-4 min-w-0">
        <legend className="studio-legend">{c.windowsLabel}</legend>
        <div ref={winRow} className="part-list window-list">
          {c.windows.map((w) => (
            <label key={w.id} className="part-opt" data-win={w.id}>
              <input type="radio" name="tint-window" value={w.id} checked={win === w.id} onChange={() => chooseWindow(w.id as TintWindow)} />
              <span>{w.name}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="mt-4 min-w-0">
        <legend className="studio-legend">{c.shadesLabel}</legend>
        <p className="shade-help">{c.vltHelp}</p>
        <div ref={shadeRow} className="shade-row">
          {[...tintShades.map((x) => x.vlt as number), NO_FILM].map((v) => (
            <label key={v} className="shade-opt" data-vlt={v}>
              <input type="radio" name="tint-shade" value={v} checked={shown === v} onChange={() => chooseShade(v)} />
              <span className="shade-glass" style={{ "--a": swatchShade(v) } as CSSProperties} aria-hidden="true" />
              <span>{label(v)}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="tint-now">
        <span className="readout tint-now-vlt">{shown === null ? c.mixed : label(shown)}</span>
        <span className="min-w-0">
          <span className="block font-semibold">
            {shown === null ? current.name : shade ? `${shade.name} · ${current.short}` : `${c.factory} · ${current.short}`}
          </span>
          <span className="block text-sm leading-snug text-muted">{shown === null ? c.mixedNote : shade ? shade.note : c.factoryNote}</span>
        </span>
      </div>
      <p className="tint-note">{win === "windshield" || win === "front" ? current.note : c.law}</p>
      <p className="tint-yours">
        <span className="text-faint">{c.yours}: </span>
        {summary}
      </p>
      {!three && <p className="mt-2 text-sm text-faint">{c.noWebgl}</p>}
      <div className="studio-actions">
        <button type="button" className="btn btn-accent" onClick={() => requestQuote("Window tint", `Window tint: ${summary}`)}>
          {c.quote}
        </button>
      </div>
      <p className="sr-only" aria-live="polite">
        {said}
      </p>
    </Studio>
  );
}

/* ------------------------------------------------------------------ PPF */

export function PpfStudio() {
  const c = studios.ppf;
  const [part, setPart] = useState<PartId>("front");
  const [said, setSaid] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const current = c.parts.find((p) => p.id === part)!;
  const [three] = useState(supportsWebGL2);

  useEffect(() => {
    studio.ppf.label = current.name;
  }, [current.name]);

  const choose = (id: PartId) => {
    setPart(id);
    pickPart(id);
    setSaid(`${c.parts.find((p) => p.id === id)!.name} selected.`);
    centerChip(list.current, list.current?.querySelector<HTMLElement>(`[data-part="${id}"]`));
  };

  return (
    <Studio id={c.id} mode="ppf" index={2} kicker={c.kicker} title={c.title} body={c.body}>
      <fieldset className="mt-5 min-w-0">
        <legend className="studio-legend">{c.partsLabel}</legend>
        <div ref={list} className="part-list">
          {c.parts.map((p) => (
            <label key={p.id} className="part-opt" data-part={p.id}>
              <input type="radio" name="ppf-part" value={p.id} checked={part === p.id} onChange={() => choose(p.id as PartId)} />
              <span>{p.name}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="part-now">
        <span className="part-now-dot" aria-hidden="true" />
        <span>
          <span className="block font-semibold">{current.name}</span>
          <span className="block text-sm leading-snug text-muted">{current.note}</span>
        </span>
      </div>
      {!three && <p className="mt-3 text-sm text-faint">{c.noWebgl}</p>}
      <div className="studio-actions">
        <button type="button" className="btn btn-accent" onClick={() => requestQuote("Paint protection film", `PPF coverage: ${current.name}`)}>
          {c.quote}
        </button>
      </div>
      <p className="sr-only" aria-live="polite">
        {said}
      </p>
    </Studio>
  );
}

/* ------------------------------------------------------------------ Wraps */

const FAV_KEY = "nlt-wrap-saved";

/** Saved films by id. Lists saved before brands came in hold bare 3M codes. */
function useSaved() {
  const [saved, setSaved] = useState<string[]>(() => {
    try {
      const v = JSON.parse(localStorage.getItem(FAV_KEY) ?? "[]");
      return Array.isArray(v) ? v.filter((c) => typeof c === "string").map((c: string) => (c.includes(":") ? c : `3m:${c}`)) : [];
    } catch {
      return [];
    }
  });
  const toggle = (id: string) =>
    setSaved((list) => {
      const next = list.includes(id) ? list.filter((c) => c !== id) : [...list, id];
      try {
        localStorage.setItem(FAV_KEY, JSON.stringify(next));
      } catch {
        // Private browsing can refuse storage; the list still works for this visit.
      }
      return next;
    });
  return [saved, toggle] as const;
}

/** Every film, 3M's at once and the other makers' as soon as they've loaded. */
function useFilms() {
  const [films, setFilms] = useState(allFilms);
  useEffect(() => {
    let on = true;
    loadBrands().then(
      () => on && setFilms(allFilms()),
      () => {},
    );
    return () => {
      on = false;
    };
  }, []);
  return films;
}

const lineKey = (f: WrapFilm) => f.line.toLowerCase().replace(" ", "-");
const swatchStyle = (f: WrapFilm) => ({ "--c": f.hex, "--f": f.flip ?? f.hex }) as CSSProperties;
const effectLabel: Record<WrapFilm["effect"], string> = {
  solid: "",
  metallic: "Metallic / pearl",
  flip: "Color flip",
  carbon: "Carbon fiber",
  brushed: "Brushed",
  sparkle: "Sparkle",
  matrix: "Textured",
  chrome: "Chrome",
};
const look = (f: WrapFilm): FilmLook => ({ code: f.id, hex: f.hex, flip: f.flip, effect: f.effect, line: f.line });
/** Rough lightness, for keeping a design's accent from vanishing into the base. */
const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
};

function Heart({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path
        d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 7.9 3.6 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.4 0 5.6 3.4 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2Z"
        fill={on ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

type WrapTab = "colors" | "designs" | "name";
const WRAP_TABS: WrapTab[] = ["colors", "designs", "name"];

export function WrapStudio() {
  const c = studios.wrap;
  const films = useFilms();
  // The scroll film ends on Deep Blue Metallic, so that's what's on the car on arrival.
  const [baseId, setBaseId] = useState("3m:G217");
  const [accentId, setAccentId] = useState("3m:G12");
  const [designId, setDesignId] = useState("solid");
  const [chosen, setChosen] = useState({ base: false, accent: false });
  const [target, setTarget] = useState<"base" | "accent">("base");
  // Nothing goes on the car until the visitor picks something, so the scroll film's color stays.
  const [touched, setTouched] = useState(false);
  const [tab, setTab] = useState<WrapTab>("colors");
  const [brand, setBrand] = useState<BrandId | "all">("3m");
  const [brandsOpen, setBrandsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [finish, setFinish] = useState<FinishFilter>("all");
  const [family, setFamily] = useState<Family | null>(null);
  const [onlySaved, setOnlySaved] = useState(false);
  const [saved, toggleSaved] = useSaved();
  const [text, setText] = useState("");
  const [font, setFont] = useState<TextFont>("sport");
  const [textColor, setTextColor] = useState<TextColor>("white");
  const [said, setSaid] = useState("");
  const [three] = useState(supportsWebGL2);
  const grid = useRef<HTMLUListElement>(null);
  const tabRow = useRef<HTMLDivElement>(null);

  const base = BY_ID.get(baseId)!;
  const accent = BY_ID.get(accentId)!;
  const design = DESIGN.get(designId)!;
  const hasAccent = design.shader > 0;
  const editing = hasAccent && target === "accent" ? accent : base;
  const isSaved = saved.includes(editing.id);
  const savedFilms = saved.filter((id) => BY_ID.has(id));
  const textHex = textColor === "accent" ? accent.hex : TEXT_COLORS.find((t) => t.id === textColor)!.hex;
  const fontCss = TEXT_FONTS.find((f) => f.id === font)!.css;
  const brandInfo = brand === "all" ? null : BRAND.get(brand)!;

  // Push every change onto the car once the visitor has started.
  useEffect(() => {
    if (!touched) return;
    pickWrap({ ...look(base), design: design.shader, accent: hasAccent ? look(accent) : undefined });
    showPhoto(false);
  }, [touched, base, accent, design, hasAccent]);
  useEffect(() => {
    setWrapText({ value: text.trim(), font: fontCss, color: textHex });
    if (text.trim()) showPhoto(false);
  }, [text, fontCss, textHex]);

  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const f of films) m.set(f.brand, (m.get(f.brand) ?? 0) + 1);
    return m;
  }, [films]);

  const { shown, alike, elsewhere } = useMemo(() => {
    const pool = brand === "all" ? films : films.filter((f) => f.brand === brand);
    const found = searchFilms(query, pool);
    const list = (found.films ?? pool).filter(
      (f) => finishMatches(f, finish) && (!family || f.families.includes(family)) && (!onlySaved || saved.includes(f.id)),
    );
    // Nothing in this brand: say how many other brands have.
    const elsewhere = !list.length && query && brand !== "all" ? (searchFilms(query, films).films?.length ?? 0) : 0;
    return { shown: list, alike: found.alike, elsewhere };
  }, [films, brand, query, finish, family, onlySaved, saved]);

  const choose = (f: WrapFilm) => {
    const which = hasAccent && target === "accent" ? "accent" : "base";
    if (which === "accent") setAccentId(f.id);
    else setBaseId(f.id);
    setChosen((v) => ({ ...v, [which]: true }));
    setTouched(true);
    setSaid(`${filmName(f)} ${which === "accent" ? "on the design" : "on the car"}.`);
  };

  const chooseDesign = (d: Design) => {
    setDesignId(d.id);
    setTouched(true);
    const b = chosen.base ? base : BY_ID.get(d.base)!;
    if (!chosen.base) setBaseId(d.base);
    if (!chosen.accent) {
      // The photo's accent, unless it would disappear into the visitor's own base color.
      let a = BY_ID.get(d.accent)!;
      if (Math.abs(lum(a.hex) - lum(b.hex)) < 0.12) a = BY_ID.get(lum(b.hex) > 0.5 ? "3m:G12" : "3m:G10")!;
      setAccentId(a.id);
    }
    if (!d.shader) setTarget("base");
    setSaid(`${d.name} on the car.`);
  };

  const editColor = (which: "base" | "accent") => {
    setTarget(which);
    setTab("colors");
  };

  const pickBrand = (b: BrandId | "all") => {
    setBrand(b);
    setBrandsOpen(false);
  };

  const clear = () => {
    setQuery("");
    setFinish("all");
    setFamily(null);
    setOnlySaved(false);
  };

  // Arrow keys move through the swatches; Enter or Space puts one on the car.
  const onGridKey = (e: KeyboardEvent<HTMLUListElement>) => {
    const keys = ["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp", "Home", "End"];
    if (!keys.includes(e.key)) return;
    const buttons = [...(grid.current?.querySelectorAll<HTMLButtonElement>("button") ?? [])];
    const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    const top = buttons[0].offsetTop;
    const cols = Math.max(1, buttons.filter((b) => b.offsetTop === top).length);
    const step: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols, Home: -i, End: buttons.length - 1 - i };
    const next = buttons[Math.min(buttons.length - 1, Math.max(0, i + step[e.key]))];
    e.preventDefault();
    next.focus();
  };
  const focusId = shown.some((f) => f.id === editing.id) ? editing.id : shown[0]?.id;

  // Tabs: arrow keys move between them, as in any tab list.
  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = WRAP_TABS.indexOf(tab);
    const step: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, Home: -i, End: WRAP_TABS.length - 1 - i };
    if (!(e.key in step)) return;
    e.preventDefault();
    const next = WRAP_TABS[(i + step[e.key] + WRAP_TABS.length) % WRAP_TABS.length];
    setTab(next);
    tabRow.current?.querySelector<HTMLButtonElement>(`[data-tab="${next}"]`)?.focus();
  };

  const quote = () => {
    const lines = [`Wrap film: ${fullName(base)}`];
    if (hasAccent) lines.push(`Design: ${design.name}, accent in ${fullName(accent)}`);
    if (text.trim()) lines.push(`Name on the doors: “${text.trim()}” (${TEXT_FONTS.find((f) => f.id === font)!.label}, ${TEXT_COLORS.find((t) => t.id === textColor)!.label.toLowerCase()})`);
    const others = savedFilms.filter((k) => k !== base.id && k !== accent.id).map((k) => fullName(BY_ID.get(k)!));
    if (others.length) lines.push(`Also saved: ${others.join("; ")}`);
    requestQuote("Vinyl wrap", lines.join("\n"));
  };

  const tabLabel: Record<WrapTab, string> = { colors: c.tabs.colors, designs: c.tabs.designs, name: c.tabs.name };

  return (
    <Studio id={c.id} mode="wrap" index={3} kicker={c.kicker} title={c.title} body={c.body} className="studio-wrap">
      <VehiclePicker id="wrap-car" />
      <div className="wrap-now">
        <span className="wrap-now-chips" aria-hidden="true">
          <span className="wswatch wrap-now-swatch" data-effect={base.effect} data-line={lineKey(base)} style={swatchStyle(base)} />
          {hasAccent && <span className="wswatch wrap-now-accent" data-effect={accent.effect} data-line={lineKey(accent)} style={swatchStyle(accent)} />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm text-faint">{[BRAND.get(base.brand)!.name, effectLabel[base.effect], base.code !== base.name && base.code].filter(Boolean).join(" · ")}</span>
          <span className="display block truncate text-xl font-bold tracking-[-0.02em]">{filmName(base)}</span>
          {(hasAccent || text.trim()) && (
            <span className="block truncate text-sm text-muted">
              {[hasAccent && `${design.name} in ${filmName(accent)}`, text.trim() && `“${text.trim()}” on the doors`].filter(Boolean).join(" · ")}
            </span>
          )}
        </span>
        <button
          type="button"
          className={`heart-btn ${isSaved ? "is-on" : ""}`}
          aria-pressed={isSaved}
          aria-label={isSaved ? `Remove ${filmName(editing)} from saved colors` : `Save ${filmName(editing)}`}
          title={isSaved ? "Saved" : "Save this color"}
          onClick={() => toggleSaved(editing.id)}
        >
          <Heart on={isSaved} />
        </button>
      </div>
      {(base.estimated || (hasAccent && accent.estimated)) && <p className="wrap-est">{c.estimated}</p>}

      <div ref={tabRow} className="wrap-tabs" role="tablist" aria-label={c.tabsLabel} onKeyDown={onTabKey}>
        {WRAP_TABS.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            id={`wrap-tab-${t}`}
            data-tab={t}
            aria-selected={tab === t}
            aria-controls={`wrap-panel-${t}`}
            tabIndex={tab === t ? 0 : -1}
            className="wrap-tab"
            onClick={() => setTab(t)}
          >
            {tabLabel[t]}
          </button>
        ))}
      </div>

      {tab === "colors" && (
        <div className="wrap-panel" role="tabpanel" id="wrap-panel-colors" aria-labelledby="wrap-tab-colors">
          {hasAccent && (
            <div className="wrap-target" role="group" aria-label={c.targetLabel}>
              {(["base", "accent"] as const).map((k) => {
                const f = k === "base" ? base : accent;
                return (
                  <button key={k} type="button" className="wrap-target-btn" aria-pressed={target === k} onClick={() => setTarget(k)}>
                    <span className="wswatch" data-effect={f.effect} data-line={lineKey(f)} style={swatchStyle(f)} aria-hidden="true" />
                    <span className="min-w-0">
                      <span className="block text-xs text-faint">{k === "base" ? c.baseLabel : c.accentLabel}</span>
                      <span className="block truncate text-sm font-semibold">{filmName(f)}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          <button type="button" className="brand-btn" aria-expanded={brandsOpen} aria-controls="wrap-brands" onClick={() => setBrandsOpen((v) => !v)}>
            <span className="text-faint">{c.brandLabel}</span>
            <span className="min-w-0 flex-1 truncate font-semibold">{brandInfo ? [brandInfo.name, brandInfo.film].filter(Boolean).join(" · ") : c.allBrands}</span>
            <span className="tabular-nums text-faint">{brandInfo ? (counts.get(brandInfo.id) ?? "…") : films.length}</span>
            <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" className="brand-caret">
              <path d="M5 7.5 10 12.5 15 7.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          {brandsOpen ? (
            <ul id="wrap-brands" className="brand-grid" aria-label={c.brandLabel}>
              {[null, ...BRANDS].map((b) => {
                const id = b?.id ?? "all";
                const n = b ? counts.get(b.id) : films.length;
                return (
                  <li key={id}>
                    <button type="button" className="brand-tile" data-brand={id} aria-pressed={brand === id} onClick={() => pickBrand(id)}>
                      <span className="brand-tile-name">{b?.name ?? c.allBrands}</span>
                      <span className="brand-tile-film">{b ? b.film || c.brandRange : c.everyBrand}</span>
                      <span className="brand-tile-count tabular-nums">{n ? `${n} ${n === 1 ? "film" : "films"}` : c.loading}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <>
              <div className="wrap-tools">
                <label className="sr-only" htmlFor="wrap-search">
                  {c.search}
                </label>
                <input
                  id="wrap-search"
                  className="studio-search"
                  type="search"
                  value={query}
                  placeholder={c.searchHint}
                  autoComplete="off"
                  spellCheck={false}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <div className="chip-row" role="group" aria-label={c.finishLabel}>
                  {FINISH_FILTERS.map((f) => (
                    <button key={f.id} type="button" className="fchip" aria-pressed={finish === f.id} onClick={() => setFinish(f.id)}>
                      {f.label}
                    </button>
                  ))}
                  <button type="button" className="fchip fchip-saved" aria-pressed={onlySaved} onClick={() => setOnlySaved((v) => !v)}>
                    <Heart on={onlySaved} />
                    {c.saved} {savedFilms.length > 0 && <span className="tabular-nums">({savedFilms.length})</span>}
                  </button>
                </div>
                <div className="dot-row" role="group" aria-label={c.familyLabel}>
                  {FAMILIES.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      className="fdot"
                      aria-pressed={family === f.id}
                      aria-label={f.label}
                      title={f.label}
                      style={{ background: f.dot }}
                      onClick={() => setFamily((v) => (v === f.id ? null : f.id))}
                    />
                  ))}
                </div>
              </div>

              <p className="wrap-count" aria-live="polite">
                {alike ? (
                  <>No maker calls a color “{alike}”. Closest 3M shades:</>
                ) : (
                  <>
                    {shown.length} {shown.length === 1 ? "film" : "films"}
                  </>
                )}
                {(query || finish !== "all" || family || onlySaved) && (
                  <button type="button" className="wrap-clear" onClick={clear}>
                    Clear
                  </button>
                )}
              </p>

              {shown.length ? (
                <ul ref={grid} className="wrap-grid" aria-label={c.gridLabel} onKeyDown={onGridKey}>
                  {shown.map((f) => {
                    const label = `${BRAND.get(f.brand)!.name} ${filmName(f)}${f.code && f.code !== f.name ? `, ${f.code}` : ""}`;
                    return (
                      <li key={f.id}>
                        <button
                          type="button"
                          className="wswatch"
                          data-effect={f.effect}
                          data-line={lineKey(f)}
                          data-id={f.id}
                          style={swatchStyle(f)}
                          aria-pressed={f.id === editing.id}
                          aria-label={`${label}${saved.includes(f.id) ? ", saved" : ""}`}
                          title={label.replace(", ", " · ")}
                          tabIndex={f.id === focusId ? 0 : -1}
                          onClick={() => choose(f)}
                        >
                          {saved.includes(f.id) && (
                            <span className="wswatch-saved" aria-hidden="true">
                              <Heart on />
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="wrap-empty">
                  <p>
                    {onlySaved && !savedFilms.length
                      ? "Tap the heart on a color to save it here."
                      : brandInfo && query
                        ? `No ${brandInfo.name} film matches “${query.trim()}”.`
                        : "No films match. Try a color, a finish or a code like G12."}
                  </p>
                  {elsewhere > 0 && (
                    <button type="button" className="wrap-clear" onClick={() => setBrand("all")}>
                      See {elsewhere} from other brands
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {tab === "designs" && (
        <div className="wrap-panel" role="tabpanel" id="wrap-panel-designs" aria-labelledby="wrap-tab-designs">
          {hasAccent && (
            <div className="design-colors">
              {(["base", "accent"] as const).map((k) => {
                const f = k === "base" ? base : accent;
                return (
                  <button key={k} type="button" className="wrap-target-btn" onClick={() => editColor(k)}>
                    <span className="wswatch" data-effect={f.effect} data-line={lineKey(f)} style={swatchStyle(f)} aria-hidden="true" />
                    <span className="min-w-0">
                      <span className="block text-xs text-faint">{k === "base" ? c.baseLabel : c.accentLabel}</span>
                      <span className="block truncate text-sm font-semibold">{filmName(f)}</span>
                    </span>
                    <span className="wrap-change">{c.change}</span>
                  </button>
                );
              })}
            </div>
          )}
          <ul className="design-grid" aria-label={c.designsLabel}>
            {DESIGNS.map((d) => {
              const showB = BY_ID.get(d.base)!;
              const showA = BY_ID.get(d.accent)!;
              return (
                <li key={d.id}>
                  <button type="button" className="dcard" aria-pressed={designId === d.id} data-design={d.id} onClick={() => chooseDesign(d)}>
                    <span className="dcard-img">
                      <img src={`wraps/${d.id}.webp`} alt="" width={480} height={300} loading="lazy" decoding="async" />
                      <span className="dcard-tag">{d.tag}</span>
                      {designId === d.id && <span className="dcard-on">{c.onCar}</span>}
                    </span>
                    <span className="dcard-name">{d.name}</span>
                    <span className="dcard-blurb">{d.blurb}</span>
                    <span className="dcard-shown">
                      <span className="dcard-dot" style={{ background: showB.hex }} aria-hidden="true" />
                      {d.shader > 0 && <span className="dcard-dot" style={{ background: showA.hex }} aria-hidden="true" />}
                      <span className="truncate">
                        {c.shownIn} {d.shader > 0 ? `${filmName(showB)} + ${filmName(showA)}` : filmName(showB)}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="wrap-fine">{c.designNote}</p>
        </div>
      )}

      {tab === "name" && (
        <div className="wrap-panel" role="tabpanel" id="wrap-panel-name" aria-labelledby="wrap-tab-name">
          <label className="studio-legend mt-1 block" htmlFor="wrap-text">
            {c.nameLabel}
          </label>
          <input
            id="wrap-text"
            className="studio-search"
            type="text"
            value={text}
            maxLength={TEXT_MAX}
            placeholder={c.namePlaceholder}
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => {
              // Plain characters only: no line breaks or control codes on a car door.
              setText(e.target.value.replace(/[\p{Cc}\p{Cf}]/gu, "").slice(0, TEXT_MAX));
              setTouched(true);
            }}
          />
          <p className="wrap-fine tabular-nums">
            {text.length}/{TEXT_MAX} · {c.nameWhere}
          </p>
          <p className="studio-legend mt-4">{c.fontLabel}</p>
          <div className="chip-row" role="group" aria-label={c.fontLabel}>
            {TEXT_FONTS.map((f) => (
              <button key={f.id} type="button" className="fchip font-chip" aria-pressed={font === f.id} style={f.sample} onClick={() => setFont(f.id)}>
                {f.label}
              </button>
            ))}
          </div>
          <p className="studio-legend mt-4">{c.textColorLabel}</p>
          <div className="chip-row" role="group" aria-label={c.textColorLabel}>
            {TEXT_COLORS.map((t) => (
              <button key={t.id} type="button" className="fchip" aria-pressed={textColor === t.id} onClick={() => setTextColor(t.id)}>
                <span className="dcard-dot" style={{ background: t.id === "accent" ? accent.hex : t.hex }} aria-hidden="true" />
                {t.label}
              </button>
            ))}
          </div>
          {three && (
            <button type="button" className="btn btn-ghost mt-4" onClick={() => {
              showPhoto(false);
              turnTo(52);
            }} disabled={!text.trim()}>
              {c.nameSee}
            </button>
          )}
        </div>
      )}

      {!three && <p className="mt-2 text-xs text-faint">{c.noWebgl}</p>}
      <div className="studio-actions">
        <button type="button" className="btn btn-accent" onClick={quote}>
          {c.quote}
        </button>
        <p className="studio-note">{c.note}</p>
      </div>
      <p className="sr-only" aria-live="polite">
        {said}
      </p>
    </Studio>
  );
}
