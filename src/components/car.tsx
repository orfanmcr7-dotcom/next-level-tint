/**
 * Side profile of a sports sedan, drawn for the scroll stage. Light comes from above.
 * Layers the stage animates (selected by class inside the stage's GSAP context):
 *   .car-tint        dark film over the glass (opacity)
 *   .car-interior    seats and wheel seen through the glass (opacity)
 *   .car-wrap-rect   clip rect that reveals the wrapped paint (attr x / width)
 *   .car-squeegee    bright edge that rides the wrap's leading edge (attr x, opacity)
 *   .car-ppf-outline outline of the full-front coverage (DrawSVG)
 *   .car-ppf-film    extra gloss where the film sits (opacity)
 *   .car-ppf-sweep   light sweeping across the film as it goes on (x)
 */

import { CAR_VIEWBOX } from "@/lib/car-geometry";

const BODY =
  "M118,362 C104,358 96,346 95,330 L94,296 C94,276 100,258 112,246 C124,236 140,230 162,226 L176,222 " +
  "C220,214 270,206 316,200 C370,176 430,146 500,130 C560,117 650,112 712,116 C760,120 800,130 836,146 " +
  "C872,164 908,186 944,200 C990,206 1040,212 1078,222 C1104,229 1120,240 1128,256 C1134,270 1135,290 1132,306 " +
  "C1130,330 1122,348 1104,356 L983.4,360 A80,80 0 1 0 840.6,360 L371.4,360 A80,80 0 1 0 228.6,360 L128,362 Z";

const MIRROR = "M906,212 C912,198 944,196 956,206 C962,214 956,224 940,226 C924,228 908,224 906,212 Z";

// Daylight opening: all the side glass as one shape; pillars are drawn over it.
const GLASS =
  "M920,206 C890,188 850,160 812,144 C780,132 740,126 700,126 C640,124 560,128 512,140 " +
  "C470,150 430,170 392,198 C388,202 390,204 398,204 L920,206 Z";

// Full-front PPF coverage: bumper, hood edge, fender and the front arch.
const FRONT_ZONE =
  "M906,210 L944,200 C990,206 1040,212 1078,222 C1104,229 1120,240 1128,256 C1134,270 1135,290 1132,306 " +
  "C1130,330 1122,348 1104,356 L983.4,360 A80,80 0 1 0 840.6,360 L832,352 C838,290 874,236 906,210 Z";

function sector(r0: number, r1: number, a0: number, a1: number) {
  const p = (r: number, a: number) => {
    const t = (a * Math.PI) / 180;
    return `${(r * Math.cos(t)).toFixed(2)},${(r * Math.sin(t)).toFixed(2)}`;
  };
  return `M${p(r1, a0)} A${r1},${r1} 0 0 1 ${p(r1, a1)} L${p(r0, a1)} A${r0},${r0} 0 0 0 ${p(r0, a0)} Z`;
}

const SPOKES = Array.from({ length: 10 }, (_, i) => i * 36);

function Wheel({ cx }: { cx: number }) {
  return (
    <g transform={`translate(${cx} 324)`}>
      <circle r={68} fill="#0b0d10" />
      <circle r={63} fill="none" stroke="#1b1f25" strokeWidth={3} />
      <path d="M-55,-40 A68,68 0 0 1 55,-40" fill="none" stroke="#2b3038" strokeWidth={2} />
      <circle r={52} fill="url(#nlt-rim-lip)" />
      <circle r={48} fill="#121519" />
      <circle r={39} fill="url(#nlt-rotor)" />
      <path d={sector(28, 42, -150, -102)} fill="var(--color-accent)" />
      {SPOKES.map((a) => (
        <path key={a} d="M-2.8,-12 L-4.8,-47 L4.8,-47 L2.8,-12 Z" transform={`rotate(${a})`} fill="url(#nlt-spoke)" />
      ))}
      <circle r={12} fill="#8b939c" />
      <circle r={5} fill="#262b31" />
    </g>
  );
}

function Paint({ fill }: { fill: string }) {
  return (
    <>
      <path d={BODY} fill={fill} />
      <path d={MIRROR} fill={fill} />
    </>
  );
}

export function Car({ className }: { className?: string }) {
  const { x, y, w, h } = CAR_VIEWBOX;
  return (
    <svg className={className} viewBox={`${x} ${y} ${w} ${h}`} role="img" aria-labelledby="nlt-car-title">
      <title id="nlt-car-title">Side view of a sports sedan</title>
      <defs>
        <linearGradient id="nlt-paint-white" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#dfe3e8" />
          <stop offset="0.38" stopColor="#f5f7f9" />
          <stop offset="0.49" stopColor="#ffffff" />
          <stop offset="0.53" stopColor="#d7dce2" />
          <stop offset="0.66" stopColor="#c2c8cf" />
          <stop offset="0.7" stopColor="#e4e8ec" />
          <stop offset="0.75" stopColor="#adb4bc" />
          <stop offset="1" stopColor="#7f8790" />
        </linearGradient>
        <linearGradient id="nlt-paint-wrap" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a476b" />
          <stop offset="0.38" stopColor="#456b98" />
          <stop offset="0.49" stopColor="#5279a8" />
          <stop offset="0.53" stopColor="#30507a" />
          <stop offset="0.66" stopColor="#274467" />
          <stop offset="0.7" stopColor="#3b5f8a" />
          <stop offset="0.75" stopColor="#1f3655" />
          <stop offset="1" stopColor="#132237" />
        </linearGradient>
        <linearGradient id="nlt-lower-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.38" />
        </linearGradient>
        <linearGradient id="nlt-glass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b4c6d4" />
          <stop offset="0.45" stopColor="#6d8395" />
          <stop offset="1" stopColor="#2b3742" />
        </linearGradient>
        <linearGradient id="nlt-glare" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.7" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="nlt-film-gloss" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.34" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="nlt-headlight" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f4fbff" />
          <stop offset="1" stopColor="#7fa6c4" />
        </linearGradient>
        <linearGradient id="nlt-taillight" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6e0d19" />
          <stop offset="1" stopColor="#d22d3f" />
        </linearGradient>
        <radialGradient id="nlt-rim-lip">
          <stop offset="0.86" stopColor="#59616b" />
          <stop offset="0.95" stopColor="#c9d0d7" />
          <stop offset="1" stopColor="#7d858f" />
        </radialGradient>
        <radialGradient id="nlt-rotor">
          <stop offset="0.3" stopColor="#2b3036" />
          <stop offset="1" stopColor="#4a5058" />
        </radialGradient>
        <linearGradient id="nlt-spoke" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#e3e8ed" />
          <stop offset="1" stopColor="#7e8791" />
        </linearGradient>
        <radialGradient id="nlt-ground" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#000" stopOpacity="0.8" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <clipPath id="nlt-body-clip">
          <path d={BODY} />
          <path d={MIRROR} />
        </clipPath>
        <clipPath id="nlt-glass-clip">
          <path d={GLASS} />
        </clipPath>
        <clipPath id="nlt-zone-clip">
          <path d={FRONT_ZONE} />
          <path d={MIRROR} />
        </clipPath>
        <clipPath id="nlt-wrap-clip">
          <rect className="car-wrap-rect" x="1180" y="90" width="0" height="320" />
        </clipPath>
      </defs>

      {/* Ground shadow and tyre contact */}
      <ellipse cx="615" cy="393" rx="575" ry="22" fill="url(#nlt-ground)" />
      <ellipse cx="300" cy="392" rx="70" ry="6" fill="#000" opacity="0.85" />
      <ellipse cx="912" cy="392" rx="70" ry="6" fill="#000" opacity="0.85" />

      {/* Wheel-arch liners */}
      <path d="M228.6,360 A80,80 0 1 1 371.4,360 Z" fill="#050608" />
      <path d="M840.6,360 A80,80 0 1 1 983.4,360 Z" fill="#050608" />

      {/* Factory paint, then the wrap revealed over it */}
      <Paint fill="url(#nlt-paint-white)" />
      <g clipPath="url(#nlt-wrap-clip)">
        <Paint fill="url(#nlt-paint-wrap)" />
      </g>

      {/* Shading shared by both finishes */}
      <g clipPath="url(#nlt-body-clip)">
        <path d="M80,292 C400,284 820,284 1150,294 L1150,380 L80,380 Z" fill="url(#nlt-lower-shade)" />
        <path d="M150,244 C380,232 760,230 1126,254" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="2" />
        <path d="M150,247 C380,235 760,233 1126,257" fill="none" stroke="#000" strokeOpacity="0.18" strokeWidth="2" />
        <path d="M400,314 C560,298 720,292 850,288" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="1.5" />
        <path d="M400,317 C560,301 720,295 850,291" fill="none" stroke="#000" strokeOpacity="0.14" strokeWidth="2" />
        <path d="M200,212 C400,206 700,206 940,210" fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="1.5" />
        <rect className="car-squeegee" x="1180" y="100" width="4" height="270" fill="#eaf6ff" opacity="0" />
      </g>

      {/* PPF: gloss where the film sits, and the light that sweeps across it */}
      <g clipPath="url(#nlt-zone-clip)">
        <g className="car-ppf-film" opacity="0">
          <rect x="800" y="190" width="350" height="180" fill="url(#nlt-film-gloss)" />
        </g>
        <g className="car-ppf-sweep">
          <rect x="1320" y="180" width="120" height="200" fill="url(#nlt-glare)" transform="skewX(-18)" opacity="0.85" />
        </g>
      </g>

      {/* Details */}
      <path d="M371,346 L841,346 L841,360 L371,360 Z" fill="#14171b" />
      <path d="M906,210 C874,236 838,290 832,352" fill="none" stroke="#0a0c0f" strokeOpacity="0.55" strokeWidth="1.6" />
      <path d="M648,208 L644,352" fill="none" stroke="#0a0c0f" strokeOpacity="0.55" strokeWidth="1.6" />
      <path d="M470,206 C462,260 444,312 414,350" fill="none" stroke="#0a0c0f" strokeOpacity="0.55" strokeWidth="1.6" />
      <rect x="754" y="232" width="46" height="8" rx="4" fill="#15181c" />
      <rect x="556" y="232" width="42" height="8" rx="4" fill="#15181c" />
      <path d="M924,226 L940,226 L936,212 L926,212 Z" fill="#0c0e11" />
      <path d="M908,214 C918,226 944,226 956,212" fill="none" stroke="#000" strokeOpacity="0.35" strokeWidth="2" />
      <path d="M1056,228 C1086,229 1110,236 1126,250 L1120,257 C1100,247 1080,241 1054,238 Z" fill="url(#nlt-headlight)" />
      <path d="M1060,232 C1088,233 1108,239 1122,250" fill="none" stroke="#e6f6ff" strokeWidth="2" />
      <path d="M110,246 C126,236 150,229 178,225 L180,233 C154,236 132,241 114,252 Z" fill="url(#nlt-taillight)" />
      <path d="M114,247 C132,238 154,232 178,229" fill="none" stroke="#ff7480" strokeWidth="1.5" />
      <path d="M1052,344 C1084,342 1110,338 1126,326 L1128,342 C1114,354 1084,358 1052,358 Z" fill="#0b0d10" />
      <path d="M98,336 C120,342 150,346 186,348 L188,360 L126,362 C110,358 100,350 98,336 Z" fill="#0b0d10" />

      {/* Glass: sky reflection, cabin, tint film, glare, trim and pillars */}
      <g clipPath="url(#nlt-glass-clip)">
        <rect x="380" y="118" width="560" height="96" fill="url(#nlt-glass)" />
        <g className="car-interior">
          <path d="M670,178 L716,176 L720,210 L664,210 Z" fill="#262b31" />
          <path d="M676,152 C676,144 700,142 706,150 L708,178 C700,182 684,182 678,178 Z" fill="#323840" />
          <path d="M512,186 L556,184 L560,210 L506,210 Z" fill="#262b31" />
          <path d="M520,166 C520,158 542,156 548,164 L550,186 C542,190 528,190 522,186 Z" fill="#323840" />
          <ellipse cx="830" cy="186" rx="7" ry="24" transform="rotate(-18 830 186)" fill="none" stroke="#252a30" strokeWidth="6" />
          <path d="M840,200 C870,194 900,196 918,204 L918,210 L840,210 Z" fill="#1c2025" />
        </g>
        <rect className="car-tint" x="380" y="118" width="560" height="96" fill="#04060a" opacity="0.12" />
        <path d="M566,124 L642,124 L560,210 L484,210 Z" fill="#fff" opacity="0.12" />
        <path d="M770,124 L800,124 L718,210 L688,210 Z" fill="#fff" opacity="0.08" />
      </g>
      <path d={GLASS} fill="none" stroke="#0a0c0f" strokeWidth="3" />
      <path d="M640,124 L656,123 L652,207 L636,207 Z" fill="#0a0c0f" />
      <path d="M468,150 L478,146 L470,205 L460,205 Z" fill="#0a0c0f" />

      <Wheel cx={300} />
      <Wheel cx={912} />

      {/* Coverage outline, drawn on during the PPF beat */}
      <path className="car-ppf-outline" d={FRONT_ZONE} fill="none" stroke="var(--color-accent)" strokeWidth="2.5" strokeLinejoin="round" opacity="0" />
      <path className="car-ppf-outline" d={MIRROR} fill="none" stroke="var(--color-accent)" strokeWidth="2" opacity="0" />
    </svg>
  );
}
