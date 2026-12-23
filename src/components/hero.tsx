import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";

import { HandArrow } from "@/components/info";
import { chapters, hero } from "@/content";

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        // The three words swing in from alternate sides, hinged on the edge they come from.
        const side = (i: number) => (i % 2 ? 1 : -1);
        gsap.from(".hero-word-in", {
          xPercent: (i) => side(i) * 55,
          rotateY: (i) => side(i) * -78,
          z: -260,
          opacity: 0,
          transformPerspective: 900,
          transformOrigin: (i) => (side(i) < 0 ? "0% 50%" : "100% 50%"),
          duration: 1.5,
          ease: "back.out(1.5)",
          stagger: 0.14,
          delay: 0.35,
        });
        gsap.from(".hero-rise", { x: -40, rotateY: 24, opacity: 0, transformPerspective: 900, transformOrigin: "0% 50%", duration: 1.2, ease: "back.out(1.3)", stagger: 0.1, delay: 0.8 });
        gsap.from(".hero-note", { scale: 0.6, rotate: -14, opacity: 0, duration: 0.9, ease: "back.out(2)", delay: 1.6 });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="top" data-scene="hero" className="hero" aria-labelledby="hero-title">
      <div className="hero-inner">
        <p className="hero-rise chapter-kicker">{hero.where}</p>
        <h1 id="hero-title" className="hero-title display mt-4" aria-label={hero.words.join(" ")}>
          {hero.words.map((w) => (
            <span key={w} className="hero-word" aria-hidden="true">
              <span className="hero-word-in">{w}</span>
            </span>
          ))}
        </h1>
        <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <p className="hero-rise max-w-[34rem] text-[16px] leading-relaxed text-muted sm:text-[17px]">{hero.sub}</p>
          <div className="hero-rise flex flex-wrap items-center gap-x-6 gap-y-4">
            <a className="btn btn-accent" href={hero.primary.href}>
              {hero.primary.label}
            </a>
            <span className="relative flex items-center gap-3 text-sm text-muted">
              <span className="scroll-cue" aria-hidden="true" />
              {hero.scrollHint}
              <span className="hero-note note-hand" aria-hidden="true">
                {hero.note}
                <HandArrow />
              </span>
            </span>
          </div>
        </div>
        <p className="sr-only">{chapters.sceneLabel}</p>
      </div>
    </section>
  );
}
