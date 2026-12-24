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

/** The studios' stand-in cars, one per body shape, each CC BY 4.0 on Sketchfab. */
const STAND_INS = [
  { title: "Audi A4 L40 TFSI", by: "ItsDiyor", url: "https://sketchfab.com/3d-models/audi-a4-l40-tfsi-2643e170ef3749e0ad25d6b72287f4fa" },
  { title: "Volkswagen Golf GTI 2021", by: "ItsDiyor", url: "https://sketchfab.com/3d-models/volkswagen-golf-gti-2021-82a55610817646539ce699a6aaa5dda0" },
  { title: "2019 Chevrolet Corvette C8 Stingray", by: "Hari", url: "https://sketchfab.com/3d-models/2019-chevrolet-corvette-c8-stingray-790c40ccff6843eab0b7b4bd18421ff8" },
  { title: "2015 Ford F150 King Ranch Edition", by: "David_Holiday", url: "https://sketchfab.com/3d-models/2015-ford-f150-king-ranch-edition-79ebd5caaf414ab08debc36157dbc878" },
  { title: "2019 Mercedes-Benz Sprinter", by: "tonielpro520", url: "https://sketchfab.com/3d-models/2019-mercedes-benz-sprinter-5788a290ddb5483fbbd5831aeef829a1" },
];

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
          and modified (opening door, window groups, plates, recolored, resized, slimmed). Land Rover and Range Rover are trademarks of Jaguar Land Rover Limited. Cars of other shapes in the studios:{" "}
          {STAND_INS.map((m, i) => (
            <span key={m.url}>
              <a className="underline hover:text-fog" href={m.url}>
                “{m.title}”
              </a>{" "}
              by {m.by}
              {i < STAND_INS.length - 2 ? ", " : i === STAND_INS.length - 2 ? " and " : ""}
            </span>
          ))}
          , all under CC BY 4.0 and modified the same way; Audi, Volkswagen, Chevrolet, Corvette, Ford, F-150, Mercedes-Benz and Sprinter are
          trademarks of their owners. Year, make and model list from the US government's{" "}
          <a className="underline hover:text-fog" href="https://vpic.nhtsa.dot.gov/api/">
            NHTSA vPIC
          </a>{" "}
          database. Photos of your car come from{" "}
          <a className="underline hover:text-fog" href="https://commons.wikimedia.org/">
            Wikimedia Commons
          </a>
          , Wikipedia and{" "}
          <a className="underline hover:text-fog" href="https://openverse.org/">
            Openverse
          </a>
          , under free licenses that allow business use, each credited to its photographer beside it; car makers don't sponsor or endorse them. Wrap colors are screen approximations of each maker's films, and some are estimates. 3M, Avery Dennison, ORAFOL, ORACAL, KPMF, HEXIS, SKINTAC, TeckWrap, Arlon, Fedrigoni, VViViD, Inozetek, Grafityp, Briteline, Rwraps and CARBINS are trademarks of their owners, who don't sponsor or endorse this site.
        </p>
      </div>
    </footer>
  );
}
