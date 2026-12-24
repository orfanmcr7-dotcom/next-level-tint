/** GLSL for the scene. All colours come in as linear uniforms; the output pass tone-maps. */

const NOISE = /* glsl */ `
float nlHash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float nlNoise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(nlHash(i + vec3(0, 0, 0)), nlHash(i + vec3(1, 0, 0)), f.x),
                 mix(nlHash(i + vec3(0, 1, 0)), nlHash(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(nlHash(i + vec3(0, 0, 1)), nlHash(i + vec3(1, 0, 1)), f.x),
                 mix(nlHash(i + vec3(0, 1, 1)), nlHash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float nlFbm(vec3 p) {
  float a = 0.5, s = 0.0;
  for (int i = 0; i < 4; i++) { s += a * nlNoise(p); p = p * 2.03 + 11.7; a *= 0.5; }
  return s;
}
`;

/* ------------------------------------------------------------------ backdrop */

export const skyVertex = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = position;
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = p.xyww;
}
`;

/**
 * A breathing field of liquid metal with one molten ribbon of light wrapped around the horizon,
 * or, in the studios, the visitor's backdrop: 1 galaxy, 2 night sky, 3 aurora, 4 sunset,
 * 5 their own color, faded in by uSkyMix.
 */
export const skyFragment = /* glsl */ `
uniform float uTime;
uniform float uHue;
uniform float uFlare;
uniform vec3 uWarm;
uniform vec3 uWarmHot;
uniform vec3 uCool;
uniform vec3 uCoolHot;
uniform float uSkyMode;
uniform float uSkyMix;
uniform vec3 uSkyCol;
varying vec3 vDir;
${NOISE}
/** Stars on a grid of cells round the sky: a share of cells hold one, never smaller than a pixel. */
float nlStars(vec3 d, float scale, float share, float t) {
  vec3 p = d * scale;
  vec3 c = floor(p);
  float h = nlHash(c);
  float px = length(fwidth(p));
  if (h < 1.0 - share) return 0.0;
  vec3 o = vec3(nlHash(c + 3.1), nlHash(c + 7.7), nlHash(c + 11.3)) * 0.6 + 0.2;
  float r = length(fract(p) - o);
  float size = 0.05 + 0.09 * nlHash(c + 5.5);
  float big = max(size, px * 0.9);
  float twinkle = 0.7 + 0.3 * sin(t * (0.8 + 2.5 * nlHash(c + 9.1)) + h * 40.0);
  return smoothstep(big, big * 0.2, r) * (size / big) * twinkle * (0.35 + 0.65 * fract(h * 13.7));
}
vec3 nlMolten(vec3 d, float az, float el, float t) {
  float breath = 0.78 + 0.22 * sin(t * 0.85);
  // Liquid metal: domain-warped noise that slowly folds over itself.
  vec3 q = d * 2.4 + vec3(0.0, t * 0.025, t * 0.01);
  float warp = nlFbm(q + 1.6 * nlFbm(q * 1.3 + vec3(t * 0.04, 0.0, -t * 0.03)));
  // The ribbon: one long undulating band of light around the horizon.
  float curve = 0.16 + 0.2 * sin(az + 0.9) + 0.07 * sin(az * 2.0 - t * 0.06) + (warp - 0.5) * 0.3;
  float dist = el - curve;
  float core = exp(-dist * dist / 0.0016);
  float glow = exp(-dist * dist / 0.03);
  float halo = exp(-dist * dist / 0.25);
  vec3 base = mix(uWarm, uCool, uHue);
  vec3 hot = mix(uWarmHot, uCoolHot, uHue);
  vec3 col = vec3(0.004, 0.0045, 0.006);
  col += base * halo * 0.035 * breath;
  col += base * glow * (0.04 + 0.12 * warp) * breath;
  col += hot * core * (0.5 + 1.1 * warp) * breath * uFlare;
  // Molten sheen in the metal itself, strongest near the ribbon.
  float sheen = smoothstep(0.6, 0.85, warp) * (0.15 + halo);
  col += base * sheen * 0.05 * breath;
  return col;
}
// The studio cameras look a little down at the car, so only a strip of sky from just under the
// horizon to a few degrees over it is ever on screen. The backdrops are drawn against e, which
// stretches that strip to 0-1: 0 where the floor fades out, 1 at the top of a tall phone screen.
vec3 nlNight(vec3 d, float e, float t, float stars) {
  vec3 col = mix(vec3(0.03, 0.05, 0.11), vec3(0.003, 0.006, 0.02), smoothstep(0.0, 1.1, e));
  col += vec3(0.05, 0.065, 0.11) * exp(-max(e, 0.0) * 6.0);
  float s = nlStars(d, 170.0, 0.12, t) * 1.3 + nlStars(d, 400.0, 0.14, t) * 0.5;
  return col + vec3(0.9, 0.93, 1.0) * s * smoothstep(0.05, 0.35, e) * 1.5 * stars;
}
vec3 nlBackdrop(vec3 d, float az, float el, float t) {
  float e = (el + 0.14) * 3.0;
  if (uSkyMode < 1.5) {
    // Galaxy: the Milky Way rising and falling along the horizon, violet and blue nebula round
    // it, dark dust lanes through it, and two layers of stars.
    float bandC = 0.55 + 0.32 * sin(az * 1.0 + 0.6) + 0.1 * sin(az * 3.0);
    float band = exp(-pow((e - bandC) / 0.32, 2.0));
    float n = nlFbm(d * 1.8 + vec3(t * 0.004, 0.0, 0.0));
    float n2 = nlFbm(d * 4.2 - 4.0);
    float n3 = nlFbm(d * 9.0 + 2.0);
    vec3 col = vec3(0.006, 0.004, 0.016);
    col += mix(vec3(0.3, 0.06, 0.55), vec3(0.04, 0.2, 0.62), smoothstep(0.35, 0.7, n2)) * smoothstep(0.38, 0.78, n) * (0.3 + 0.7 * band) * 0.45;
    col += vec3(0.85, 0.22, 0.6) * pow(smoothstep(0.5, 0.85, n2), 2.0) * (0.2 + band) * 0.28;
    col += vec3(0.95, 0.85, 1.0) * band * (0.06 + 0.18 * smoothstep(0.3, 0.75, n3));
    col *= 1.0 - 0.75 * band * smoothstep(0.52, 0.68, n3);
    float s = nlStars(d, 170.0, 0.1, t) * 1.4 + nlStars(d, 380.0, 0.08 + 0.3 * band, t) * 0.55;
    return col + vec3(0.85, 0.9, 1.0) * s * 1.6 * smoothstep(-0.1, 0.2, e);
  }
  if (uSkyMode < 2.5) {
    // Night sky, with a moon low over the far side of the turntable, just right of the car.
    vec3 col = nlNight(d, e, t, 1.0);
    vec3 md = normalize(vec3(-0.407, 0.035, -0.914));
    float m = dot(d, md);
    float disc = smoothstep(0.99972, 0.99979, m);
    float face = 0.82 + 0.25 * nlFbm(d * 160.0) - 0.12 * smoothstep(0.55, 0.75, nlFbm(d * 60.0 + 3.0));
    return col * (1.0 - disc) + vec3(1.0, 0.96, 0.88) * disc * face * 2.2 + vec3(0.22, 0.28, 0.42) * pow(max(m, 0.0), 900.0) * 0.6;
  }
  if (uSkyMode < 3.5) {
    // Aurora: folds of green light with a sharp lower hem, fine rays rising from it and
    // fading to violet at the top, drifting over a night sky.
    vec3 col = nlNight(d, e, t, 0.8);
    float hem = 0.22 + 0.14 * sin(az * 2.0 + t * 0.05) + 0.16 * (nlFbm(vec3(az * 2.5, t * 0.03, 0.0)) - 0.5);
    float up = e - hem;
    float glow = smoothstep(-0.03, 0.03, up) * exp(-max(up, 0.0) * 2.4);
    float rays = 0.45 + 0.55 * nlNoise(vec3(az * 70.0, t * 0.15, up * 1.5));
    float folds = smoothstep(0.25, 0.75, nlFbm(vec3(az * 4.0, t * 0.04, 3.0)));
    vec3 tone = mix(vec3(0.1, 0.95, 0.5), vec3(0.08, 0.6, 0.75), smoothstep(0.05, 0.3, up));
    tone = mix(tone, vec3(0.5, 0.18, 0.75), smoothstep(0.25, 0.7, up));
    return col + tone * glow * rays * folds * 0.5;
  }
  if (uSkyMode < 4.5) {
    // Sunset: an orange horizon through pink to deep blue at the top, the sun just gone down
    // left of the car, the first stars out.
    vec3 col = mix(vec3(0.85, 0.3, 0.08), vec3(0.45, 0.1, 0.32), smoothstep(0.05, 0.55, e));
    col = mix(col, vec3(0.03, 0.035, 0.12), smoothstep(0.45, 1.2, e)) * 0.45;
    float sun = max(dot(d, normalize(vec3(-0.83, -0.06, -0.56))), 0.0);
    col += vec3(1.0, 0.45, 0.12) * (pow(sun, 60.0) * 0.8 + pow(sun, 8.0) * 0.12);
    return col + vec3(0.9, 0.9, 1.0) * nlStars(d, 170.0, 0.07, t) * smoothstep(0.6, 1.0, e);
  }
  // The visitor's color: brightest at the horizon, falling off toward the top.
  return uSkyCol * mix(1.0, 0.35, smoothstep(0.0, 1.2, e)) * (0.6 + 0.4 * exp(-abs(e) * 3.0));
}
void main() {
  vec3 d = normalize(vDir);
  float az = atan(d.x, d.z);
  float el = asin(clamp(d.y, -1.0, 1.0));
  vec3 col = vec3(0.0);
  if (uSkyMix < 0.999) col = nlMolten(d, az, el, uTime);
  if (uSkyMix > 0.001) col = mix(col, nlBackdrop(d, az, el, uTime), uSkyMix);
  // Darker toward the zenith and under the floor.
  col *= mix(smoothstep(1.45, 0.1, el) * smoothstep(-0.35, 0.02, el), smoothstep(-0.5, -0.12, el), uSkyMix) * 0.95 + 0.05;
  gl_FragColor = vec4(col, 1.0);
}
`;

/* ------------------------------------------------------------------ floor */

export const floorVertex = /* glsl */ `
varying vec3 vP;
void main() {
  vP = (modelMatrix * vec4(position, 1.0)).xyz;
  gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0);
}
`;

export const floorFragment = /* glsl */ `
uniform float uTime;
uniform float uHue;
uniform vec3 uWarm;
uniform vec3 uCool;
uniform float uSkyMix;
uniform vec3 uFloorCol;
varying vec3 vP;
void main() {
  float r = length(vP.xz);
  vec3 base = mix(mix(uWarm, uCool, uHue), uFloorCol, uSkyMix);
  float breath = 0.8 + 0.2 * sin(uTime * 0.85);
  vec3 col = vec3(0.006, 0.0065, 0.008);
  // A pool of forge light under the car.
  col += base * exp(-r * r / 7.0) * 0.16 * breath;
  // The turntable ring, with a faint glow either side.
  float ring = abs(r - 3.7);
  col += base * (exp(-ring * ring / 0.00012) * 0.9 + exp(-ring * ring / 0.05) * 0.05) * breath;
  float a = 1.0 - smoothstep(5.0, 15.0, r);
  gl_FragColor = vec4(col, a);
}
`;

/* ------------------------------------------------------------------ sparks */

export const sparkVertex = /* glsl */ `
attribute vec4 aSeed;
uniform float uTime;
uniform float uAmount;
uniform float uStir;
uniform float uPixel;
varying float vHeat;
varying float vAlpha;
void main() {
  float speed = mix(0.045, 0.11, aSeed.z);
  float life = fract(uTime * speed + aSeed.x);
  float spin = (aSeed.w - 0.5) * 0.25 + uStir * 0.25 * sign(aSeed.w - 0.5);
  float ang = aSeed.y * 6.2831853 + uTime * spin + life * 1.4 * (aSeed.z - 0.5);
  float rad = mix(2.3, 7.5, pow(aSeed.w, 0.8)) + life * (0.6 + uStir * 0.6);
  vec3 p = vec3(cos(ang) * rad, life * mix(2.0, 6.0, aSeed.z), sin(ang) * rad);
  p.x += sin(life * 8.0 + aSeed.y * 31.0) * 0.18;
  p.z += cos(life * 6.0 + aSeed.x * 23.0) * 0.18;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float size = mix(1.2, 3.6, aSeed.x * aSeed.w) * (1.0 - life * 0.55);
  gl_PointSize = size * uPixel * (7.0 / max(0.5, -mv.z));
  vHeat = 1.0 - life;
  float on = step(aSeed.w, uAmount * 0.66);
  vAlpha = smoothstep(0.0, 0.06, life) * smoothstep(1.0, 0.5, life) * on;
}
`;

export const sparkFragment = /* glsl */ `
uniform float uHue;
varying float vHeat;
varying float vAlpha;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float a = smoothstep(0.5, 0.0, length(c));
  a *= a;
  vec3 forge = mix(vec3(1.0, 0.28, 0.06), vec3(1.0, 0.82, 0.5), vHeat * vHeat);
  vec3 ice = mix(vec3(0.12, 0.3, 1.0), vec3(0.6, 0.9, 1.0), vHeat * vHeat);
  vec3 col = mix(forge, ice, uHue);
  gl_FragColor = vec4(col * a * vAlpha * 2.4, 1.0);
}
`;

/* ------------------------------------------------------------------ car material patches */

/** Shared by every car material: world position, and the molten pour that reveals the car. */
export const carVertexHead = /* glsl */ `
#include <common>
varying vec3 vNlPos;
`;
export const carVertexWorld = /* glsl */ `
#include <worldpos_vertex>
vNlPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
`;

export const carFragmentHead = /* glsl */ `
#include <common>
varying vec3 vNlPos;
uniform float uTime;
uniform float uReveal;
uniform vec2 uY;
uniform vec3 uHot;
uniform vec3 uTeal;
// PPF studio: how lit each part is (0 bumper, 1 hood, 2 fenders, 3 mirrors / 4 headlights,
// 5 doors, 6 rockers, 7 rear bumper), whole body, overall strength, seconds since the pick.
uniform vec4 uPartA;
uniform vec4 uPartB;
uniform vec3 uPartC;
// What this material is: 0 not bodywork, 1 paint, 2 dark trim panels, 3 headlight lenses,
// 4 and 5 the paint and trim on the mirror caps.
uniform float uCabin;
uniform float uKind;
// Every pattern below is laid out on the Range Rover. Another body maps its points onto the
// Range Rover first: across by half-width, up through the bottom of the side glass to the roof,
// and along through the back and front ends of the side glass to the bumpers. Identity on the
// Range Rover itself.
uniform vec2 uMapX;
uniform vec4 uMapY;
uniform vec4 uMapZ;
uniform vec4 uMapZR;
${NOISE}
float nlBand(float v, float a, float b, float s) {
  return smoothstep(a - s, a + s, v) * (1.0 - smoothstep(b - s, b + s, v));
}
float nlKnots(float v, vec4 a, vec4 b) {
  if (v < a.y) return b.x + (v - a.x) * (b.y - b.x) / max(a.y - a.x, 1e-3);
  if (v < a.z) return b.y + (v - a.y) * (b.z - b.y) / max(a.z - a.y, 1e-3);
  return b.z + (v - a.z) * (b.w - b.z) / max(a.w - a.z, 1e-3);
}
vec3 nlRR(vec3 p) {
  float y = p.y < uMapY.x ? p.y * uMapY.z / max(uMapY.x, 1e-3) : uMapY.z + (p.y - uMapY.x) * (uMapY.w - uMapY.z) / max(uMapY.y - uMapY.x, 1e-3);
  return vec3(p.x * uMapX.y / max(uMapX.x, 1e-3), y, nlKnots(p.z, uMapZ, uMapZR));
}
/**
 * Where each PPF part is on the Range Rover, in metres as the scene places it (x across, y up,
 * z along, the nose at +z): bumper ahead of the front wheel arch (z 1.78) and below the
 * headlights (y 0.81), the clamshell hood above y 0.91, both doors between z -1.25 and 0.81
 * from the lower door panels (y 0.38) up to the glass, rear bumper behind z -1.9 and below
 * the tailgate (y 0.71).
 */
vec2 nlParts(vec3 p, vec3 n) {
  float lamp = step(2.5, uKind) * step(uKind, 3.5);
  float mirrors = step(3.5, uKind);
  float body = step(0.5, uKind) * (1.0 - lamp) * (1.0 - mirrors);
  float ax = abs(p.x);
  float bumper = body * smoothstep(1.75, 1.8, p.z) * (1.0 - smoothstep(0.79, 0.83, p.y));
  float hood = body * nlBand(p.z, 0.78, 2.25, 0.02) * (1.0 - smoothstep(0.82, 0.86, ax)) * smoothstep(0.25, 0.55, n.y) * smoothstep(0.88, 0.92, p.y);
  float fenders = body * nlBand(p.z, 0.82, 1.9, 0.02) * smoothstep(0.64, 0.72, ax) * nlBand(p.y, 0.3, 1.0, 0.02) * (1.0 - bumper) * (1.0 - hood);
  float doors = body * nlBand(p.z, -1.25, 0.8, 0.015) * smoothstep(0.66, 0.7, ax) * nlBand(p.y, 0.39, 1.15, 0.015);
  float rockers = body * nlBand(p.z, -1.25, 0.8, 0.02) * smoothstep(0.66, 0.7, ax) * (1.0 - smoothstep(0.37, 0.41, p.y));
  float rear = body * (1.0 - smoothstep(-1.9, -1.84, p.z)) * (1.0 - smoothstep(0.69, 0.74, p.y));
  // The lamps are thin strips, so the paint just round them lights up with them.
  float lampArea = body * nlBand(ax, 0.36, 0.82, 0.02) * nlBand(p.y, 0.79, 0.97, 0.015) * smoothstep(1.56, 1.62, p.z);
  float m = max(max(bumper * uPartA.x, hood * uPartA.y), max(fenders * uPartA.z, lampArea * uPartB.x));
  m = max(m, max(doors * uPartB.y, max(rockers * uPartB.z, rear * uPartB.w)));
  m = max(m, body * uPartC.x);
  // Whole pieces (mirror caps, lamp lenses) have no edge inside them to outline; they glow instead.
  float whole = max(mirrors * max(uPartA.w, uPartC.x), lamp * uPartB.x);
  return vec2(m, whole);
}
`;

/** Inserted at the top of main(): the car pours in from the floor up, its edge glowing. */
export const carRevealClip = /* glsl */ `
#include <clipping_planes_fragment>
float nlEdge = mix(uY.x - 0.35, uY.y + 0.35, uReveal) + (nlNoise(vNlPos * 3.0) - 0.5) * 0.3;
if (vNlPos.y > nlEdge) discard;
float nlRim = (1.0 - smoothstep(0.0, 0.16, nlEdge - vNlPos.y)) * step(uReveal, 0.999);
`;

export const carRevealGlow = /* glsl */ `
#include <emissivemap_fragment>
totalEmissiveRadiance += uHot * nlRim * 7.0;
// PPF studio: the picked part takes a teal film sheen, a crisp install line round its
// edge, a slow scan across it, and a flash when it's first picked.
if (uPartC.y > 0.001 && uKind > 0.5) {
  // The panel's own shape, not its flake normal map, so part edges stay clean.
  vec3 nlNW = normalize((vec4(vNormal, 0.0) * viewMatrix).xyz);
  vec2 nlMM = nlParts(vNlPos, nlNW);
  float nlM = max(nlMM.x, nlMM.y);
  float nlEdgeLine = clamp(fwidth(nlMM.x) * 3.5, 0.0, 1.0) * step(0.02, nlMM.x);
  float nlF = pow(1.0 - clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0), 2.0);
  float nlScan = exp(-abs(fract(vNlPos.z * 0.45 + vNlPos.y * 0.3 - uTime * 0.22) - 0.5) * 40.0);
  float nlFlash = exp(-uPartC.z * 2.5);
  float nlPulse = 0.85 + 0.15 * sin(uTime * 2.2);
  totalEmissiveRadiance += uTeal * uPartC.y * (nlM * (0.015 + 0.2 * nlF + 0.14 * nlScan + 0.4 * nlFlash) * nlPulse + nlEdgeLine * 1.5 + nlMM.y * (0.05 + 1.1 * nlF) * nlPulse);
}
#ifndef NL_GLASS
// Tint close-ups: a soft showroom light inside the cabin, so the seats show through clear
// glass and each darker film hides more of them.
if (uCabin > 0.001 && uKind < 0.5) {
  vec3 nlCW = normalize((vec4(vNormal, 0.0) * viewMatrix).xyz);
  vec3 nlCP = nlRR(vNlPos);
  float nlIn = (1.0 - smoothstep(0.66, 0.74, abs(nlCP.x))) * nlBand(nlCP.y, 0.33, 1.5, 0.06) * nlBand(nlCP.z, -1.95, 0.95, 0.08);
  vec3 nlL = normalize(vec3(0.0, 1.45, -0.4) - nlCP);
  float nlLit = 0.25 + 0.75 * max(dot(nlCW, nlL), 0.0);
  // Soft cap, so chrome handles and pale trim glow like the seats rather than blowing out.
  vec3 nlLift = diffuseColor.rgb * 3.4;
  nlLift /= 1.0 + nlLift / 0.6;
  totalEmissiveRadiance += uCabin * nlIn * nlLit * (nlLift + vec3(0.07, 0.06, 0.048));
}
#endif
`;

/** Paint only: wrap colors and finishes, PPF, coating and the slow liquid ripple. */
export const paintFragmentHead = /* glsl */ `
uniform float uWrap;
uniform float uFilm;
uniform float uPPF;
uniform float uGloss;
uniform float uLiquid;
uniform float uPpfZ;
uniform vec2 uZ;
uniform vec3 uColA;
uniform vec3 uColB;
uniform vec3 uFlipA;
uniform vec3 uFlipB;
uniform vec3 uFinA; // roughness, metalness, clearcoat
uniform vec3 uFinB;
// Surface texture of each film: 0 plain, 1 metallic flake, 2 carbon fiber, 3 brushed,
// 4 sparkle, 5 Matrix.
uniform float uTexA;
uniform float uTexB;
// Freestyle designs: which pattern (0 none), and the accent film's color, flip color, finish
// and texture, before (A) and after (B) the change.
uniform float uDesA;
uniform float uDesB;
uniform vec3 uAccA;
uniform vec3 uAccB;
uniform vec3 uAccFlipA;
uniform vec3 uAccFlipB;
uniform vec3 uAccFinA;
uniform vec3 uAccFinB;
uniform float uAccTexA;
uniform float uAccTexB;
// The visitor's own text on both sides: an alpha mask, how much it shows, its color, and the
// box on the doors it fills (z from, z to, y from, y to).
uniform sampler2D uText;
uniform float uTextOn;
uniform vec3 uTextCol;
uniform vec4 uTextBox;

/** 0 to 1 across an edge at d = 0, about a pixel wide (d in metres). */
float nlAA(float d) {
  float w = max(fwidth(d), 1e-4) * 0.8;
  return smoothstep(-w, w, d);
}
/** A flat 2D position on the panel: the two axes it faces least along. */
vec2 nlFlat(vec3 p, vec3 n) {
  vec3 a = abs(n);
  if (a.x > a.y && a.x > a.z) return p.zy;
  if (a.y > a.z) return p.zx;
  return p.xy;
}
/** Distance to a hexagon's edge from inside it, and the hexagon's id. */
vec3 nlHex(vec2 uv) {
  const vec2 r = vec2(1.0, 1.7320508);
  vec2 h = r * 0.5;
  vec2 a = mod(uv, r) - h;
  vec2 b = mod(uv - h, r) - h;
  vec2 g = dot(a, a) < dot(b, b) ? a : b;
  vec2 id = uv - g;
  vec2 q = abs(g);
  float edge = 0.5 - max(dot(q, normalize(r)), q.x);
  return vec3(edge, id);
}
/**
 * How much of the accent film covers this spot for a design: 0 the base film, 1 the accent,
 * 0.5 a mid tone (camo's third color). In metres on the Range Rover (x across, y up, z along,
 * nose at +z, roof near y 1.6), using the panel's facing n.
 */
float nlDesign(float id, vec3 p, vec3 n) {
  float ax = abs(p.x);
  float side = smoothstep(0.45, 0.65, abs(n.x));
  if (id < 1.5) {
    // Twin stripes nose to tail over the hood, roof and tailgate.
    return nlAA(ax - 0.055) * nlAA(0.175 - ax) * (1.0 - side);
  }
  if (id < 2.5) {
    // A spear down each side, widest at the back, tapering out on the front door, with a pinline over it.
    float t = clamp((p.z + 2.25) / 3.15, 0.0, 1.2);
    float yc = 0.64 + 0.05 * t;
    float hw = 0.12 * pow(max(0.0, 1.0 - t), 0.7);
    float spear = nlAA(hw - abs(p.y - yc));
    float pin = nlAA(0.007 - abs(p.y - (yc + 0.12 * pow(max(0.0, 1.0 - t * 0.85), 0.7) + 0.035))) * step(t, 1.05);
    return max(spear, pin) * side;
  }
  if (id < 3.5) {
    // Two-tone split: everything above the shoulder line (the hood too) and the mirror caps.
    float hood = smoothstep(0.78, 0.82, p.z) * smoothstep(0.35, 0.55, n.y) * smoothstep(0.86, 0.9, p.y);
    return max(max(nlAA(p.y - 0.96), hood), step(3.5, uKind));
  }
  if (id < 4.5) {
    // Hood and roof.
    float hood = smoothstep(0.78, 0.82, p.z) * (1.0 - smoothstep(0.82, 0.86, ax)) * smoothstep(0.25, 0.55, n.y) * smoothstep(0.88, 0.92, p.y);
    float roof = smoothstep(1.4, 1.44, p.y) * smoothstep(0.45, 0.65, n.y);
    return max(hood, roof);
  }
  if (id < 5.5) {
    // Coachline: a fine double pinstripe along the shoulder.
    float l1 = nlAA(0.012 - abs(p.y - 0.995));
    float l2 = nlAA(0.006 - abs(p.y - 1.032));
    return max(l1, l2) * side * nlAA(2.05 - abs(p.z + 0.05));
  }
  if (id < 6.5) {
    // Three slashes leaning back over the rear doors.
    float zl = p.z + (p.y - 0.75) * 0.75;
    float m = 0.0;
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      float bar = nlAA(0.06 - abs(zl - (-0.62 - 0.25 * fi)));
      m = max(m, bar * nlAA(p.y - (0.42 + 0.08 * fi)) * nlAA((1.04 - 0.07 * fi) - p.y));
    }
    return m * side;
  }
  if (id < 7.5) {
    // Halftone dots growing from nothing at the front to solid at the back.
    vec2 uv = nlFlat(p, n) / 0.05;
    vec2 f = fract(uv) - 0.5;
    float r = (1.0 - smoothstep(-1.9, 1.3, p.z)) * 0.78;
    return nlAA((r - length(f)) * 0.05);
  }
  if (id < 8.5) {
    // Pixel camo in three tones.
    vec3 q = floor(p / 0.085);
    float v = nlNoise(q * 0.21 + 3.1) * 0.75 + nlHash(q + 17.0) * 0.25;
    return v < 0.42 ? 0.0 : v < 0.6 ? 0.5 : 1.0;
  }
  if (id < 9.5) {
    // Urban camo: soft blobs in three tones.
    float v = nlFbm(p * 1.5 + 7.0);
    return 0.5 * nlAA(v - 0.47) + 0.5 * nlAA(v - 0.6);
  }
  if (id < 10.5) {
    // Shattered: shards of all three tones at the back, breaking up toward the nose.
    vec3 s = p * vec3(2.6, 2.0, 1.4);
    vec3 c = floor(s);
    float best = 9.0;
    vec3 cell = c;
    for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) for (int k = -1; k <= 1; k++) {
      vec3 g = c + vec3(float(i), float(j), float(k));
      vec3 o = g + vec3(nlHash(g), nlHash(g + 7.1), nlHash(g + 13.7));
      float d = dot(s - o, s - o);
      if (d < best) { best = d; cell = g; }
    }
    float h = nlHash(cell + 3.3);
    float cz = cell.z / 1.4;
    float keep = step(h * 0.999, 1.0 - smoothstep(-1.8, 1.2, cz));
    float tone = nlHash(cell + 9.9) < 0.55 ? 1.0 : 0.5;
    return keep * tone;
  }
  if (id < 11.5) {
    // Topographic contour lines.
    float v = nlFbm(p * 0.75 + 2.0) * 14.0;
    float d = abs(fract(v + 0.5) - 0.5) / max(fwidth(v), 1e-4);
    return 1.0 - smoothstep(0.6, 1.6, d);
  }
  // Hive: a honeycomb outline over the body, cells filling in toward the back.
  vec3 hx = nlHex(nlFlat(p, n) / 0.07);
  float edge = 1.0 - nlAA(hx.x * 0.07 - 0.0045);
  float fill = step(nlHash(vec3(hx.yz, 2.0)), 1.0 - smoothstep(-1.9, 0.9, p.z));
  return max(edge, fill);
}

vec3 nlFlow(vec3 p, float t) {
  return vec3(
    sin(p.y * 4.1 + t * 0.9 + sin(p.z * 2.7 + t * 0.5)),
    sin(p.z * 3.3 - t * 0.7 + sin(p.x * 3.1)),
    sin(p.x * 3.7 + t * 0.6 + sin(p.y * 2.3 - t * 0.4))
  );
}
`;

/**
 * Where the new wrap has reached (it goes on from the tail toward the nose), then the
 * film's surface: carbon weave, brushed grain, glitter or Matrix dimples, laid out on the
 * plane each panel mostly faces and faded out where they'd shimmer smaller than a pixel.
 */
export const paintColor = /* glsl */ `
#include <color_fragment>
float nlWrapEdge = mix(uZ.x - 0.25, uZ.y + 0.25, uWrap);
float nlWrapped = 1.0 - smoothstep(nlWrapEdge - 0.03, nlWrapEdge + 0.03, vNlPos.z);
// World-space facing. Some panels in the model are wound inside out (every material is
// double-sided), so flip by the side being drawn, as three.js does for lighting.
vec3 nlNW = normalize((vec4(vNormal, 0.0) * viewMatrix).xyz) * (gl_FrontFacing ? 1.0 : -1.0);
float nlDes = nlWrapped > 0.5 ? uDesB : uDesA;
vec3 nlP = nlRR(vNlPos);
float nlAcc = nlDes > 0.5 ? nlDesign(nlDes, nlP, nlNW) : 0.0;
vec3 nlFin = mix(mix(uFinA, uAccFinA, nlAcc), mix(uFinB, uAccFinB, nlAcc), nlWrapped);

float nlTex = nlAcc > 0.5 ? (nlWrapped > 0.5 ? uAccTexB : uAccTexA) : (nlWrapped > 0.5 ? uTexB : uTexA);
vec2 nlBump = vec2(0.0);
float nlShade = 1.0;
float nlRough = 0.0;
float nlSpark = 0.0;
vec3 nlU = vec3(1.0, 0.0, 0.0);
vec3 nlV = vec3(0.0, 1.0, 0.0);
if (nlTex > 0.5) {
  vec3 nlNW0 = normalize((vec4(vNormal, 0.0) * viewMatrix).xyz);
  vec3 nlAx = abs(nlNW0);
  if (nlAx.x > nlAx.y && nlAx.x > nlAx.z) { nlU = vec3(0.0, 0.0, 1.0); nlV = vec3(0.0, 1.0, 0.0); }
  else if (nlAx.y > nlAx.z) { nlU = vec3(0.0, 0.0, 1.0); nlV = vec3(1.0, 0.0, 0.0); }
  vec2 nlUV = vec2(dot(vNlPos, nlU), dot(vNlPos, nlV));
  if (nlTex < 1.5 || (nlTex > 3.5 && nlTex < 4.5)) {
    // Flake: a few cells catch the light at random, more of them for sparkle films.
    float big = step(3.5, nlTex);
    vec2 g = nlUV / mix(0.0035, 0.005, big);
    vec2 c = floor(g);
    float h = nlHash(vec3(c, 3.0));
    float fw = max(fwidth(g.x), fwidth(g.y));
    float fade = 1.0 - smoothstep(0.35, 1.1, fw);
    vec3 fn = normalize(nlNW0 + (vec3(nlHash(vec3(c, 5.0)), nlHash(vec3(c, 9.0)), nlHash(vec3(c, 13.0))) - 0.5) * 0.9);
    vec3 vw = normalize(cameraPosition - vNlPos);
    vec3 r = reflect(-vw, fn);
    float glint = pow(max(0.0, r.y), mix(80.0, 50.0, big)) + pow(max(0.0, dot(r, normalize(vec3(-0.8, 0.35, 0.3)))), 90.0) * 0.6;
    nlSpark = glint * step(mix(0.9, 0.78, big), h) * fade * mix(0.25, 0.8, big);
    nlShade = 1.0 + (h - 0.5) * mix(0.05, 0.25, big) * fade;
  } else if (nlTex < 2.5) {
    // Carbon fiber, 2x2 twill: each cell's tows run one way or the other in diagonal steps.
    vec2 g = nlUV / 0.016;
    vec2 c = floor(g);
    vec2 f = fract(g);
    float dir = step(2.0, mod(c.x + c.y, 4.0));
    float across = mix(f.y, f.x, dir) * 2.0 - 1.0;
    float fw = max(fwidth(g.x), fwidth(g.y));
    float fade = 1.0 - smoothstep(0.35, 0.95, fw);
    nlBump = mix(vec2(0.0, across), vec2(across, 0.0), dir) * 0.6 * fade;
    nlShade = mix(1.0, mix(0.7, 1.35, dir) * (0.82 + 0.18 * (1.0 - across * across)), fade);
    nlRough = (dir - 0.5) * 0.12 * fade;
  } else if (nlTex < 3.5) {
    // Brushed metal: fine grain running along the panel, a little uneven.
    float fwg = fwidth(nlUV.y * 240.0);
    float fade = 1.0 - smoothstep(0.6, 1.5, fwg);
    float s1 = nlNoise(vec3(nlUV.x * 5.0, nlUV.y * 240.0, 0.0)) - 0.5;
    float s2 = nlNoise(vec3(nlUV.x * 1.5, nlUV.y * 70.0, 4.0)) - 0.5;
    nlShade = 1.0 + (s1 * 0.3 * fade + s2 * 0.16);
    nlBump = vec2(0.0, s1 * 0.35 * fade + s2 * 0.12);
    nlRough = s2 * 0.14;
  } else {
    // Matrix: a fine field of shallow dimples.
    vec2 g = nlUV / 0.007;
    vec2 f = fract(g + vec2(0.5 * mod(floor(g.y), 2.0), 0.0)) - 0.5;
    float fw = max(fwidth(g.x), fwidth(g.y));
    float fade = 1.0 - smoothstep(0.4, 1.0, fw);
    nlBump = f * smoothstep(0.48, 0.2, length(f)) * 1.4 * fade;
    nlRough = -0.08 * fade * smoothstep(0.3, 0.1, length(f));
  }
}
`;

export const paintRoughness = /* glsl */ `
#include <roughnessmap_fragment>
float nlCoatEdge = mix(uY.y + 0.12, uY.x - 0.12, uGloss);
float nlCoated = smoothstep(nlCoatEdge - 0.06, nlCoatEdge + 0.06, vNlPos.y);
roughnessFactor = clamp(nlFin.x + nlRough, 0.03, 1.0);
roughnessFactor = mix(roughnessFactor, max(0.04, roughnessFactor * 0.3), nlCoated * 0.9);
`;

export const paintMetalness = /* glsl */ `
#include <metalnessmap_fragment>
metalnessFactor = nlFin.y;
`;

/** Liquid ripple, then the color itself: flip films shift hue with the viewing angle. */
export const paintNormal = /* glsl */ `
#include <normal_fragment_maps>
normal = normalize(normal + uLiquid * 0.05 * (viewMatrix * vec4(nlFlow(vNlPos * 1.3, uTime), 0.0)).xyz);
if (nlTex > 0.5) normal = normalize(normal + (viewMatrix * vec4(nlU * nlBump.x + nlV * nlBump.y, 0.0)).xyz);
float nlFacing = clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0);
float nlShift = smoothstep(0.95, 0.25, nlFacing);
vec3 nlBaseCol = mix(mix(uColA, uFlipA, nlShift), mix(uColB, uFlipB, nlShift), nlWrapped);
vec3 nlAccCol = mix(mix(uAccA, uAccFlipA, nlShift), mix(uAccB, uAccFlipB, nlShift), nlWrapped);
diffuseColor.rgb = mix(nlBaseCol, nlAccCol, nlAcc) * nlShade;
// The visitor's name, on the doors of both sides, reading front to back on each.
if (uTextOn > 0.001) {
  float nlZt = (nlP.z - uTextBox.x) / (uTextBox.y - uTextBox.x);
  vec2 nlTuv = vec2(vNlPos.x > 0.0 ? 1.0 - nlZt : nlZt, (nlP.y - uTextBox.z) / (uTextBox.w - uTextBox.z));
  float nlIn = step(0.0, nlTuv.x) * step(nlTuv.x, 1.0) * step(0.0, nlTuv.y) * step(nlTuv.y, 1.0);
  float nlBody = step(0.5, uKind) * step(uKind, 1.5);
  float nlTa = texture2D(uText, clamp(nlTuv, 0.0, 1.0)).a * nlIn * nlBody * smoothstep(0.55, 0.75, abs(nlNW.x)) * uTextOn;
  diffuseColor.rgb = mix(diffuseColor.rgb, uTextCol, nlTa);
}
`;

export const paintCoat = /* glsl */ `
#include <lights_physical_fragment>
#ifdef USE_CLEARCOAT
  material.clearcoat *= nlFin.z;
#endif
`;

export const paintGlow = /* glsl */ `
totalEmissiveRadiance += (diffuseColor.rgb * 0.6 + 0.4) * nlSpark;
float nlFres = pow(1.0 - nlFacing, 3.0);
float nlLive = step(0.002, uWrap) * step(uWrap, 0.998);
totalEmissiveRadiance += (uColB * 1.6 + 0.25) * exp(-abs(vNlPos.z - nlWrapEdge) * 16.0) * nlLive * 1.8;
float nlFront = smoothstep(uPpfZ - 0.04, uPpfZ + 0.04, vNlPos.z);
float nlSweep = mix(uZ.y + 0.2, uPpfZ - 0.1, uPPF);
float nlFilm = nlFront * smoothstep(nlSweep - 0.04, nlSweep + 0.04, vNlPos.z);
totalEmissiveRadiance += uTeal * nlFilm * pow(nlFres, 1.4) * 0.55 * uFilm;
float nlPpfLive = step(0.002, uPPF) * step(uPPF, 0.998);
totalEmissiveRadiance += vec3(0.8, 1.0, 1.0) * nlFront * exp(-abs(vNlPos.z - nlSweep) * 28.0) * nlPpfLive * 1.5;
float nlCoatLive = step(0.002, uGloss) * step(uGloss, 0.998);
totalEmissiveRadiance += vec3(1.0, 0.97, 0.92) * exp(-abs(vNlPos.y - nlCoatEdge) * 30.0) * nlCoatLive * (0.25 + nlFres) * 1.1;
`;

/* ------------------------------------------------------------------ footage screens */

export const screenVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

/** A clip on a thin glass slab: rounded corners, a glowing rim, dimmed when it's not the one in front. */
export const screenFragment = /* glsl */ `
uniform sampler2D uMap;
uniform float uAspect;
uniform float uLight;
uniform float uShow;
uniform vec3 uRim;
uniform float uDecode;
varying vec2 vUv;
// Video frames arrive still sRGB-encoded (three.js uploads them as linear data); images are decoded on upload.
vec3 nlToLinear(vec3 c) {
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
}
void main() {
  vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
  vec2 half_ = vec2(uAspect, 1.0) * 0.5;
  float r = 0.06;
  vec2 q = abs(p) - half_ + r;
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  float inside = 1.0 - smoothstep(-0.002, 0.002, d);
  float rim = exp(-abs(d + 0.004) * 260.0);
  vec3 tex = texture2D(uMap, vUv).rgb;
  vec3 col = mix(tex, nlToLinear(tex), uDecode) * uLight;
  col += uRim * rim * (0.6 + 0.8 * uLight);
  float a = max(inside, rim * 0.9) * uShow;
  if (a < 0.003) discard;
  gl_FragColor = vec4(col, a);
}
`;

/* ------------------------------------------------------------------ Window film */

/**
 * Window glass with film on it. Each window carries two shades (0 factory glass to 1 limo)
 * and how far the newer one has been laid across it (0–1). The film goes on as a sweep with
 * a bright edge, like the squeegee line, and a faint haze just behind it that clears, as
 * fresh film does. Light through the glass, its colour and its reflections all follow the
 * shade at each point.
 */
export const glassHead = /* glsl */ `
uniform float uTintA;
uniform float uTintB;
uniform float uWipe;
uniform vec3 uSweepO;
uniform vec3 uSweepD;
uniform float uBase;
float nlT;
float nlLine;
float nlHaze;
`;

export const glassColor = /* glsl */ `
#include <color_fragment>
{
  float u = clamp(dot(vNlPos - uSweepO, uSweepD), 0.0, 1.0);
  float front = uWipe * 1.12 - 0.06;
  float laid = 1.0 - smoothstep(front - 0.012, front + 0.012, u);
  nlT = clamp(mix(uTintA, uTintB, laid), 0.0, 1.0);
  float live = step(0.001, uWipe) * step(uWipe, 0.999) * min(1.0, abs(uTintB - uTintA) * 4.0);
  nlLine = exp(-pow((u - front) / 0.011, 2.0)) * live;
  float behind = front - u;
  nlHaze = smoothstep(0.0, 0.04, behind) * (1.0 - smoothstep(0.04, 0.24, behind)) * live;
  diffuseColor.rgb = vec3(0.012, 0.014, 0.018) * (1.0 - nlT) + vec3(0.002, 0.002, 0.003);
  diffuseColor.a = uBase + (0.98 - uBase) * pow(nlT, 0.8);
}
`;

/** Film takes the edge off the glass's reflections, so limo reads near-black. */
export const glassLight = /* glsl */ `
#include <lights_fragment_end>
reflectedLight.indirectSpecular *= (0.12 + 1.3 * (1.0 - nlT) * (1.0 - nlT)) / 1.42;
reflectedLight.directSpecular *= 1.0 - 0.8 * nlT;
`;

export const glassOut = /* glsl */ `
outgoingLight += vec3(0.78, 0.96, 1.0) * nlLine * 1.4 + vec3(0.55, 0.6, 0.64) * nlHaze * 0.05;
diffuseColor.a = clamp(max(diffuseColor.a, nlLine * 0.8) + nlHaze * 0.07, 0.0, 1.0);
#include <opaque_fragment>
`;
