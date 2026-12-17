/**
 * The Challenger photo, cut out and split into layers the scroll stage animates.
 * Everything sits on a "plate" in the crop's own px (CAR.view), scaled to fit the box,
 * so the door's matrix3d and the outlines line up with the photo at any size.
 *
 * Variables the stage drives on .car-plate:
 *   --tint   0..1   how dark the film on the glass is
 *   --wrap   -8..108 how far (in % of the width) the wrap has wiped from the nose
 *   --glint  -30..130 position of a studio light sliding over the paint
 *   --ppf    -30..130 position of the light chasing the film onto the front
 * Classes it animates: .car-door (transform), .car-aperture, .door-shadow, .door-dim, .door-sheen,
 * .car-ppf-gloss, .car-ppf-outline, .car-squeegee.
 */
import { useLayoutEffect, useRef, type CSSProperties } from "react";

import { CAR } from "@/lib/car-photo";

const { w: VW, h: VH } = CAR.view;
const SRC = {
  car: "car/car.webp",
  tint: "car/car-tint.webp",
  wrap: "car/car-wrap.webp",
  door: "car/car-door.webp",
  aperture: "car/car-aperture.webp",
  shadow: "car/car-shadow.webp",
  ppf: "car/ppf-mask.png",
};

const poly = (pts: readonly (readonly number[])[]) => `polygon(${pts.map(([x, y]) => `${x}px ${y}px`).join(",")})`;
const path = (pts: readonly (readonly number[])[]) => `M${pts.map(([x, y]) => `${x},${y}`).join("L")}Z`;
const masked = (src: string): CSSProperties => ({
  maskImage: `url(${src})`,
  WebkitMaskImage: `url(${src})`,
  maskSize: "100% 100%",
  WebkitMaskSize: "100% 100%",
});

function Layer({ src, className, style }: { src: string; className?: string; style?: CSSProperties }) {
  return <img className={`car-layer ${className ?? ""}`} src={src} width={VW} height={VH} alt="" decoding="async" draggable={false} style={style} />;
}

export function PhotoCar({ label }: { label: string }) {
  const box = useRef<HTMLDivElement>(null);

  // Scale the plate to the box: keep this in JS so the door's px homography stays exact.
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const plate = el.querySelector<HTMLElement>(".car-plate")!;
    const fit = () => plate.style.setProperty("--k", String(el.clientWidth / VW));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={box} className="car-fit" role="img" aria-label={label}>
      <div className="car-plate">
        <div className="car-floor" />
        <Layer src={SRC.shadow} />
        <svg className="car-layer door-shadow" viewBox={`0 0 ${VW} ${VH}`} aria-hidden="true">
          <defs>
            <filter id="nlt-door-blur" x="-20%" y="-50%" width="140%" height="200%">
              <feGaussianBlur stdDeviation="7" />
            </filter>
          </defs>
          <path d="" fill="#000" filter="url(#nlt-door-blur)" />
        </svg>
        <Layer src={SRC.car} />
        <Layer src={SRC.wrap} className="car-wrap" />
        <Layer src={SRC.tint} className="car-tint" />
        <div className="car-layer car-ppf" style={masked(SRC.ppf)}>
          <div className="car-ppf-gloss" />
          <div className="car-ppf-sweep" />
        </div>
        <div className="car-layer car-glint" style={masked(SRC.car)} />
        <div className="car-layer car-squeegee" style={masked(SRC.car)} />
        <Layer src={SRC.aperture} className="car-aperture" />
        <div className="car-layer car-door">
          <Layer src={SRC.door} />
          <Layer src={SRC.tint} className="car-tint" style={{ clipPath: poly(CAR.door) }} />
          <div className="car-layer door-dim" style={masked(SRC.door)} />
          <div className="car-layer door-sheen" style={masked(SRC.door)} />
        </div>
        <svg className="car-layer car-lines" viewBox={`0 0 ${VW} ${VH}`} aria-hidden="true">
          <path className="car-ppf-outline" d={path(CAR.ppf)} />
          <path className="car-ppf-outline" d={path(CAR.mirror)} />
        </svg>
      </div>
    </div>
  );
}
