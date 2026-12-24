import { useEffect, useRef } from "react";

import { chapters, studios, tintShades } from "@/content";
import { getDirector } from "@/three/director";
import type { LabelPoint } from "@/three/scene";
import { studio } from "@/three/studio";
import { supportsWebGL2 } from "@/three/support";

const LABELS = Object.entries(chapters.ppf.labels);
const TINT = studios.tint;
const shadeName = (vlt: number) => tintShades.find((x) => x.vlt === vlt)?.name ?? "";
const MODEL = "car3d/car.glb";
const POSTER = "car3d/poster.webp";


/**
 * The 3D scene behind the whole page. The scroll director runs from the start (it
 * also drives the chapter captions); Three.js and the car load after first paint.
 */
export function Cinema() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const pins = useRef<(HTMLDivElement | null)[]>([]);
  const partPin = useRef<HTMLDivElement>(null);
  const tintTag = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    const director = getDirector();
    const phone = window.matchMedia("(max-width: 767px)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const offOverlay = director.subscribe((s) => {
      scrim.current!.style.opacity = s.dim.toFixed(3);
    });
    // PPF labels follow the panels they name, straight from the frame just drawn.
    const placeLabels = (points: Record<string, LabelPoint>) => {
      const s = director.state;
      const show = Math.min(1, Math.max(0, (s.film - 0.45) * 2.5)) * (1 - s.dim);
      LABELS.forEach(([key], i) => {
        const pin = pins.current[i];
        const p = points[key];
        if (!pin) return;
        const onScreen = p && p.x > 8 && p.x < window.innerWidth - 110 && p.y > 70 && p.y < window.innerHeight - 20;
        const o = p?.front && onScreen ? show : 0;
        pin.style.opacity = o.toFixed(3);
        if (p && o > 0) pin.style.transform = `translate3d(${(p.x - 4.5).toFixed(1)}px, ${(p.y - 14).toFixed(1)}px, 0)`;
      });

      // The PPF studio's pick: one pin on the part, kept clear of the studio's panel.
      const pin = partPin.current!;
      const p = points.part;
      const show2 = s.studioMode === "ppf" ? Math.min(1, Math.max(0, (s.studioW - 0.7) / 0.3)) : 0;
      let ok = false;
      if (p && show2 > 0) {
        const panel = document.querySelector<HTMLElement>('[data-studio="ppf"] .studio-panel')?.getBoundingClientRect();
        const hud = document.querySelector<HTMLElement>('[data-studio="ppf"] .studio-hud')?.getBoundingClientRect();
        const below = panel && panel.top > window.innerHeight * 0.3 ? panel.top : window.innerHeight;
        const left = panel && panel.top <= window.innerHeight * 0.3 ? panel.right : 0;
        const top = hud && hud.top < window.innerHeight * 0.3 ? hud.bottom : 70;
        ok = p.front && p.x > left + 12 && p.x < window.innerWidth - 150 && p.y > top + 16 && p.y < below - 18;
      }
      const o2 = ok ? show2 : 0;
      pin.style.opacity = o2.toFixed(3);
      if (p && o2 > 0) {
        pin.style.transform = `translate3d(${(p.x - 4.5).toFixed(1)}px, ${(p.y - 14).toFixed(1)}px, 0)`;
        const span = pin.firstElementChild!;
        if (span.textContent !== studio.ppf.label) span.textContent = studio.ppf.label;
      }

      // The window film tag: beside the glass in the tint chapter's close-ups and in the tint studio.
      const tag = tintTag.current!;
      const t = points.tint;
      const inStudio = s.studioMode === "tint";
      const show3 = inStudio ? Math.min(1, Math.max(0, (s.studioW - 0.7) / 0.3)) : Math.min(1, Math.max(0, s.glass * 1.4 - 0.4)) * (1 - s.dim);
      let ok3 = false;
      if (t && show3 > 0) {
        const panel = document.querySelector<HTMLElement>(inStudio ? '[data-studio="tint"] .studio-panel' : "#tint .chapter-copy")?.getBoundingClientRect();
        const side = panel && panel.top <= window.innerHeight * 0.3 && panel.right < window.innerWidth * 0.6;
        const left = side ? panel.right : 0;
        const below = panel && !side && panel.top > window.innerHeight * 0.25 ? panel.top : window.innerHeight;
        ok3 = t.front && t.x > left + 70 && t.x < window.innerWidth - 70 && t.y > 90 && t.y < below - 10;
        // Not enough room above the glass (under the nav or the turn buttons): hang the card below it.
        const hud = inStudio ? document.querySelector<HTMLElement>('[data-studio="tint"] .studio-hud')?.getBoundingClientRect() : null;
        const roof = Math.max(68, hud && hud.top < window.innerHeight * 0.3 ? hud.bottom : 0);
        const hang = t.y - 112 * (t.scale ?? 1) < roof + 6;
        tag.classList.toggle("is-below", hang);
        // Hung below the glass, the card would sit over the options on a short phone: leave it out.
        if (hang && t.y + 104 * (t.scale ?? 1) > below) ok3 = false;
      }
      const o3 = ok3 ? show3 : 0;
      tag.style.opacity = o3.toFixed(3);
      if (t && o3 > 0) {
        tag.style.transform = `translate3d(${t.x.toFixed(1)}px, ${t.y.toFixed(1)}px, 0)`;
        tag.style.setProperty("--tilt", `${(t.tilt ?? 0).toFixed(1)}deg`);
        tag.style.setProperty("--k", (t.scale ?? 1).toFixed(3));
        const vlt = t.vlt ?? 0;
        const big = vlt ? `${vlt}%` : TINT.noFilm;
        const sub = t.win && t.win !== "chapter" ? (TINT.windows.find((w) => w.id === t.win)?.short ?? "") : vlt ? shadeName(vlt) : TINT.factory;
        const text = `${big}|${sub}`;
        if (tag.dataset.text !== text) {
          tag.dataset.text = text;
          tag.querySelector(".tint-tag-vlt")!.textContent = big;
          tag.querySelector(".tint-tag-unit")!.textContent = vlt ? TINT.vlt : "";
          tag.querySelector(".tint-tag-sub")!.textContent = sub;
          // A small pop when the shade changes.
          tag.classList.remove("is-new");
          void tag.offsetWidth;
          tag.classList.add("is-new");
        }
      }
    };

    if (!supportsWebGL2()) return () => offOverlay();

    let disposed = false;
    let offScene = () => {};
    let dispose = () => {};
    import("@/three/scene")
      .then(({ createScene }) =>
        createScene({
          canvas: canvas.current!,
          modelUrl: MODEL,
          phone,
          reduced,
          onReady: () => el.classList.add("is-ready"),
          onLabels: placeLabels,
        }),
      )
      .then((scene) => {
        if (disposed) return scene.dispose();
        offScene = director.subscribe(scene.frame);
        dispose = scene.dispose;
      })
      .catch((err) => console.warn("3D scene unavailable:", err));

    return () => {
      disposed = true;
      offOverlay();
      offScene();
      dispose();
    };
  }, []);

  return (
    <div ref={root} className="cinema" aria-hidden="true">
      <div className="cinema-poster" style={{ backgroundImage: `url(${POSTER})` }} />
      <canvas ref={canvas} />
      <div ref={scrim} className="cinema-scrim" />
      <div className="cinema-labels">
        {LABELS.map(([key, text], i) => (
          <div
            key={key}
            className="scene-pin"
            ref={(n) => {
              pins.current[i] = n;
            }}
          >
            <span>{text}</span>
          </div>
        ))}
        <div ref={partPin} className="scene-pin is-part">
          <span />
        </div>
        <div ref={tintTag} className="tint-tag">
          <span className="tint-tag-dot" />
          <span className="tint-tag-line" />
          <span className="tint-tag-card">
            <span className="tint-tag-top">
              <span className="tint-tag-vlt" />
              <span className="tint-tag-unit" />
            </span>
            <span className="tint-tag-sub" />
          </span>
        </div>
      </div>
    </div>
  );
}
