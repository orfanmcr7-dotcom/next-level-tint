import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";

import { chapters, hero } from "@/content";

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".hero-word-in", { yPercent: 110, duration: 1.3, ease: "expo.out", stagger: 0.09, delay: 0.35 });
        gsap.from(".hero-rise", { y: 18, opacity: 0, duration: 1.1, ease: "expo.out", stagger: 0.1, delay: 0.7 });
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
            <span className="flex items-center gap-3 text-sm text-muted">
              <span className="scroll-cue" aria-hidden="true" />
              {hero.scrollHint}
            </span>
          </div>
        </div>
        <p className="sr-only">{chapters.sceneLabel}</p>
      </div>
    </section>
  );
}
