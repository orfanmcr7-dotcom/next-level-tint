import { layoutTop } from "@/lib/layout";
import { CAMERA_KEYS, KEYS, START, STATE_KEYS, type Pose } from "@/three/poses";
import { resetOrbit, stepOrbit, studio, studioPose, type StudioMode } from "@/three/studio";

/**
 * Turns the scroll position into the scene's state, every frame.
 *
 * Keyframes are measured against the real page (so they hold on any screen and
 * after the layout changes), interpolated, then eased toward with a little lag,
 * which is what makes the scrubbing feel heavy and cinematic.
 */
export type SceneState = Pose & {
  /** Seconds, frozen under reduced motion. */
  time: number;
  /** Scroll speed, smoothed: stirs the sparks. */
  stir: number;
  /** Has anything changed since the last frame? */
  moving: boolean;
  /** An interactive studio holding the camera, and how fully (0–1). */
  studioMode: StudioMode | null;
  studioW: number;
};

type Mark = { y: number; pose: Pose };
type Listener = (s: SceneState) => void;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const ALL_KEYS = [...CAMERA_KEYS, ...STATE_KEYS];
const unwrapNear = (a: number, ref: number) => a + 360 * Math.round((ref - a) / 360);
/** What a studio clears away so the car can be inspected: no reading scrim, no film overlay, door shut, screens down. */
const STUDIO_STATE = { dim: 0, film: 0, ppf: 0, door: 0, screens: 0, glass: 0 } as const;

/** One fixed three-quarter view for visitors who ask for less motion. */
const STILL = { az: 32, el: 7, w: 2.8, h: 1.2, tx: 0, ty: 0.55, tz: 0, sx: 0, sy: 0.08 } as const;

export function createDirector({ reduced }: { reduced: boolean }) {
  // ?snap jumps straight to each pose (for screenshots); no easing lag.
  const snap = new URLSearchParams(window.location.search).has("snap");
  let marks: Mark[] = [];
  const listeners = new Set<Listener>();
  const chapterHooks = new Map<HTMLElement, (p: number, s: SceneState) => void>();
  const studios = new Map<HTMLElement, StudioMode>();
  const target: Pose = { ...START };
  const state: SceneState = { ...START, time: 0, stir: 0, moving: true, studioMode: null, studioW: 0 };
  // After a visitor spins the car round in a studio, the scroll film carries on from
  // whichever whole turn the camera ended up on, instead of unwinding back.
  let azTurns = 0;
  let lastY = window.scrollY;
  let last = performance.now();
  let raf = 0;
  let measured = false;

  function measure() {
    const vh = window.innerHeight;
    const max = Math.max(0, document.documentElement.scrollHeight - vh);
    const phone = window.matchMedia("(max-width: 767px)").matches;
    let pose: Pose = { ...START };
    const next: Mark[] = [];
    for (const k of KEYS) {
      const el = document.querySelector<HTMLElement>(`[data-scene="${k.at}"]`);
      if (!el) continue;
      const top = layoutTop(el);
      const y = top + (k.f ?? 0) * Math.max(0, el.offsetHeight - vh) + (k.dy ?? 0) * vh;
      pose = { ...pose, ...k.pose, ...(phone ? k.phone : undefined) };
      next.push({ y: Math.min(max, Math.max(0, y)), pose: { ...pose } });
    }
    for (let i = 1; i < next.length; i++) next[i].y = Math.max(next[i].y, next[i - 1].y);
    marks = next;
    if (!measured) {
      measured = true;
      Object.assign(state, sample(window.scrollY));
    }
  }

  function sample(y: number): Pose {
    if (!marks.length) return { ...START };
    if (y <= marks[0].y) return marks[0].pose;
    for (let i = 0; i < marks.length - 1; i++) {
      const a = marks[i];
      const b = marks[i + 1];
      if (y < b.y) {
        if (b.y - a.y < 0.5) return b.pose;
        const t = (y - a.y) / (b.y - a.y);
        const out = { ...a.pose };
        for (const k of CAMERA_KEYS) out[k] = a.pose[k] + (b.pose[k] - a.pose[k]) * t;
        const e = smooth(t);
        for (const k of STATE_KEYS) out[k] = a.pose[k] + (b.pose[k] - a.pose[k]) * e;
        return out;
      }
    }
    return marks[marks.length - 1].pose;
  }

  let lastStudio: StudioMode | null = null;
  function tick(now: number) {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    const y = window.scrollY;
    Object.assign(target, sample(y));
    if (reduced) {
      const phone = window.innerWidth < 768;
      Object.assign(target, STILL, phone ? { sx: 0, sy: 0.18 } : { sx: 0.18 }, { door: 0 });
    }

    // A studio on screen takes the camera, fading in as its section arrives and out as it leaves.
    const vh = window.innerHeight;
    let sw = 0;
    let mode: StudioMode | null = null;
    let wrapAbove = false;
    for (const [el, m] of studios) {
      const r = el.getBoundingClientRect();
      const w = Math.min(clamp01((0.6 * vh - r.top) / (0.5 * vh)), clamp01((r.bottom - 0.4 * vh) / (0.5 * vh)));
      if (w > sw) {
        sw = w;
        mode = m;
      }
      if (m === "wrap" && r.bottom < 0.4 * vh) wrapAbove = true;
    }
    if (reduced || snap) sw = sw > 0.5 ? 1 : 0;
    if (!sw) mode = null;
    // Another studio starts square on: the wrap studio's slow turntable, or a turn the visitor
    // gave the car there, would otherwise leave the tint studio looking away from its window.
    if (mode && mode !== lastStudio) {
      if (lastStudio) resetOrbit();
      lastStudio = mode;
    }
    studio.mode = mode;
    studio.weight = sw;
    studio.wrap.keep = wrapAbove;
    stepOrbit(dt, reduced);
    const nominal = target.az;
    if (mode) {
      const pose = studioPose(mode);
      const e = smooth(sw);
      azTurns = 360 * Math.round((state.az - nominal) / 360);
      const from = nominal + azTurns;
      const to = unwrapNear(pose.az, state.az);
      target.az = from + (to - from) * e;
      for (const k of CAMERA_KEYS) if (k !== "az") target[k] += (pose[k] - target[k]) * e;
      for (const [k, v] of Object.entries(STUDIO_STATE)) target[k as keyof Pose] += (v - target[k as keyof Pose]) * e;
    } else target.az = nominal + azTurns;
    state.studioMode = mode;
    state.studioW = sw;

    // Ease toward the target: heavier for the camera, a touch quicker for the materials.
    // Under the visitor's hand the camera follows closely; picking a part glides there.
    const rate = mode ? 3.2 + ((studio.orbit.dragging ? 11 : 4.4) - 3.2) * sw : 3.2;
    const kc = reduced || snap ? 1 : 1 - Math.exp(-dt * rate);
    const ks = reduced || snap ? 1 : 1 - Math.exp(-dt * 4.5);
    let delta = 0;
    for (const k of ALL_KEYS) {
      const kk = (CAMERA_KEYS as readonly string[]).includes(k) ? kc : ks;
      const d = (target[k] - state[k]) * kk;
      state[k] += d;
      delta = Math.max(delta, Math.abs(target[k] - state[k]));
    }
    const speed = dt > 0 ? Math.abs(y - lastY) / dt / window.innerHeight : 0;
    lastY = y;
    state.stir += (Math.min(3, speed) - state.stir) * (1 - Math.exp(-dt * 2.5));
    if (!reduced) state.time += dt;
    state.moving = !reduced || delta > 0.0005;

    for (const [el, hook] of chapterHooks) {
      const r = el.getBoundingClientRect();
      hook(clamp01(-r.top / Math.max(1, r.height - vh)), state);
    }
    listeners.forEach((fn) => fn(state));
  }

  measure();
  const ro = new ResizeObserver(() => measure());
  ro.observe(document.body);
  window.addEventListener("resize", measure);
  document.fonts?.ready.then(measure);
  raf = requestAnimationFrame(tick);

  return {
    state,
    subscribe(fn: Listener) {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
    /** Called each frame with how far through its sticky stretch a chapter is (0–1). */
    onChapter(el: HTMLElement, fn: (p: number, s: SceneState) => void) {
      chapterHooks.set(el, fn);
      return () => {
        chapterHooks.delete(el);
      };
    },
    /** A section that, while it fills the screen, hands the camera to the visitor. */
    addStudio(el: HTMLElement, mode: StudioMode) {
      studios.set(el, mode);
      return () => {
        studios.delete(el);
      };
    },
    measure,
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", measure);
      listeners.clear();
    },
  };
}

export type Director = ReturnType<typeof createDirector>;

let shared: Director | null = null;
/** One director for the page, created by whichever component asks first (after the page is in the DOM). */
export function getDirector() {
  shared ??= createDirector({ reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches });
  return shared;
}
