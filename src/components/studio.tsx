import { type CSSProperties, type KeyboardEvent, type ReactNode, useEffect, useMemo, useRef, useState } from "react";

import { Words } from "@/components/words";
import { scrollToSection } from "@/lib/layout";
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
  studio,
  viewWhole,
  type GlassId,
  type PartId,
  type StudioMode,
  type TintWindow,
} from "@/three/studio";
import { prefersReducedMotion, supportsWebGL2 } from "@/three/support";
import { BY_CODE, FAMILIES, FINISH_FILTERS, filmName, finishMatches, LIBRARY, searchFilms, type Family, type FinishFilter, type WrapFilm } from "@/wrap-library";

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
    const offDrag = three ? bindDrag(pin.current!, (t) => !!t.closest(".studio-panel, .studio-hud")) : () => {};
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
        {three && (
          <div className="studio-hud" role="group" aria-label="Turn the car">
            <button type="button" className="hud-btn" aria-label={hud.left} onClick={() => nudge(35)}>
              <Arrow dir="left" />
            </button>
            <span className="hud-hint" aria-hidden="true">
              {touch ? hud.hintTouch : hud.hint}
            </span>
            <button type="button" className="hud-btn" aria-label={hud.right} onClick={() => nudge(-35)}>
              <Arrow dir="right" />
            </button>
            <button type="button" className="hud-btn hud-whole" onClick={() => viewWhole(mode)}>
              {hud.whole}
            </button>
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
    setSaid(`${c.windows.find((w) => w.id === id)!.name}: ${label(id === "full" ? vlts.front : vlts[id])}.`);
    centerChip(winRow.current, winRow.current?.querySelector<HTMLElement>(`[data-win="${id}"]`));
  };
  const chooseShade = (v: number) => {
    setShade(v);
    setVlts({ ...studio.tint.vlt });
    setSaid(`${label(v)} on the ${current.short.toLowerCase()}.`);
    centerChip(shadeRow.current, shadeRow.current?.querySelector<HTMLElement>(`[data-vlt="${v}"]`));
  };
  const summary = GLASS.map((g) => `${short(g)} ${label(vlts[g])}`).join(", ");

  return (
    <Studio id={c.id} mode="tint" index={1} kicker={c.kicker} title={c.title} body={c.body} className="studio-tint">
      <fieldset className="mt-5 min-w-0">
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

function useSaved() {
  const [saved, setSaved] = useState<string[]>(() => {
    try {
      const v = JSON.parse(localStorage.getItem(FAV_KEY) ?? "[]");
      return Array.isArray(v) ? v.filter((c) => typeof c === "string" && BY_CODE.has(c)) : [];
    } catch {
      return [];
    }
  });
  const toggle = (code: string) =>
    setSaved((list) => {
      const next = list.includes(code) ? list.filter((c) => c !== code) : [...list, code];
      try {
        localStorage.setItem(FAV_KEY, JSON.stringify(next));
      } catch {
        // Private browsing can refuse storage; the list still works for this visit.
      }
      return next;
    });
  return [saved, toggle] as const;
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

export function WrapStudio() {
  const c = studios.wrap;
  // The scroll film ends on Deep Blue Metallic, so that's what's on the car on arrival.
  const [code, setCode] = useState("G217");
  const [query, setQuery] = useState("");
  const [finish, setFinish] = useState<FinishFilter>("all");
  const [family, setFamily] = useState<Family | null>(null);
  const [onlySaved, setOnlySaved] = useState(false);
  const [saved, toggleSaved] = useSaved();
  const [said, setSaid] = useState("");
  const [three] = useState(supportsWebGL2);
  const grid = useRef<HTMLUListElement>(null);
  const film = BY_CODE.get(code)!;
  const isSaved = saved.includes(code);

  const { shown, alike } = useMemo(() => {
    const found = searchFilms(query);
    const pool = found.codes ? found.codes.map((k) => BY_CODE.get(k)!) : LIBRARY;
    const list = pool.filter((f) => finishMatches(f, finish) && (!family || f.families.includes(family)) && (!onlySaved || saved.includes(f.code)));
    return { shown: list, alike: found.alike };
  }, [query, finish, family, onlySaved, saved]);

  const choose = (f: WrapFilm) => {
    setCode(f.code);
    pickWrap({ code: f.code, hex: f.hex, flip: f.flip, effect: f.effect, line: f.line });
    setSaid(`${filmName(f)} on the car.`);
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
  const focusCode = shown.some((f) => f.code === code) ? code : shown[0]?.code;

  const quote = () => {
    const others = saved.filter((k) => k !== code).map((k) => `${filmName(BY_CODE.get(k)!)} (${k})`);
    requestQuote("Vinyl wrap", `Wrap color: 3M 2080 ${filmName(film)} (${film.code})${others.length ? `\nAlso saved: ${others.join(", ")}` : ""}`);
  };

  return (
    <Studio id={c.id} mode="wrap" index={3} kicker={c.kicker} title={c.title} body={c.body} className="studio-wrap">
      <div className="wrap-now">
        <span className="wswatch wrap-now-swatch" data-effect={film.effect} data-line={lineKey(film)} style={swatchStyle(film)} aria-hidden="true" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm text-faint">
            {[film.line === "Texture" ? "Texture" : film.line, effectLabel[film.effect], film.code].filter(Boolean).join(" · ")}
          </span>
          <span className="display block truncate text-xl font-bold tracking-[-0.02em]">{film.name}</span>
        </span>
        <button
          type="button"
          className={`heart-btn ${isSaved ? "is-on" : ""}`}
          aria-pressed={isSaved}
          aria-label={isSaved ? `Remove ${filmName(film)} from saved colors` : `Save ${filmName(film)}`}
          title={isSaved ? "Saved" : "Save this color"}
          onClick={() => toggleSaved(code)}
        >
          <Heart on={isSaved} />
        </button>
      </div>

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
            {c.saved} {saved.length > 0 && <span className="tabular-nums">({saved.length})</span>}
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
          <>
            No 3M color is called “{alike}”. Closest shades:
          </>
        ) : (
          <>
            {shown.length} {shown.length === 1 ? "color" : "colors"}
          </>
        )}
        {(query || finish !== "all" || family || onlySaved) && (
          <button type="button" className="wrap-clear" onClick={clear}>
            Clear
          </button>
        )}
      </p>

      {shown.length ? (
        <ul ref={grid} className="wrap-grid" aria-label="3M 2080 colors" onKeyDown={onGridKey}>
          {shown.map((f) => (
            <li key={f.code}>
              <button
                type="button"
                className="wswatch"
                data-effect={f.effect}
                data-line={lineKey(f)}
                style={swatchStyle(f)}
                aria-pressed={f.code === code}
                aria-label={`${filmName(f)}, ${f.code}${saved.includes(f.code) ? ", saved" : ""}`}
                title={`${filmName(f)} · ${f.code}`}
                tabIndex={f.code === focusCode ? 0 : -1}
                onClick={() => choose(f)}
              >
                {saved.includes(f.code) && (
                  <span className="wswatch-saved" aria-hidden="true">
                    <Heart on />
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="wrap-empty">
          {onlySaved && !saved.length ? "Tap the heart on a color to save it here." : "No colors match. Try a color, a finish or a code like G12."}
        </p>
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
