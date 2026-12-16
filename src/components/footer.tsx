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
    <footer className="band border-t border-line pb-10">
      <div className="wrap">
        <div className="grid gap-10 md:grid-cols-[minmax(0,1.4fr)_repeat(2,minmax(0,1fr))]">
          <div>
            <Logo />
            <p className="mt-4 max-w-[22rem] text-muted">{footer.tagline}</p>
          </div>
          <nav aria-label="Footer">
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
          <div className="text-muted">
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
        <Wordmark />
        <p className="mt-6 text-sm text-faint">
          © {YEAR} {business.legalName}
        </p>
      </div>
    </footer>
  );
}
