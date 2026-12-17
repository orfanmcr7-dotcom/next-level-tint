import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

import { PhotoCar } from "@/components/photo-car";
import { CAR } from "@/lib/car-photo";
import { DOOR_MAX_DEG, doorFacing, doorShadowPath, doorTransform } from "@/lib/door";
import { hero, shades, stage } from "@/content";

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, SplitText);

const FACTORY_VLT = 85; // untinted factory glass, roughly
const STEPS = shades.map((s) => s.vlt);
const BEAT_IDS = ["tint", "ppf", "wrap"] as const;

function shadeFor(vlt: number) {
  if (vlt > 77) return { label: "No film", name: "Factory glass" };
  const nearest = shades.reduce((a, b) => (Math.abs(b.vlt - vlt) < Math.abs(a.vlt - vlt) ? b : a));
  return { label: `${Math.round(vlt)}%`, name: nearest.name, vlt: nearest.vlt };
}

const pct = (v: number, size: number) => `${((v / size) * 100).toFixed(2)}%`;
/** Film darkness on the glass layer: 0 at factory glass, 1 at limo. */
const tintFor = (vlt: number) => Math.max(0, Math.min(1, (FACTORY_VLT - vlt) / (FACTORY_VLT - 5)));

export function Stage() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = gsap.utils.selector(el);
    const mm = gsap.matchMedia();

    const vltValue = q(".vlt-value")[0] as HTMLElement;
    const vltName = q(".vlt-name")[0] as HTMLElement;
    const ticks = q(".vlt-tick") as HTMLElement[];
    const plate = q(".car-plate")[0] as HTMLElement;
    const door = q(".car-door")[0] as HTMLElement;
    const aperture = q(".car-aperture")[0] as HTMLElement;
    const doorShadow = el.querySelector<SVGSVGElement>(".door-shadow")!;
    const doorShadowShape = doorShadow.querySelector("path")!;
    const doorDim = q(".door-dim")[0] as HTMLElement;
    const doorSheen = q(".door-sheen")[0] as HTMLElement;

    // Door: perspective-correct swing, its shadow on the floor and the reflection sliding across it.
    const renderDoor = (deg: number) => {
      const open = deg > 0.05;
      door.style.transform = doorTransform(deg);
      door.style.visibility = aperture.style.visibility = open ? "visible" : "hidden";
      const k = Math.sin((deg * Math.PI) / 180) / Math.sin((DOOR_MAX_DEG * Math.PI) / 180);
      doorShadowShape.setAttribute("d", open ? doorShadowPath(deg) : "");
      doorShadow.style.opacity = (0.55 * k).toFixed(3);
      const facing = doorFacing(deg) - doorFacing(0);
      doorDim.style.opacity = (0.85 * k).toFixed(3);
      doorSheen.style.opacity = (Math.sin(Math.PI * Math.min(1, deg / DOOR_MAX_DEG)) * 0.9).toFixed(3);
      doorSheen.style.backgroundPosition = `${(100 - facing * 260).toFixed(1)}% 0`;
    };

    const applyVlt = (vlt: number) => {
      plate.style.setProperty("--tint", tintFor(vlt).toFixed(3));
      const s = shadeFor(vlt);
      vltValue.textContent = s.label;
      vltName.textContent = s.name;
      ticks.forEach((t) => t.classList.toggle("is-on", Number(t.dataset.vlt) === s.vlt));
    };

    mm.add(
      {
        motion: "(prefers-reduced-motion: no-preference)",
        reduce: "(prefers-reduced-motion: reduce)",
        small: "(max-width: 767px)",
      },
      (ctx) => {
        const { motion, small } = ctx.conditions as { motion: boolean; small: boolean };

        if (!motion) {
          // Reduced motion: show the finished car, no scrubbing.
          applyVlt(20);
          renderDoor(0);
          gsap.set(plate, { "--wrap": 108 });
          gsap.set(".car-ppf-gloss", { opacity: 1 });
          return;
        }

        el.classList.add("staged");
        const state = { vlt: FACTORY_VLT, door: 0 };
        applyVlt(state.vlt);
        renderDoor(0);
        const doorTo = (deg: number, at: number, duration: number, ease: string) =>
          tl.to(state, { door: deg, duration, ease, onUpdate: () => renderDoor(state.door) }, at);
        const vltTo = (vlt: number, at: number) =>
          tl.to(state, { vlt, duration: 0.35, ease: "power2.inOut", onUpdate: () => applyVlt(state.vlt) }, at);
        const card = (id: string) => `.beat-card[data-beat="${id}"]`;
        const word = (id: string) => `.hero-word[data-beat="${id}"]`;
        // Zoom in as far as the screen allows: the tyres stay put and the roof must stay below the copy.
        const fitZoom = (want: number) => () => {
          const pin = q(".stage-pin")[0].getBoundingClientRect();
          const box = q(".car-box")[0].getBoundingClientRect();
          const copy = q(".stage-progress")[0].getBoundingClientRect().bottom - pin.top;
          const tyre = box.top - pin.top + (box.height * 315) / 335;
          const roof = box.top - pin.top + (box.height * 10) / 335;
          return Math.max(1, Math.min(want, (tyre - copy - 12) / (tyre - roof)));
        };
        const zoom = fitZoom(small ? 1.45 : 1.22);

        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6, invalidateOnRefresh: true },
        });

        // Intro gives way to the tint beat.
        tl.to(".hero-intro", { autoAlpha: 0, y: -24, duration: 0.5 }, 0.1)
          .to([word("ppf"), word("wrap")], { opacity: 0.2, duration: 0.5 }, 0.15)
          .fromTo(card("tint"), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 0.45)
          .to(".car-cam", { scale: zoom, transformOrigin: "70% 94%", duration: 1.1 }, 0.3)
          .fromTo(plate, { "--glint": -30 }, { "--glint": 130, duration: 1.8, ease: "sine.inOut" }, 0.3);

        // Window tint: the driver's door swings open, the film goes on shade by shade, the door shuts,
        // then the camera eases back so every window is in view for the darkest shades.
        doorTo(DOOR_MAX_DEG, 0.85, 1.15, "sine.inOut");
        doorTo(0, 2.55, 0.85, "power2.inOut");
        tl.to(".car-cam", { scale: fitZoom(small ? 1.2 : 1.1), transformOrigin: "62% 94%", duration: 0.9 }, 3.2);
        STEPS.forEach((v, i) => vltTo(v, 0.95 + i * 0.7));

        // PPF.
        tl.to(card("tint"), { autoAlpha: 0, y: -24, duration: 0.4 }, 4.5)
          .to(word("tint"), { opacity: 0.2, duration: 0.4 }, 4.5)
          .to(word("ppf"), { opacity: 1, duration: 0.4 }, 4.5)
          .fromTo(card("ppf"), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.4 }, 4.7)
          .to(".car-cam", { scale: zoom, transformOrigin: "22% 94%", duration: 0.9 }, 4.5)
          .fromTo(".car-ppf-outline", { drawSVG: "0%", opacity: 1 }, { drawSVG: "100%", duration: 1, ease: "power1.inOut" }, 4.9)
          .fromTo(".ppf-label", { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.3, stagger: 0.12 }, 5.3)
          .fromTo(plate, { "--ppf": 130 }, { "--ppf": -30, duration: 1.2, ease: "power1.inOut" }, 5.7)
          .to(".car-ppf-gloss", { opacity: 1, duration: 0.9 }, 5.9)
          .to(".ppf-label", { autoAlpha: 0, duration: 0.3 }, 6.9)
          .to(".car-ppf-outline", { opacity: 0, duration: 0.4 }, 6.9);

        // Wrap: back out to the whole car, then the colour wipes front to back.
        tl.to(card("ppf"), { autoAlpha: 0, y: -24, duration: 0.4 }, 7.1)
          .to(word("ppf"), { opacity: 0.2, duration: 0.4 }, 7.1)
          .to(word("wrap"), { opacity: 1, duration: 0.4 }, 7.1)
          .fromTo(card("wrap"), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.4 }, 7.3)
          .to(".car-cam", { scale: 1, transformOrigin: "50% 94%", duration: 0.8 }, 7.1)
          .fromTo(plate, { "--wrap": -8 }, { "--wrap": 108, duration: 1.5, ease: "power1.inOut" }, 7.5)
          .fromTo(".car-squeegee", { opacity: 0 }, { opacity: 1, duration: 0.15 }, 7.5)
          .to(".car-squeegee", { opacity: 0, duration: 0.2 }, 8.85)
          .fromTo(plate, { "--glint": -30 }, { "--glint": 130, duration: 1.6, ease: "sine.inOut" }, 8.9);

        // All three together.
        tl.to(card("wrap"), { autoAlpha: 0, y: -24, duration: 0.4 }, 9.25)
          .to([word("tint"), word("ppf")], { opacity: 1, duration: 0.4 }, 9.25)
          .fromTo(card("finale"), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.4 }, 9.4)
          .to({}, { duration: 0.6 }, 9.8);

        // Progress: one segment per beat.
        tl.fromTo(".seg-fill[data-beat=tint]", { scaleX: 0 }, { scaleX: 1, ease: "none", duration: 4.05 }, 0.45)
          .fromTo(".seg-fill[data-beat=ppf]", { scaleX: 0 }, { scaleX: 1, ease: "none", duration: 2.6 }, 4.5)
          .fromTo(".seg-fill[data-beat=wrap]", { scaleX: 0 }, { scaleX: 1, ease: "none", duration: 2.15 }, 7.1);

        // Entrance on load: inner wrappers only, so it never fights the scroll timeline.
        gsap.from(".hero-word-in", { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.08, delay: 0.1 });
        gsap.from(".car-in", { x: -80, opacity: 0, duration: 1.4, ease: "expo.out", delay: 0.25 });
        gsap.from(".hero-cta-in", { y: 16, opacity: 0, duration: 0.9, ease: "expo.out", delay: 0.55 });
        document.fonts.ready.then(() => {
          ctx.add(() => {
            const split = SplitText.create(".hero-sub", { type: "lines", mask: "lines" });
            gsap.from(split.lines, { yPercent: 100, duration: 0.9, ease: "expo.out", stagger: 0.06 });
          });
          ScrollTrigger.refresh();
        });

        return () => el.classList.remove("staged");
      },
    );

    return () => mm.revert();
  }, []);

  return (
    <section id="top" ref={root} className="stage" aria-label="Window tint, PPF and wraps on a car">
      <div className="stage-pin">
        <div className="mx-auto flex h-full max-w-[1320px] flex-col px-5 pt-[84px] pb-4 md:pt-24 md:pb-8">
          <div className="grid items-start gap-x-10 gap-y-5 md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
            <h1 className="hero-title display" aria-label={hero.words.join(" ")}>
              {hero.words.map((w, i) => (
                <span key={w} className="hero-word" data-beat={BEAT_IDS[i]} aria-hidden="true">
                  <span className="hero-word-in">{w}</span>
                </span>
              ))}
            </h1>

            <div className="beat-slot">
              <div className="hero-intro">
                <p className="hero-sub max-w-[34rem] text-[16px] leading-relaxed text-muted sm:text-[17px] md:text-lg">{hero.sub}</p>
                <div className="hero-cta-in mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
                  <a className="btn btn-accent" href={hero.primary.href}>
                    {hero.primary.label}
                  </a>
                  <span className="stage-hint text-sm text-faint">{hero.scrollHint}</span>
                </div>
              </div>

              {stage.beats.map((b) => (
                <div key={b.id} className="beat-card" data-beat={b.id}>
                  <h2 className="display text-xl font-bold tracking-[-0.02em] md:text-[28px]">{b.title}</h2>
                  <p className="beat-body mt-2 max-w-[32rem] text-[15px] leading-relaxed text-muted md:text-base">{b.body}</p>
                  {b.id === "tint" ? (
                    <div className="mt-4">
                      <div className="flex items-baseline gap-3">
                        <span className="vlt-value readout text-3xl md:text-5xl">No film</span>
                        <span className="vlt-name text-muted">Factory glass</span>
                      </div>
                      <p className="mt-1 hidden text-sm text-faint sm:block">{b.readoutLabel}</p>
                      <ol className="mt-3 flex gap-1.5" aria-label="Film shades">
                        {STEPS.map((v) => (
                          <li key={v} className="vlt-tick" data-vlt={v}>
                            {v}%
                          </li>
                        ))}
                      </ol>
                    </div>
                  ) : (
                    <p className="mt-3 flex items-center gap-2 text-sm text-faint">
                      {b.id === "wrap" && <span className="h-3.5 w-3.5 rounded-full bg-[#3b5f8a] ring-1 ring-white/20" />}
                      {b.readoutLabel}
                    </p>
                  )}
                </div>
              ))}

              <div className="beat-card" data-beat="finale">
                <h2 className="display text-xl font-bold tracking-[-0.02em] md:text-[28px]">{stage.finale.title}</h2>
                <p className="beat-body mt-2 max-w-[32rem] text-[15px] leading-relaxed text-muted md:text-base">{stage.finale.body}</p>
                <a className="btn btn-accent mt-5" href={hero.primary.href}>
                  {hero.primary.label}
                </a>
              </div>

              <div className="stage-progress" aria-hidden="true">
                {stage.beats.map((b) => (
                  <div key={b.id} className="seg">
                    <span className="seg-track">
                      <span className="seg-fill" data-beat={b.id} />
                    </span>
                    <span className="seg-label">{b.short}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="stage-car">
            <div className="car-box">
              <div className="car-in h-full w-full">
                <div className="car-cam relative h-full w-full">
                  <PhotoCar label={stage.carAlt} />
                  {CAR.labels.map((p, i) => (
                    <span
                      key={stage.ppfLabels[i]}
                      className={`ppf-label ${p.side === "left" ? "is-left" : ""}`}
                      style={{ left: pct(p.x, CAR.view.w), top: pct(p.y, CAR.view.h) }}
                    >
                      {stage.ppfLabels[i]}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
