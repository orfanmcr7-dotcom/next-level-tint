import { type CSSProperties, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";

import { LoopVideo } from "@/components/loop-video";
import { Words } from "@/components/words";
import { chapters, shades, work } from "@/content";
import { getDirector, type SceneState } from "@/three/director";
import { vltFor } from "@/three/poses";
import { reelControl, runs3d } from "@/three/support";

type Progress = (p: number, s: SceneState) => void;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * A tall section whose caption stays on screen while the car does the work behind it.
 * The height is how much scrolling the chapter takes, in screen heights.
 */
function Chapter({
  id,
  index,
  kicker,
  title,
  body,
  screens,
  onProgress,
  children,
}: {
  id: string;
  index: number;
  kicker: string;
  title: string;
  body: string;
  screens: number;
  onProgress?: Progress;
  children?: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const hook = useRef(onProgress);
  useLayoutEffect(() => {
    hook.current = onProgress;
  });

  useEffect(
    () =>
      getDirector().onChapter(ref.current!, (p, s) => {
        const out = clamp01((p - 0.93) / 0.07);
        copy.current!.style.opacity = (1 - out).toFixed(3);
        copy.current!.style.transform = `translate3d(0, ${(-24 * out).toFixed(1)}px, 0)`;
        hook.current?.(p, s);
      }),
    [],
  );

  return (
    <section ref={ref} id={id} data-scene={id} data-chapter className="chapter" style={{ height: `${screens * 100}svh` }} aria-labelledby={`${id}-chapter`}>
      <div className="chapter-pin">
        <div ref={copy} className="chapter-copy">
          <p className="chapter-kicker" data-fly="">
            <span>{String(index).padStart(2, "0")}</span>
            <span>{kicker}</span>
          </p>
          <h2 id={`${id}-chapter`} className="chapter-title display">
            <Words text={title} />
          </h2>
          <p className="mt-4 max-w-[30rem] text-[15px] leading-relaxed text-muted md:text-[17px]" data-fly="">
            {body}
          </p>
          {children && <div data-fly="">{children}</div>}
        </div>
      </div>
    </section>
  );
}

function shadeFor(vlt: number) {
  if (vlt > 77) return { label: "No film", name: "Factory glass", vlt: 0 };
  const nearest = shades.reduce((a, b) => (Math.abs(b.vlt - vlt) < Math.abs(a.vlt - vlt) ? b : a));
  return { label: `${Math.round(vlt)}%`, name: nearest.name, vlt: nearest.vlt };
}

export function TintChapter() {
  const c = chapters.tint;
  const value = useRef<HTMLSpanElement>(null);
  const name = useRef<HTMLSpanElement>(null);
  const ticks = useRef<HTMLOListElement>(null);
  const shown = useRef("");

  return (
    <Chapter
      id={c.id}
      index={1}
      kicker={c.kicker}
      title={c.title}
      body={c.body}
      screens={5}
      onProgress={(_, s) => {
        const sh = shadeFor(vltFor(s.tint));
        if (sh.label === shown.current) return;
        shown.current = sh.label;
        value.current!.textContent = sh.label;
        name.current!.textContent = sh.name;
        ticks.current!.querySelectorAll<HTMLElement>("li").forEach((t) => t.classList.toggle("is-on", Number(t.dataset.vlt) === sh.vlt));
      }}
    >
      <div className="mt-6">
        <div className="flex items-baseline gap-3">
          <span ref={value} className="readout text-4xl md:text-5xl">
            No film
          </span>
          <span ref={name} className="text-muted">
            Factory glass
          </span>
        </div>
        <p className="mt-1 text-sm text-faint">{c.readoutLabel}</p>
        <ol ref={ticks} className="mt-3 flex flex-wrap gap-1.5" aria-label="Film shades">
          {shades.map((s) => (
            <li key={s.vlt} className="vlt-tick" data-vlt={s.vlt}>
              {s.vlt}%
            </li>
          ))}
        </ol>
      </div>
    </Chapter>
  );
}

export function PpfChapter() {
  const c = chapters.ppf;
  const fill = useRef<HTMLSpanElement>(null);
  return (
    <Chapter
      id={c.id}
      index={2}
      kicker={c.kicker}
      title={c.title}
      body={c.body}
      screens={3.4}
      onProgress={(_, s) => {
        fill.current!.style.transform = `scaleX(${clamp01(s.ppf).toFixed(3)})`;
      }}
    >
      <div className="mt-6 max-w-[22rem]">
        <div className="mb-2 flex justify-between text-sm">
          <span className="text-fog">{c.note}</span>
          <span className="text-faint">{Object.values(c.labels).join(" · ")}</span>
        </div>
        <span className="meter" aria-hidden="true">
          <span ref={fill} style={{ background: "var(--color-accent)" }} />
        </span>
      </div>
    </Chapter>
  );
}

export function WrapChapter() {
  const c = chapters.wraps;
  const [current, setCurrent] = useState(0);
  const last = useRef(0);
  const fill = useRef<HTMLSpanElement>(null);
  const color = c.colors[current];

  return (
    <Chapter
      id={c.id}
      index={3}
      kicker={c.kicker}
      title={c.title}
      body={c.body}
      screens={1.4 + 0.75 * c.colors.length}
      onProgress={(_, s) => {
        const i = Math.min(c.colors.length - 1, Math.max(0, Math.round(s.wrap)));
        if (i !== last.current) {
          last.current = i;
          setCurrent(i);
        }
        fill.current!.style.transform = `scaleX(${clamp01(s.wrap / (c.colors.length - 1)).toFixed(3)})`;
      }}
    >
      <div className="mt-6">
        <div className="flex items-center gap-4" aria-live="polite">
          <span
            className="swatch h-11! w-11!"
            style={{ background: "flip" in color ? `linear-gradient(135deg, ${color.hex}, ${color.flip})` : color.hex } as CSSProperties}
          />
          <span>
            <span className="block text-sm text-faint">
              {color.finish} · {color.code}
            </span>
            <span className="display block text-2xl font-bold tracking-[-0.02em] md:text-3xl">{color.name}</span>
          </span>
        </div>
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Wrap colors shown">
          {c.colors.map((k, i) => (
            <li
              key={k.code}
              className={`swatch ${i === current ? "ring-2 ring-fog ring-offset-2 ring-offset-ink" : ""}`}
              style={{ background: "flip" in k ? `linear-gradient(135deg, ${k.hex}, ${k.flip})` : k.hex }}
              title={`${k.finish} ${k.name} ${k.code}`}
            >
              <span className="sr-only">
                {k.finish} {k.name}, {k.code}
              </span>
            </li>
          ))}
        </ul>
        <span className="meter mt-4 max-w-[22rem]" aria-hidden="true">
          <span ref={fill} style={{ background: "linear-gradient(90deg, #d8692a, #a2d204, #cf2a1c, #06bfc1, #414b3a, #a9c2d6, #1d4fc8)" }} />
        </span>
        <p className="mt-3 max-w-[26rem] text-xs leading-relaxed text-faint">{c.note}</p>
      </div>
    </Chapter>
  );
}

export function CoatingChapter() {
  const c = chapters.coating;
  const fill = useRef<HTMLSpanElement>(null);
  return (
    <Chapter
      id={c.id}
      index={4}
      kicker={c.kicker}
      title={c.title}
      body={c.body}
      screens={3}
      onProgress={(_, s) => {
        fill.current!.style.transform = `scaleX(${clamp01(s.gloss).toFixed(3)})`;
      }}
    >
      <div className="mt-6 max-w-[22rem]">
        <div className="mb-2 flex justify-between text-sm">
          <span className="text-fog">{c.meter}</span>
          <span className="text-faint">Ceramic Pro 9H</span>
        </div>
        <span className="meter meter-gloss" aria-hidden="true">
          <span ref={fill} />
        </span>
      </div>
    </Chapter>
  );
}

/** The shop footage: on screens in the 3D scene, or a plain grid when the 3D isn't running. */
export function ReelChapter() {
  const [three] = useState(runs3d);
  const [paused, setPaused] = useState(false);
  const caps = useRef<(HTMLDivElement | null)[]>([]);
  const count = useRef<HTMLSpanElement>(null);

  if (!three) return <FlatReel />;

  const n = work.clips.length;
  return (
    <Chapter
      id={work.id}
      index={5}
      kicker="From the shop floor"
      title={work.title}
      body={work.intro}
      screens={1.6 + 0.8 * n}
      onProgress={(_, s) => {
        caps.current.forEach((el, i) => {
          if (!el) return;
          const o = clamp01(1 - Math.abs(s.reel - i) * 2.2);
          el.style.opacity = o.toFixed(3);
          el.style.visibility = o > 0.01 ? "visible" : "hidden";
        });
        const i = Math.round(s.reel);
        if (count.current) count.current.textContent = `${String(i + 1).padStart(2, "0")} / ${String(n).padStart(2, "0")}`;
      }}
    >
      <div className="mt-7 border-t border-line pt-5">
        <div className="flex items-center justify-between gap-4">
          <span ref={count} className="readout text-sm text-faint">
            01 / {String(n).padStart(2, "0")}
          </span>
          <button
            type="button"
            className="btn btn-ghost min-h-9! px-4! text-sm!"
            aria-pressed={paused}
            onClick={() => {
              reelControl.paused = !paused;
              setPaused(!paused);
            }}
          >
            {paused ? work.play : work.pause}
          </button>
        </div>
        <div className="mt-4 grid">
          {work.clips.map((c, i) => (
            <div
              key={c.src}
              ref={(el) => {
                caps.current[i] = el;
              }}
              className="[grid-area:1/1]"
              style={{ opacity: i ? 0 : 1, visibility: i ? "hidden" : "visible" }}
            >
              <span className="clip-tag static! inline-block">{c.tag}</span>
              <span className="mt-3 block text-lg font-semibold">{c.title}</span>
              <span className="mt-1 block leading-relaxed text-muted">{c.body}</span>
            </div>
          ))}
        </div>
      </div>
    </Chapter>
  );
}

function FlatReel() {
  return (
    <section id={work.id} data-scene="work" className="band border-t border-line bg-ink/90" aria-labelledby="work-title">
      <div className="wrap">
        <h2 id="work-title" className="section-title display">
          <Words text={work.title} />
        </h2>
        <p className="mt-5 max-w-[34rem] text-[17px] leading-relaxed text-muted" data-fly="">
          {work.intro}
        </p>
        <ul className="reel mt-10" aria-label="Shop footage">
          {work.clips.map((c) => (
            <li key={c.src} data-fly="">
              <figure className="m-0">
                <div className="clip">
                  <LoopVideo src={c.src} poster={c.poster} width={720} height={900} label={c.title} />
                  <span className="clip-tag">{c.tag}</span>
                </div>
                <figcaption className="mt-4">
                  <span className="block text-lg font-semibold">{c.title}</span>
                  <span className="mt-1 block leading-relaxed text-muted">{c.body}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
