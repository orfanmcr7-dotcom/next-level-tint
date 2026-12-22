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

/** A breathing field of liquid metal with one molten ribbon of light wrapped around the horizon. */
export const skyFragment = /* glsl */ `
uniform float uTime;
uniform float uHue;
uniform float uFlare;
uniform vec3 uWarm;
uniform vec3 uWarmHot;
uniform vec3 uCool;
uniform vec3 uCoolHot;
varying vec3 vDir;
${NOISE}
void main() {
  vec3 d = normalize(vDir);
  float az = atan(d.x, d.z);
  float el = asin(clamp(d.y, -1.0, 1.0));
  float t = uTime;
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
  // Darker toward the zenith and under the floor.
  col *= smoothstep(1.45, 0.1, el) * smoothstep(-0.35, 0.02, el) * 0.95 + 0.05;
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
varying vec3 vP;
void main() {
  float r = length(vP.xz);
  vec3 base = mix(uWarm, uCool, uHue);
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
${NOISE}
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
uniform vec3 uTeal;
vec3 nlFlow(vec3 p, float t) {
  return vec3(
    sin(p.y * 4.1 + t * 0.9 + sin(p.z * 2.7 + t * 0.5)),
    sin(p.z * 3.3 - t * 0.7 + sin(p.x * 3.1)),
    sin(p.x * 3.7 + t * 0.6 + sin(p.y * 2.3 - t * 0.4))
  );
}
`;

/** Where the new wrap has reached: it goes on from the tail toward the nose. */
export const paintColor = /* glsl */ `
#include <color_fragment>
float nlWrapEdge = mix(uZ.x - 0.25, uZ.y + 0.25, uWrap);
float nlWrapped = 1.0 - smoothstep(nlWrapEdge - 0.03, nlWrapEdge + 0.03, vNlPos.z);
vec3 nlFin = mix(uFinA, uFinB, nlWrapped);
`;

export const paintRoughness = /* glsl */ `
#include <roughnessmap_fragment>
float nlCoatEdge = mix(uY.y + 0.12, uY.x - 0.12, uGloss);
float nlCoated = smoothstep(nlCoatEdge - 0.06, nlCoatEdge + 0.06, vNlPos.y);
roughnessFactor = nlFin.x;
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
float nlFacing = clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0);
float nlShift = smoothstep(0.95, 0.25, nlFacing);
diffuseColor.rgb = mix(mix(uColA, uFlipA, nlShift), mix(uColB, uFlipB, nlShift), nlWrapped);
`;

export const paintCoat = /* glsl */ `
#include <lights_physical_fragment>
#ifdef USE_CLEARCOAT
  material.clearcoat *= nlFin.z;
#endif
`;

export const paintGlow = /* glsl */ `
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
