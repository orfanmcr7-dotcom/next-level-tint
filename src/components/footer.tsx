import { useLayoutEffect, useRef, useState } from "react";

import { Logo } from "@/components/nav";
import { business, footer, nav } from "@/content";

/** The name set edge to edge: measured, then the viewBox is fitted to it. */
function Wordmark() {
  const text = useRef<SVGTextElement>(null);
  const [width, setWidth] = useState(1000);

  useLayoutEffect(() => {
    const measure = () => {
      const len = text.current?.getComputedTextLength();
      if (len) setWidth(Math.ceil(len));
    };
    measure();
    document.fonts.ready.then(measure);
  }, []);

  return (
    <svg className="mt-16 block w-full" viewBox={`0 0 ${width} 104`} aria-hidden="true">
      <text ref={text} x="0" y="92" className="wordmark">
        NEXT LEVEL TINT
      </text>
    </svg>
  );
}

const YEAR = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="band relative z-[1] border-t border-line bg-ink pb-10">
      <div className="wrap">
        <div className="grid gap-10 md:grid-cols-[minmax(0,1.4fr)_repeat(2,minmax(0,1fr))]">
          <div data-fly="">
            <Logo />
            <p className="mt-4 max-w-[22rem] text-muted">{footer.tagline}</p>
          </div>
          <nav aria-label="Footer" data-fly="">
            <ul className="grid gap-2 text-muted">
              {[...nav.links, nav.cta].map((l) => (
                <li key={l.href}>
                  <a className="hover:text-fog" href={l.href}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="text-muted" data-fly="">
            <a href={business.phoneHref} className="block text-fog tabular-nums">
              {business.phone}
            </a>
            {business.address.map((l) => (
              <span key={l} className="block">
                {l}
              </span>
            ))}
          </div>
        </div>
        <div data-fly="">
          <Wordmark />
        </div>
        <p className="mt-6 text-sm text-faint">
          © {YEAR} {business.legalName}
        </p>
        <p className="mt-2 max-w-[48rem] text-xs leading-relaxed text-faint">
          3D car: based on{" "}
          <a className="underline hover:text-fog" href="https://sketchfab.com/3d-models/land-rover-range-rover-sport-2023-640826210d2a4be9ae6e638fec1e84fa">
            “Land Rover Range Rover Sport - 2023”
          </a>{" "}
          by{" "}
          <a className="underline hover:text-fog" href="https://sketchfab.com/unninterativa">
            Unn Interativa
          </a>
          , licensed under{" "}
          <a className="underline hover:text-fog" href="https://creativecommons.org/licenses/by/4.0/">
            CC BY 4.0
          </a>{" "}
          and modified (opening door, window groups, plates, recolored, resized, slimmed). Land Rover and Range Rover are trademarks of Jaguar Land Rover Limited. Wrap colors are screen approximations of each maker's films, and some are estimates. 3M, Avery Dennison, ORAFOL, ORACAL, KPMF, HEXIS, SKINTAC, TeckWrap, Arlon, Fedrigoni, VViViD, Inozetek, Grafityp, Briteline, Rwraps and CARBINS are trademarks of their owners, who don't sponsor or endorse this site.
        </p>
      </div>
    </footer>
  );
}
