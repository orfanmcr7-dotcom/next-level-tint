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

/** The studios' other cars, each CC BY 4.0 on Sketchfab. */
const STAND_INS = [
  { title: "Audi A4 L40 TFSI", by: "ItsDiyor", url: "https://sketchfab.com/3d-models/audi-a4-l40-tfsi-2643e170ef3749e0ad25d6b72287f4fa" },
  { title: "Volkswagen Golf GTI 2021", by: "ItsDiyor", url: "https://sketchfab.com/3d-models/volkswagen-golf-gti-2021-82a55610817646539ce699a6aaa5dda0" },
  { title: "2019 Chevrolet Corvette C8 Stingray", by: "Hari", url: "https://sketchfab.com/3d-models/2019-chevrolet-corvette-c8-stingray-790c40ccff6843eab0b7b4bd18421ff8" },
  { title: "2015 Ford F150 King Ranch Edition", by: "David_Holiday", url: "https://sketchfab.com/3d-models/2015-ford-f150-king-ranch-edition-79ebd5caaf414ab08debc36157dbc878" },
  { title: "2019 Mercedes-Benz Sprinter", by: "tonielpro520", url: "https://sketchfab.com/3d-models/2019-mercedes-benz-sprinter-5788a290ddb5483fbbd5831aeef829a1" },
  { title: "Tesla M3 model", by: "wintrez", url: "https://sketchfab.com/3d-models/tesla-m3-model-3a602469d7874d1397efa67182198705" },
  { title: "2021 Tesla Model Y", by: "tonielpro520", url: "https://sketchfab.com/3d-models/2021-tesla-model-y-59e2ead369984b1a85c800ff6cf6789d" },
  { title: "2023 Toyota Corolla Hybrid", by: "tonielpro520", url: "https://sketchfab.com/3d-models/2023-toyota-corolla-hybrid-cd2f6b34664442ad906a40bd00136881" },
  { title: "2017 Chevrolet Camaro ZL1", by: "Ddiaz Design", url: "https://sketchfab.com/3d-models/2017-chevrolet-camaro-zl1-c57c5b0ff3e347c5aa40795a23e22187" },
  { title: "Chevrolet Malibu Premier 2022", by: "Type_S", url: "https://sketchfab.com/3d-models/chevrolet-malibu-premier-2022-55aa80115ee04aa79c802f3baf454326" },
  { title: "2017 BMW M5 F90", by: "Galaxy Car Showroom", url: "https://sketchfab.com/3d-models/2017-bmw-m5-f90-cde5e07d821449e7b34e5d6184f2b96d" },
  { title: "2020 BMW X5 M Competition", by: "David_Holiday", url: "https://sketchfab.com/3d-models/2020-bmw-x5-m-competition-9b211d525797457e988c903f67d0b753" },
  { title: "Mercedes E Class W212", by: "Peter_D", url: "https://sketchfab.com/3d-models/mercedes-e-class-w212-119c5e10733142b197aa53b86f6aeb04" },
  { title: "Mercedes-Benz GLE 2027", by: "BMW'S Lost Proxy", url: "https://sketchfab.com/3d-models/mercedes-benz-gle-2027-905a3c541e4e405eaeead41a4deb28b6" },
  { title: "2025 Honda CR-V 1.5 VTEC Turbo CVT", by: "Palma123 JAAT", url: "https://sketchfab.com/3d-models/2025-honda-cr-v-15-vtec-turbo-cvt-91c6673859444597bf006a0ef8570005" },
  { title: "Honda Odessey", by: "MattDoesBlender", url: "https://sketchfab.com/3d-models/honda-odessey-175ce6fbbb11469ab068965ce4854554" },
  { title: "Dodge Charger SRT 2018", by: "3D Cars Studio", url: "https://sketchfab.com/3d-models/dodge-charger-srt-2018-a483293021d34c7887234beaec9760ab" },
  { title: "Dodge Challenger SRT", by: "David_Holiday", url: "https://sketchfab.com/3d-models/dodge-challenger-srt-cea87f7a196249089c79d85006229878" },
  { title: "Dodge Ram 1500", by: "David_Holiday", url: "https://sketchfab.com/3d-models/dodge-ram-1500-5b3898052ca64641ab1857a638551039" },
  { title: "Ford Mustang 2015 EDITION", by: "WarEntertainment™", url: "https://sketchfab.com/3d-models/ford-mustang-2015-edition-4b1a593df06042e29dce6049b466f932" },
  { title: "Carro KIA Sportage Xnova360", by: "xnova360", url: "https://sketchfab.com/3d-models/carro-kia-sportage-xnova360-212016fe1b8b47fda3d0c30e1a22af2f" },
  { title: "2015 Nissan Versa Sedan 1.6", by: "Ddiaz Design", url: "https://sketchfab.com/3d-models/2015-nissan-versa-sedan-16-18af87c9490e4acb80a46b70ca8d86ed" },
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
          and modified (opening door, window groups, plates, recolored, resized, slimmed). Land Rover and Range Rover are trademarks of Jaguar Land Rover Limited. The other cars in the studios:{" "}
          {STAND_INS.map((m, i) => (
            <span key={m.url}>
              <a className="underline hover:text-fog" href={m.url}>
                “{m.title}”
              </a>{" "}
              by {m.by}
              {i < STAND_INS.length - 2 ? ", " : i === STAND_INS.length - 2 ? " and " : ""}
            </span>
          ))}
          , all under CC BY 4.0 and modified the same way. Car names and makes (Audi, Volkswagen, Chevrolet, Ford, Mercedes-Benz, Tesla, Toyota, BMW,
          Honda, Dodge, Ram, Kia, Nissan and their models) are trademarks of their owners, who don't sponsor or endorse this site. Year, make and model list from the US government's{" "}
          <a className="underline hover:text-fog" href="https://vpic.nhtsa.dot.gov/api/">
            NHTSA vPIC
          </a>{" "}
          database. Wrap colors are screen approximations of each maker's films, and some are estimates. 3M, Avery Dennison, ORAFOL, ORACAL, KPMF, HEXIS, SKINTAC, TeckWrap, Arlon, Fedrigoni, VViViD, Inozetek, Grafityp, Briteline, Rwraps and CARBINS are trademarks of their owners, who don't sponsor or endorse this site.
        </p>
      </div>
    </footer>
  );
}
