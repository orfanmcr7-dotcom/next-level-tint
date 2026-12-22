import { useEffect, useRef } from "react";

import { chapters } from "@/content";
import { getDirector } from "@/three/director";
import type { LabelPoint } from "@/three/scene";
import { supportsWebGL2 } from "@/three/support";

const LABELS = Object.entries(chapters.ppf.labels);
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
      </div>
    </div>
  );
}
