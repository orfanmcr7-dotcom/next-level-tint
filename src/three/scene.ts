import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  BackSide,
  Box3,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  Group,
  HalfFloatType,
  Material,
  Mesh,
  MeshBasicMaterial,
  MeshDepthMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  type Object3D,
  OrthographicCamera,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Points,
  Quaternion,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderer,
  WebGLRenderTarget,
  VideoTexture,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { HorizontalBlurShader } from "three/addons/shaders/HorizontalBlurShader.js";
import { VerticalBlurShader } from "three/addons/shaders/VerticalBlurShader.js";

import { chapters, shades, work } from "@/content";
import type { SceneState } from "@/three/director";
import { REEL, tintFor, vltFor } from "@/three/poses";
import {
  bodyFor,
  CARS,
  GLASS,
  NO_FILM,
  OVERVIEW,
  PARTS,
  REGIONS,
  studio,
  RANGE_ROVER,
  setCarLoad,
  TINT_VIEWS,
  type FilmLook,
  type Framing,
  type GlassId,
  type PartId,
  type SkyId,
  type TintWindow,
  type WrapLook,
} from "@/three/studio";
import { reelControl, stage } from "@/three/support";
import * as G from "@/three/shaders";

/** Linear-light palette. Bronze forge light drifting to deep sapphire; the shop's teal for film. */
const PALETTE = {
  warm: new Color("#b8692e"),
  warmHot: new Color("#ffb066"),
  cool: new Color("#1d3f9e"),
  coolHot: new Color("#8fc2ff"),
  teal: new Color("#82e5e5"),
  hot: new Color("#ff7a2a"),
};

/** The driver's door swings out on its front hinge, about as far as a real door opens. */
const DOOR_OPEN_DEG = 62;

/** How each kind of wrap film catches the light: roughness, metalness, clear coat. */
const FINISH = {
  gloss: [0.16, 0.0, 1.0],
  metallic: [0.3, 0.85, 1.0],
  satin: [0.42, 0.25, 0.25],
  matte: [0.78, 0.05, 0.0],
  flip: [0.36, 0.6, 0.45],
} as const;
/** A film on the car, and the design (0 none) laid over it in an accent film. */
type Look = {
  code: string;
  color: Color;
  flip: Color;
  finish: Vector3;
  tex: number;
  design: number;
  acc: Color;
  accFlip: Color;
  accFin: Vector3;
  accTex: number;
};
const WRAP_COLORS: Look[] = chapters.wraps.colors.map((c) => {
  const color = new Color(c.hex);
  const flip = new Color("flip" in c ? c.flip : c.hex);
  const finish = new Vector3(...FINISH[c.kind as keyof typeof FINISH]);
  return { code: c.code, color, flip, finish, tex: 0, design: 0, acc: color, accFlip: flip, accFin: finish, accTex: 0 };
});

/**
 * The wrap studio's films: how each 3M line and effect catches the light (roughness,
 * metalness, clear coat), and which surface texture the shader draws on it.
 */
const SHEEN: Record<string, [number, number, number]> = {
  "High Gloss": [0.09, 0.0, 1.0],
  Gloss: [0.15, 0.0, 1.0],
  Satin: [0.42, 0.2, 0.25],
  Matte: [0.78, 0.05, 0.0],
  Texture: [0.45, 0.3, 0.3],
};
// Metallic film is flake under a clear layer, not bare metal: at full metalness it only
// mirrors the dark sky and a silver reads as gunmetal, so keep it paint-like.
const METALLIC: Record<string, [number, number, number]> = {
  "High Gloss": [0.24, 0.5, 1.0],
  Gloss: [0.28, 0.5, 1.0],
  Satin: [0.42, 0.45, 0.25],
  Matte: [0.62, 0.4, 0.0],
  Texture: [0.5, 0.4, 0.15],
};
const TEXTURE: Record<string, number> = { solid: 0, metallic: 1, flip: 1, carbon: 2, brushed: 3, sparkle: 4, matrix: 5, chrome: 0 };
// Chrome is bare metal: the film's color tints the reflection. Printed swatches of chrome come
// out dark, so lift them, or the car would only mirror the dark sky.
const CHROME: Record<string, [number, number, number]> = { Satin: [0.3, 0.95, 0.0], Matte: [0.45, 0.9, 0.0] };
function finishFor(w: FilmLook): [number, number, number] {
  let fin = SHEEN[w.line] ?? SHEEN.Gloss;
  if (w.effect === "metallic" || w.effect === "sparkle") fin = METALLIC[w.line] ?? METALLIC.Gloss;
  if (w.effect === "flip") fin = w.line === "Satin" ? [0.36, 0.6, 0.45] : [0.24, 0.6, 1.0];
  if (w.effect === "carbon") fin = [0.36, 0.3, 0.55];
  if (w.effect === "brushed") fin = [0.3, 0.92, 0.25];
  if (w.effect === "matrix") fin = [0.5, 0.2, 0.1];
  if (w.effect === "chrome") fin = CHROME[w.line] ?? [0.07, 1.0, 0.0];
  if (w.code === "3m:DM12") fin = [0.95, 0.0, 0.0];
  return fin;
}
const hsl = { h: 0, s: 0, l: 0 };
function colorFor(hex: string, effect: string) {
  const c = new Color(hex);
  if (effect === "chrome") {
    c.getHSL(hsl);
    c.setHSL(hsl.h, hsl.s, 0.5 + 0.4 * hsl.l);
  }
  return c;
}
const looks = new Map<string, Look>();
function lookFor(w: WrapLook): Look {
  const key = `${w.code}|${w.design ?? 0}|${w.accent?.code ?? ""}`;
  let l = looks.get(key);
  if (l) return l;
  const a = w.accent ?? w;
  l = {
    code: key,
    color: colorFor(w.hex, w.effect),
    flip: colorFor(w.flip ?? w.hex, w.effect),
    finish: new Vector3(...finishFor(w)),
    tex: TEXTURE[w.effect] ?? 0,
    design: w.design ?? 0,
    acc: colorFor(a.hex, a.effect),
    accFlip: colorFor(a.flip ?? a.hex, a.effect),
    accFin: new Vector3(...finishFor(a)),
    accTex: TEXTURE[a.effect] ?? 0,
  };
  looks.set(key, l);
  return l;
}

/**
 * The visitor's text, drawn white on a clear canvas the paint shader uses as a mask. The box is
 * on the doors, between the wheel arches and below the handles, in metres (see nlParts).
 */
const TEXT_BOX = new Vector4(-1.12, 0.78, 0.73, 0.95);
function textCanvas() {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = Math.round((2048 * (TEXT_BOX.w - TEXT_BOX.z)) / (TEXT_BOX.y - TEXT_BOX.x));
  return canvas;
}
function drawText(canvas: HTMLCanvasElement, value: string, font: string) {
  const g = canvas.getContext("2d")!;
  g.clearRect(0, 0, canvas.width, canvas.height);
  if (!value) return;
  const h = canvas.height;
  let size = h * 0.78;
  g.font = `${font.replace("SIZE", `${size}px`)}`;
  const wide = g.measureText(value).width;
  const room = canvas.width * 0.94;
  if (wide > room) {
    size *= room / wide;
    g.font = `${font.replace("SIZE", `${size}px`)}`;
  }
  g.fillStyle = "#fff";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(value, canvas.width / 2, h * 0.54);
}

/** Where the 3D pin for each PPF pick points: a spot on the part, and the way that part faces. */
const PART_PINS: Record<PartId, [number, number, number, number, number, number]> = {
  front: [0, 1.0, 1.55, 0, 1, 0.35],
  bumper: [0, 0.56, 2.17, 0, 0.1, 1],
  hood: [0, 1.0, 1.55, 0, 1, 0.35],
  fenders: [0.9, 0.86, 1.3, 1, 0.3, 0.15],
  mirrors: [1.0, 1.09, 0.62, 1, 0.3, 0.3],
  headlights: [0.62, 0.8, 1.98, 0.3, 0.1, 1],
  doors: [0.91, 0.74, -0.2, 1, 0, 0],
  rockers: [0.9, 0.39, -0.2, 1, -0.1, 0],
  rear: [0, 0.52, -2.18, 0, 0.1, -1],
  full: [0, 1.5, -0.3, 0, 1, 0],
};

const FOV = { wide: 30, tall: 40 };

/** The studios' backdrops as the sky shader numbers them, and the glow each lays on the floor. */
const SKY_MODE: Record<SkyId, number> = { shop: 0, galaxy: 1, night: 2, aurora: 3, sunset: 4, custom: 5 };
const FLOOR_GLOW: Partial<Record<SkyId, Color>> = {
  galaxy: new Color("#5a2ea6"),
  night: new Color("#24407a"),
  aurora: new Color("#12866a"),
  sunset: new Color("#b4521e"),
};

/** A value carried through four ascending knots onto four others, straight between them. */
function knots(v: number, a: number[], b: number[]) {
  const seg = (i: number) => b[i] + ((v - a[i]) * (b[i + 1] - b[i])) / Math.max(1e-3, a[i + 1] - a[i]);
  return v < a[1] ? seg(0) : v < a[2] ? seg(1) : seg(2);
}
/** A car as the studios use it: where it sits, its glass, and how it lines up with the Range Rover. */
type Body = {
  id: string;
  root: Object3D;
  box: Box3;
  glassBox: Record<GlassId, Box3>;
  sweep: Record<GlassId, [Vector3, Vector3]>;
  tagAt: Record<GlassId, [Vector3, Vector3]>;
  sideSplit: number;
  /** Half-width, bottom of the side glass, roof, and along the car: tail, back and front of the side glass, nose. */
  half: number;
  belt: number;
  top: number;
  zk: number[];
  /** How strongly the tint studio's cabin light shows the seats: the pale interiors need less. */
  cabin: number;
};

export type LabelPoint = {
  x: number;
  y: number;
  front: boolean;
  /** The window film tag: shade shown (VLT %, 0 for no film), which window, a turn to sit along the glass, and a size by distance. */
  vlt?: number;
  win?: TintWindow | "chapter";
  tilt?: number;
  scale?: number;
};
export type SceneOptions = {
  canvas: HTMLCanvasElement;
  modelUrl: string;
  phone: boolean;
  reduced: boolean;
  /** Called once the car has loaded and the first frame with it is on screen. */
  onReady?: () => void;
  /** Screen positions for the PPF labels (and the PPF studio's pick, as `part`), each frame. */
  onLabels?: (points: Record<string, LabelPoint>) => void;
};

/** Studio light for reflections: a long softbox overhead, warm and cool strips at the sides. */
function studioEnvironment(renderer: WebGLRenderer) {
  const s = new Scene();
  const room = new Mesh(new BoxGeometry(30, 16, 30), new MeshBasicMaterial({ color: new Color(0.01, 0.01, 0.012), side: BackSide }));
  room.position.y = 6;
  s.add(room);
  const panel = (w: number, h: number, color: string, power: number, pos: [number, number, number]) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power), side: DoubleSide }));
    m.position.set(...pos);
    m.lookAt(0, 0.6, 0);
    s.add(m);
  };
  panel(3, 11, "#fff3e6", 3.2, [0, 9, 0]);
  panel(1.4, 7, "#ffb27a", 3.4, [-9, 3.5, 3]);
  panel(1.4, 7, "#9cc4ff", 2.6, [9, 3.5, -3]);
  panel(16, 0.6, "#ffe0c0", 1.6, [0, 1.4, 11]);
  panel(16, 0.6, "#a8ccff", 1.3, [0, 1.4, -11]);
  panel(16, 0.5, "#ffffff", 0.9, [11, 1.0, 0]);
  const pmrem = new PMREMGenerator(renderer);
  const env = pmrem.fromScene(s, 0.035).texture;
  pmrem.dispose();
  s.traverse((o) => {
    if (o instanceof Mesh) {
      o.geometry.dispose();
      (o.material as Material).dispose();
    }
  });
  return env;
}

/** Soft contact shadow under the car, baked from below (the three.js contact-shadow technique). */
function contactShadow(renderer: WebGLRenderer, size: number) {
  const group = new Group();
  const rt = new WebGLRenderTarget(512, 512);
  const rtBlur = new WebGLRenderTarget(512, 512);
  rt.texture.generateMipmaps = rtBlur.texture.generateMipmaps = false;
  const geo = new PlaneGeometry(size, size).rotateX(Math.PI / 2);
  const plane = new Mesh(geo, new MeshBasicMaterial({ map: rt.texture, transparent: true, depthWrite: false, opacity: 0.92 }));
  plane.renderOrder = 1;
  plane.scale.y = -1;
  plane.position.y = 0.004;
  group.add(plane);
  const blurPlane = new Mesh(geo);
  blurPlane.visible = false;
  blurPlane.layers.set(1);
  group.add(blurPlane);
  const cam = new OrthographicCamera(-size / 2, size / 2, size / 2, -size / 2, 0, 0.9);
  cam.rotation.x = Math.PI / 2;
  cam.layers.set(1);
  group.add(cam);
  const depth = new MeshDepthMaterial();
  depth.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );",
      "gl_FragColor = vec4( vec3( 0.0 ), ( 1.0 - fragCoordZ ) * 1.15 );",
    );
  };
  depth.depthTest = depth.depthWrite = false;
  const hBlur = new ShaderMaterial(HorizontalBlurShader);
  const vBlur = new ShaderMaterial(VerticalBlurShader);
  hBlur.depthTest = vBlur.depthTest = false;

  const blur = (amount: number) => {
    blurPlane.visible = true;
    blurPlane.material = hBlur;
    hBlur.uniforms.tDiffuse.value = rt.texture;
    hBlur.uniforms.h.value = amount / 256;
    renderer.setRenderTarget(rtBlur);
    renderer.render(blurPlane, cam);
    blurPlane.material = vBlur;
    vBlur.uniforms.tDiffuse.value = rtBlur.texture;
    vBlur.uniforms.v.value = amount / 256;
    renderer.setRenderTarget(rt);
    renderer.render(blurPlane, cam);
    blurPlane.visible = false;
  };

  return {
    group,
    setOpacity(v: number) {
      (plane.material as MeshBasicMaterial).opacity = v;
    },
    bake(scene: Scene) {
      const bg = scene.background;
      scene.background = null;
      scene.overrideMaterial = depth;
      const alpha = renderer.getClearAlpha();
      renderer.setClearAlpha(0);
      renderer.setRenderTarget(rt);
      renderer.clear();
      renderer.render(scene, cam);
      scene.overrideMaterial = null;
      blur(3.2);
      blur(1.4);
      renderer.setRenderTarget(null);
      renderer.setClearAlpha(alpha);
      scene.background = bg;
    },
  };
}

function sparks(count: number) {
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(count * 3), 3));
  const seed = new Float32Array(count * 4);
  for (let i = 0; i < seed.length; i++) seed[i] = Math.random();
  g.setAttribute("aSeed", new BufferAttribute(seed, 4));
  const m = new ShaderMaterial({
    vertexShader: G.sparkVertex,
    fragmentShader: G.sparkFragment,
    uniforms: { uTime: { value: 0 }, uAmount: { value: 1 }, uStir: { value: 0 }, uPixel: { value: 1 }, uHue: { value: 0 } },
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  const p = new Points(g, m);
  p.frustumCulled = false;
  return p;
}

/**
 * The shop's clips on slim glass screens, spaced round a ring about the car. The ring
 * turns so the clip being read sits in front of the camera; only that one (and the
 * next, mid-turn) actually plays, the rest show their first frame.
 */
function footageRing(scene: Scene, { reduced, rim }: { reduced: boolean; rim: typeof PALETTE }) {
  const ring = new Group();
  ring.visible = false;
  scene.add(ring);
  const loader = new TextureLoader();
  const step = (Math.PI * 2) / Math.max(3, work.clips.length + 1);
  const height = 2.05;
  const items = work.clips.map((clip, i) => {
    const aspect = 720 / 900;
    const poster = loader.load(clip.poster);
    poster.colorSpace = SRGBColorSpace;
    const u = {
      uMap: { value: poster as Texture },
      uAspect: { value: aspect },
      uLight: { value: 0.4 },
      uShow: { value: 0 },
      uRim: { value: new Color() },
      uDecode: { value: 0 },
    };
    const mesh = new Mesh(
      new PlaneGeometry(height * aspect, height),
      new ShaderMaterial({ vertexShader: G.screenVertex, fragmentShader: G.screenFragment, uniforms: u, transparent: true, side: DoubleSide }),
    );
    // Drawn after the car's glass, and writing depth, so nothing behind shows through the picture.
    mesh.renderOrder = 3;
    const holder = new Group();
    holder.rotation.y = i * step;
    mesh.position.set(0, REEL.height, REEL.radius);
    holder.add(mesh);
    ring.add(holder);
    return { clip, mesh, u, poster, video: null as HTMLVideoElement | null, tex: null as VideoTexture | null };
  });

  const play = (it: (typeof items)[number], on: boolean) => {
    if (on && !it.video) {
      const v = document.createElement("video");
      v.src = it.clip.src;
      v.muted = v.loop = v.playsInline = true;
      v.preload = "auto";
      v.crossOrigin = "anonymous";
      it.video = v;
      it.tex = new VideoTexture(v);
      it.tex.colorSpace = SRGBColorSpace;
    }
    const v = it.video;
    if (!v || !it.tex) return;
    if (on && !reelControl.paused && !reduced) {
      if (v.paused) v.play().catch(() => {});
      if (v.readyState >= 2 && it.u.uMap.value !== it.tex) {
        it.u.uMap.value = it.tex;
        it.u.uDecode.value = 1;
      }
    } else if (!v.paused) v.pause();
  };

  return {
    update(s: SceneState, t: number) {
      const show = Math.min(1, Math.max(0, s.screens));
      ring.visible = show > 0.002;
      const base = (REEL.az * Math.PI) / 180;
      ring.rotation.y = base - s.reel * step;
      items.forEach((it, i) => {
        const near = Math.abs(s.reel - i);
        const focus = Math.max(0, 1 - near);
        it.u.uShow.value = show * (0.16 + 0.84 * focus);
        it.u.uLight.value = 0.25 + 0.5 * focus;
        it.u.uRim.value.copy(rim.warmHot).lerp(rim.coolHot, s.hue).multiplyScalar(0.25 + 0.35 * focus);
        it.mesh.position.y = REEL.height + Math.sin(t * 0.6 + i * 1.7) * 0.04 + (1 - show) * -1.2;
        it.mesh.rotation.z = Math.sin(t * 0.4 + i) * 0.012;
        play(it, ring.visible && near < 0.75);
      });
    },
    dispose() {
      items.forEach((it) => {
        it.video?.pause();
        it.video?.removeAttribute("src");
        it.tex?.dispose();
        it.poster.dispose();
      });
    },
  };
}

export async function createScene(opts: SceneOptions) {
  const { canvas, phone, reduced } = opts;
  const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", alpha: false });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const maxRatio = phone ? 1.5 : 1.75;
  let ratio = Math.min(window.devicePixelRatio || 1, maxRatio);
  renderer.setPixelRatio(ratio);

  const scene = new Scene();
  scene.environment = studioEnvironment(renderer);
  scene.environmentIntensity = 1;

  const camera = new PerspectiveCamera(FOV.wide, 1, 0.1, 400);

  const sky = new Mesh(
    new SphereGeometry(150, 48, 24),
    new ShaderMaterial({
      vertexShader: G.skyVertex,
      fragmentShader: G.skyFragment,
      side: BackSide,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uHue: { value: 0 },
        uFlare: { value: 1 },
        uWarm: { value: PALETTE.warm },
        uWarmHot: { value: PALETTE.warmHot },
        uCool: { value: PALETTE.cool },
        uCoolHot: { value: PALETTE.coolHot },
        uSkyMode: { value: 0 },
        uSkyMix: { value: 0 },
        uSkyCol: { value: new Color(studio.sky.color) },
      },
    }),
  );
  sky.renderOrder = -2;
  sky.frustumCulled = false;
  scene.add(sky);
  const skyU = (sky.material as ShaderMaterial).uniforms;

  const floor = new Mesh(
    new PlaneGeometry(40, 40).rotateX(-Math.PI / 2),
    new ShaderMaterial({
      vertexShader: G.floorVertex,
      fragmentShader: G.floorFragment,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uHue: { value: 0 },
        uWarm: { value: PALETTE.warm },
        uCool: { value: PALETTE.cool },
        uSkyMix: { value: 0 },
        uFloorCol: { value: new Color() },
      },
    }),
  );
  floor.renderOrder = -1;
  scene.add(floor);
  const floorU = (floor.material as ShaderMaterial).uniforms;

  const sparkCloud = sparks(phone ? 700 : 1600);
  scene.add(sparkCloud);
  const sparkU = (sparkCloud.material as ShaderMaterial).uniforms;

  const shadow = contactShadow(renderer, 7.5);
  scene.add(shadow.group);

  // Post: bloom for the molten light, then tone mapping.
  const rt = new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: phone ? 2 : 4 });
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new Vector2(256, 256), 0.6, 0.55, 0.88);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  // ---- the car
  const shared = {
    uTime: { value: 0 },
    uReveal: { value: reduced ? 1 : 0 },
    uY: { value: new Vector2(0, 1.3) },
    uHot: { value: PALETTE.hot },
    uTeal: { value: PALETTE.teal },
    uCabin: { value: 0 },
    uPartA: { value: new Vector4() },
    uPartB: { value: new Vector4() },
    uPartC: { value: new Vector3(0, 0, 9) },
    // Lines another body up with the Range Rover the patterns are drawn on (see nlRR).
    uMapX: { value: new Vector2(1, 1) },
    uMapY: { value: new Vector4(1, 2, 1, 2) },
    uMapZ: { value: new Vector4(-3, -1, 1, 3) },
    uMapZR: { value: new Vector4(-3, -1, 1, 3) },
  };
  const textCanvasEl = textCanvas();
  const textTexture = new CanvasTexture(textCanvasEl);
  textTexture.anisotropy = 4;
  const paintU = {
    uWrap: { value: 0 },
    uFilm: { value: 0 },
    uPPF: { value: 0 },
    uGloss: { value: 0 },
    uLiquid: { value: 1 },
    uPpfZ: { value: 0.9 },
    uZ: { value: new Vector2(-2.3, 2.3) },
    uColA: { value: WRAP_COLORS[0].color.clone() },
    uColB: { value: WRAP_COLORS[0].color.clone() },
    uFlipA: { value: WRAP_COLORS[0].flip.clone() },
    uFlipB: { value: WRAP_COLORS[0].flip.clone() },
    uFinA: { value: WRAP_COLORS[0].finish.clone() },
    uFinB: { value: WRAP_COLORS[0].finish.clone() },
    uTexA: { value: 0 },
    uTexB: { value: 0 },
    uDesA: { value: 0 },
    uDesB: { value: 0 },
    uAccA: { value: WRAP_COLORS[0].color.clone() },
    uAccB: { value: WRAP_COLORS[0].color.clone() },
    uAccFlipA: { value: WRAP_COLORS[0].flip.clone() },
    uAccFlipB: { value: WRAP_COLORS[0].flip.clone() },
    uAccFinA: { value: WRAP_COLORS[0].finish.clone() },
    uAccFinB: { value: WRAP_COLORS[0].finish.clone() },
    uAccTexA: { value: 0 },
    uAccTexB: { value: 0 },
    uText: { value: textTexture },
    uTextOn: { value: 0 },
    uTextCol: { value: new Color("#ffffff") },
    uTextBox: { value: TEXT_BOX },
  };

  // kind (for the PPF studio): 0 not bodywork, 1 paint, 2 dark trim panels, 3 headlight lenses,
  // 4 and 5 the paint and trim on the mirror caps.
  const patch = (m: Material, paint: boolean, kind = 0, glass?: Record<string, { value: unknown }>) => {
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, shared, paint ? paintU : {}, glass ?? {}, { uKind: { value: kind } });
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", G.carVertexHead)
        .replace("#include <worldpos_vertex>", G.carVertexWorld);
      let f = shader.fragmentShader
        .replace("#include <common>", G.carFragmentHead + (paint ? G.paintFragmentHead : ""))
        .replace("#include <clipping_planes_fragment>", G.carRevealClip)
        .replace("#include <emissivemap_fragment>", G.carRevealGlow);
      if (paint) {
        f = f
          .replace("#include <color_fragment>", G.paintColor)
          .replace("#include <roughnessmap_fragment>", G.paintRoughness)
          .replace("#include <metalnessmap_fragment>", G.paintMetalness)
          .replace("#include <normal_fragment_maps>", G.paintNormal)
          .replace("#include <lights_physical_fragment>", G.paintCoat)
          .replace("totalEmissiveRadiance += uHot * nlRim * 7.0;", "totalEmissiveRadiance += uHot * nlRim * 7.0;\n" + G.paintGlow);
      }
      if (glass) {
        f = "#define NL_GLASS\n" + f;
        f = f
          .replace("#include <clipping_planes_pars_fragment>", "#include <clipping_planes_pars_fragment>\n" + G.glassHead)
          .replace("#include <color_fragment>", G.glassColor)
          .replace("#include <lights_fragment_end>", G.glassLight)
          .replace("#include <opaque_fragment>", G.glassOut);
      }
      shader.fragmentShader = f;
    };
    m.customProgramCacheKey = () => (paint ? "nl-paint" : glass ? "nl-glass" : "nl-car");
  };

  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.loadAsync(opts.modelUrl);
  const car = gltf.scene;

  // Window glass, one material per group so each can take its own film. The windshield is a
  // touch clearer and brighter, as it always was.
  const glassMat = (base: number, env: number) => {
    const m = new MeshPhysicalMaterial({ color: new Color("#0b0e12"), metalness: 0, roughness: 0.04, transparent: true, envMapIntensity: env, depthWrite: false });
    const u = {
      uTintA: { value: 0 },
      uTintB: { value: 0 },
      uWipe: { value: 1 },
      uSweepO: { value: new Vector3() },
      uSweepD: { value: new Vector3(0, 0, 1) },
      uBase: { value: base },
    };
    patch(m, false, 0, u);
    // How the film on this window is moving: following the scroll, or a timed sweep to a pick.
    return { m, u, timed: false, goal: -1, start: 0, a: 0, b: 0, w: 1 };
  };
  const glass: Record<GlassId, ReturnType<typeof glassMat>> = {
    windshield: glassMat(0.22, 1.6),
    front: glassMat(0.16, 1.42),
    rear: glassMat(0.16, 1.42),
    back: glassMat(0.16, 1.42),
  };
  glass.windshield.timed = true;
  glass.windshield.goal = 0;
  const GLASS_OF: Record<string, GlassId> = {
    BodyWindshield: "windshield",
    BodyDoorLWindow: "front",
    BodyDoorRWindow: "front",
    BodyWindowsRearSides: "rear",
    BodyRearwindow: "back",
  };
  const glassOf = (name: string) => GLASS_OF[name] ?? GLASS_OF[Object.keys(GLASS_OF).find((k) => name.startsWith(k)) ?? ""] ?? "windshield";
  const patched = new Set<Material>();
  /** Patch a car's materials onto the shared shaders, set it on the floor and measure its glass. */
  const prepare = (root: Object3D, id: string): Body => {
    const groups: Record<GlassId, Mesh[]> = { windshield: [], front: [], rear: [], back: [] };
    const mirrorCaps: Mesh[] = [];
    root.traverse((o) => {
      if (!(o instanceof Mesh)) return;
      if (/Mirror/.test(o.name) && /^Paint [12] Carmine$/.test((o.material as Material).name)) mirrorCaps.push(o);
      o.layers.enable(1);
      const mat = o.material as MeshStandardMaterial;
      // The shaders read the surface normal: give any part modelled without normals smooth ones.
      if (!o.geometry.attributes.normal) {
        o.geometry.computeVertexNormals();
        mat.flatShading = false;
      }
      if (mat.name === "Glass") {
        const g = glassOf(o.name);
        groups[g].push(o);
        o.material = glass[g].m;
        o.renderOrder = 2;
        o.layers.disable(1);
        return;
      }
      if (patched.has(mat)) return;
      patched.add(mat);
      const paint = mat.name === "Paint 1 Carmine";
      if (paint && mat instanceof MeshPhysicalMaterial) {
        mat.metalness = 1;
        mat.roughness = 0.24;
        mat.clearcoat = 1;
        mat.clearcoatRoughness = 0.05;
        mat.normalScale.multiplyScalar(0.35);
      }
      // Only the lamps and the dashboard glow.
      if (!mat.emissiveMap && !["Headlight", "Brakelight", "Signallight", "Dashboard"].includes(mat.name)) mat.emissive?.setRGB(0, 0, 0);
      // Daytime running lights, not full beams: enough to glow, not to wash out the shot.
      if (["Headlight", "Brakelight", "Signallight"].includes(mat.name)) mat.emissiveIntensity = Math.min(mat.emissiveIntensity * 0.45, mat.name === "Brakelight" ? 0.9 : 0.5);
      if (mat.name === "Paint 2 Carmine") mat.color.set("#0c0d10");
      if (mat.name === "Brake") {
        mat.color.set(PALETTE.teal);
        mat.roughness = 0.35;
      }
      const kind = paint ? 1 : mat.name === "Paint 2 Carmine" ? 2 : mat.name === "Headlight" ? 3 : 0;
      patch(mat, paint, kind);
    });
    // The mirror caps share the body's paint; give them their own copy so the PPF studio can pick them out.
    const capCopies = new Map<Material, Material>();
    for (const o of mirrorCaps) {
      const src = o.material as MeshStandardMaterial;
      let copy = capCopies.get(src);
      if (!copy) {
        const paint = src.name === "Paint 1 Carmine";
        copy = src.clone();
        patch(copy, paint, paint ? 4 : 5);
        capCopies.set(src, copy);
      }
      o.material = copy;
    }

    // Sit it on the floor, centred.
    const box = new Box3().setFromObject(root);
    const centre = box.getCenter(new Vector3());
    root.position.set(root.position.x - centre.x, root.position.y - box.min.y, root.position.z - centre.z);
    root.updateMatrixWorld(true);
    box.setFromObject(root);

    // Film sweeps: the windshield and back glass from the roof down, the side windows front to
    // back. Each tag sits on the top edge of its glass, on the driver's side.
    const glassBox = {} as Record<GlassId, Box3>;
    const sweep = {} as Record<GlassId, [Vector3, Vector3]>;
    for (const g of GLASS) {
      const b = new Box3();
      for (const m of groups[g]) b.expandByObject(m);
      if (b.isEmpty()) b.setFromCenterAndSize(new Vector3(0, box.max.y * 0.8, 0), new Vector3(0.2, 0.2, 0.2));
      glassBox[g] = b;
      const len = Math.max(0.05, b.max.z - b.min.z);
      sweep[g] = g === "windshield" ? [new Vector3(0, 0, b.min.z), new Vector3(0, 0, 1 / len)] : [new Vector3(0, 0, b.max.z), new Vector3(0, 0, -1 / len)];
    }
    const centreOf = (b: Box3) => b.getCenter(new Vector3());
    return {
      id,
      root,
      box,
      glassBox,
      sweep,
      // Along the side of the car the scroll film lays the front and rear side windows as one run.
      sideSplit: (glassBox.front.max.z - glassBox.front.min.z) / Math.max(0.1, glassBox.front.max.z - glassBox.rear.min.z),
      tagAt: {
        windshield: [centreOf(glassBox.windshield), new Vector3(0, 0.62, 0.78).normalize()],
        front: [new Vector3(glassBox.front.max.x, glassBox.front.max.y - 0.02, centreOf(glassBox.front).z), new Vector3(1, 0.12, 0).normalize()],
        rear: [new Vector3(glassBox.rear.max.x, glassBox.rear.max.y - 0.02, centreOf(glassBox.rear).z), new Vector3(1, 0.12, 0).normalize()],
        back: [new Vector3(0, glassBox.back.max.y - 0.03, centreOf(glassBox.back).z + 0.15), new Vector3(0, 0.62, -0.78).normalize()],
      },
      half: Math.max(0.3, (box.max.x - box.min.x) / 2),
      belt: Math.max(0.3, glassBox.front.min.y),
      top: box.max.y,
      zk: [box.min.z, Math.min(glassBox.rear.min.z, glassBox.front.min.z), Math.max(glassBox.front.max.z, glassBox.rear.max.z), box.max.z],
      cabin: CARS.find((c) => c.id === id)?.cabin ?? 1,
    };
  };
  const main = prepare(car, RANGE_ROVER);
  scene.add(car);
  let active = main;

  /** Camera views for another body: the Range Rover's, carried onto its shape and size. */
  const viewsFor = (b: Body) => {
    const ratio = (x: number, y: number) => Math.min(1.8, Math.max(0.6, x / Math.max(0.05, y)));
    const size = (bx: Box3) => bx.getSize(new Vector3());
    const yTo = (y: number) => (y < main.belt ? (y * b.belt) / main.belt : b.belt + ((y - main.belt) * (b.top - b.belt)) / Math.max(0.05, main.top - main.belt));
    const fit = (f: Framing, kw: number, kh = kw): Framing => ({
      ...f,
      w: f.w * kw,
      h: f.h * kh,
      tx: (f.tx * b.half) / main.half,
      ty: yTo(f.ty),
      tz: knots(f.tz, main.zk, b.zk),
    });
    const g = b.glassBox;
    const r = main.glassBox;
    const kw = ratio(size(b.box).z, size(main.box).z);
    const kh = ratio(size(b.box).y, size(main.box).y);
    return {
      tint: {
        windshield: fit(TINT_VIEWS.windshield, ratio(size(g.windshield).x, size(r.windshield).x)),
        front: fit(TINT_VIEWS.front, ratio(size(g.front).z, size(r.front).z)),
        rear: fit(TINT_VIEWS.rear, ratio(size(g.rear).z, size(r.rear).z)),
        back: fit(TINT_VIEWS.back, ratio(size(g.back).x, size(r.back).x)),
        full: fit(TINT_VIEWS.full, kw, kh),
      },
      overview: fit(OVERVIEW, kw, kh),
    };
  };

  /** Put a body on the turntable: the others hide, and every shader and camera view follows it. */
  const activate = (b: Body) => {
    main.root.visible = b === main;
    for (const x of bodies.values()) if (typeof x === "object" && "root" in x) x.root.visible = x === b;
    active = b;
    shared.uY.value.set(b.box.min.y, b.box.max.y);
    paintU.uZ.value.set(b.box.min.z, b.box.max.z);
    for (const g of GLASS) {
      glass[g].u.uSweepO.value.copy(b.sweep[g][0]);
      glass[g].u.uSweepD.value.copy(b.sweep[g][1]);
    }
    shared.uMapX.value.set(b.half, main.half);
    shared.uMapY.value.set(b.belt, b.top, main.belt, main.top);
    shared.uMapZ.value.fromArray(b.zk);
    shared.uMapZR.value.fromArray(main.zk);
    studio.views = b === main ? null : viewsFor(b);
    b.root.updateMatrixWorld(true);
    shadow.bake(scene);
    studio.version++;
  };

  // The other cars load when the visitor picks one they show. Only the last few stay in memory.
  const bodies = new Map<string, Body | "loading" | "failed">();
  const bodyBase = new URL(opts.modelUrl, document.baseURI);
  const KEEP_BODIES = 4;
  const drop = (id: string, b: Body) => {
    scene.remove(b.root);
    b.root.traverse((o) => {
      if (!(o instanceof Mesh)) return;
      o.geometry.dispose();
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        // Window glass is shared by every car; the rest is this car's own.
        if (Object.values(glass).some((g) => g.m === m)) continue;
        for (const v of Object.values(m)) if (v instanceof Texture) v.dispose();
        m.dispose();
        patched.delete(m);
      }
    });
    bodies.delete(id);
  };
  const loadBody = (id: string) => {
    if (bodies.has(id)) {
      // Most recently wanted last, so the oldest is the first to go.
      const b = bodies.get(id)!;
      bodies.delete(id);
      bodies.set(id, b);
      return;
    }
    bodies.set(id, "loading");
    setCarLoad(id, "loading");
    for (const [k, b] of bodies) {
      if ([...bodies.values()].filter((x) => typeof x === "object").length < KEEP_BODIES) break;
      if (typeof b === "object" && b !== active && b !== nextBody) drop(k, b);
    }
    loader.loadAsync(new URL(`bodies/${id}.glb`, bodyBase).href).then(
      async (g) => {
        const b = prepare(g.scene, id);
        scene.add(b.root);
        // Build its shaders now, so it doesn't stall the frame it first appears in.
        try {
          await renderer.compileAsync(b.root, camera, scene);
        } catch {
          // Compiling on first draw is fine too.
        }
        b.root.visible = active === b;
        bodies.set(id, b);
        setCarLoad(id, "ready");
        studio.version++;
      },
      () => {
        bodies.set(id, "failed");
        setCarLoad(id, "failed");
      },
    );
  };
  activate(main);

  const door = car.getObjectByName("BodyDoorLColor1");
  const doorRest = door?.quaternion.clone() ?? new Quaternion();
  // The door node sits on the hinge line at the door's front edge.
  const doorAxis = new Vector3(0, 1, 0);
  const doorTurn = new Quaternion();

  // PPF zone starts just behind the mirrors.
  const mirror = car.getObjectByName("BodyDoorLMirror");
  const worldBox = (o?: Object3D | null) => (o ? new Box3().setFromObject(o) : null);
  const mirrorBox = worldBox(mirror);
  if (mirrorBox) paintU.uPpfZ.value = mirrorBox.min.z - 0.05;

  const hoodBox = worldBox(car.getObjectByName("BodyHood"));
  const wheelBox = worldBox(car.getObjectByName("WheelFrontL"));
  const anchors: Record<string, Vector3> = {
    hood: hoodBox ? new Vector3(0, hoodBox.max.y - 0.02, hoodBox.getCenter(new Vector3()).z + 0.1) : new Vector3(0, 0.95, 1.5),
    mirrors: mirrorBox ? mirrorBox.getCenter(new Vector3()).add(new Vector3(0.05, 0.05, 0)) : new Vector3(1.0, 1.0, 0.9),
    fenders: wheelBox ? new Vector3(wheelBox.max.x - 0.06, wheelBox.max.y + 0.06, wheelBox.getCenter(new Vector3()).z) : new Vector3(1, 0.8, 1.5),
    bumper: new Vector3(0.42, 0.62, main.box.max.z - 0.1),
  };
  const sideNormal: Record<string, Vector3> = {
    hood: new Vector3(0, 1, 0.4).normalize(),
    mirrors: new Vector3(1, 0.3, 0.3).normalize(),
    fenders: new Vector3(1, 0.2, 0.2).normalize(),
    bumper: new Vector3(0, 0.1, 1).normalize(),
  };

  // The scroll film's shades, factory glass first.
  const CHAPTER_LEVELS = [0, ...shades.map((x) => tintFor(x.vlt))].sort((a, b) => a - b);
  const levelOf = (vlt: number) => (vlt === NO_FILM ? 0 : tintFor(vlt));
  const vltOf = (level: number) => (level < 0.01 ? NO_FILM : Math.round(vltFor(level)));
  const tagPos = new Vector3();
  const tagNormal = new Vector3();

  let bakedDoor = 0;

  const reel = footageRing(scene, { reduced, rim: PALETTE });

  // ---- sizing
  let width = 0;
  let height = 0;
  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h || (w === width && Math.abs(h - height) < 2)) return;
    width = w;
    height = h;
    renderer.setSize(w, h, false);
    composer.setPixelRatio(ratio);
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.fov = w / h < 0.9 ? FOV.tall : FOV.wide;
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  // ---- per frame
  const tmp = new Vector3();
  const partPin = new Vector3();
  const partNormal = new Vector3();
  const look = new Vector3();
  const toCam = new Vector3();
  let revealStart = -1;
  let ready = false;
  let slow = 0;
  let lastNow = performance.now();
  let lastKey = "";
  let textDrawn = "";
  // The wrap studio's color change: a quick wipe from what's on the car to the pick.
  const swap = { key: "film", on: false, t: 1, from: WRAP_COLORS[0], to: WRAP_COLORS[0] };
  const partW = new Float32Array(REGIONS);
  let partOn = 0;
  // Swapping the car for the visitor's body shape: the one on now drains away from the roof
  // down, then the next pours in from the floor up, as the car first arrived.
  let bodyPhase: "idle" | "out" | "in" = "idle";
  let bodyStart = 0;
  let nextBody: Body = main;
  // The car the picker asked for last frame, so a new pick is noticed once.
  let lastWanted: string | null = null;
  // The studios' backdrop fades in over the scroll film's sky; a new pick fades the old one out first.
  let skyShown: SkyId = "shop";
  let skyMix = 0;

  function placeCamera(s: SceneState) {
    const az = (s.az * Math.PI) / 180;
    const el = (s.el * Math.PI) / 180;
    look.set(s.tx, s.ty, s.tz);
    const tanV = Math.tan((camera.fov * Math.PI) / 360);
    const tanH = tanV * camera.aspect;
    const dist = Math.max(s.w / (tanH * Math.max(0.2, 1 - 2 * Math.abs(s.sx))), s.h / (tanV * Math.max(0.2, 1 - 2 * Math.abs(s.sy))));
    camera.position.set(look.x + Math.sin(az) * Math.cos(el) * dist, look.y + Math.sin(el) * dist, look.z + Math.cos(az) * Math.cos(el) * dist);
    camera.position.y = Math.max(0.25, camera.position.y);
    camera.lookAt(look);
    camera.setViewOffset(width, height, -s.sx * width, s.sy * height, width, height);
    camera.updateProjectionMatrix();
    sky.position.copy(camera.position);
  }

  function frame(s: SceneState) {
    if (!width) return;
    const now = performance.now();
    const dt = now - lastNow;
    lastNow = now;
    // Nothing to draw while a solid panel covers the whole screen.
    if (stage.covered && ready) return;

    if (!reduced && revealStart < 0) revealStart = now;
    const reveal = reduced ? 1 : Math.min(1, (now - revealStart) / 2600);

    // The visitor's car shape shows in the tint and wrap studios; the Range Rover everywhere else.
    const yours = bodyFor(studio.vehicle);
    const vehicleBody = yours && yours.car.id !== RANGE_ROVER ? yours.car.id : null;
    if (vehicleBody && vehicleBody !== lastWanted) loadBody(vehicleBody);
    lastWanted = vehicleBody;
    const inShapeStudio = (s.studioMode === "tint" || s.studioMode === "wrap") && s.studioW > 0.5;
    const wantBody = inShapeStudio && vehicleBody ? bodies.get(vehicleBody) : main;
    const target = typeof wantBody === "object" ? wantBody : wantBody === "loading" ? active : main;
    if (bodyPhase === "idle" && target !== active) {
      if (reduced) activate(target);
      else {
        bodyPhase = "out";
        bodyStart = now;
        nextBody = target;
      }
    }
    let bodyK = 1;
    if (bodyPhase === "out") {
      const k = Math.min(1, (now - bodyStart) / 420);
      bodyK = 1 - k;
      if (k >= 1) {
        activate(nextBody);
        bodyPhase = "in";
        bodyStart = now;
      }
    } else if (bodyPhase === "in") {
      bodyK = Math.min(1, (now - bodyStart) / 950);
      if (bodyK >= 1) bodyPhase = "idle";
    }
    const bodyE = bodyK * bodyK * (3 - 2 * bodyK);
    shared.uReveal.value = (1 - Math.pow(1 - reveal, 2.2)) * bodyE;
    shadow.setOpacity(0.92 * Math.min(1, Math.max(0, reveal * 1.6 - 0.4)) * Math.min(1, 0.25 + bodyE));

    // Under reduced motion only redraw when something actually changed.
    const key = reduced
      ? `${s.dim.toFixed(3)}|${s.tint.toFixed(3)}|${s.wrap.toFixed(3)}|${s.gloss.toFixed(3)}|${s.reel.toFixed(3)}|${s.screens.toFixed(3)}|${s.ppf.toFixed(3)}|${s.film.toFixed(3)}|${width}x${height}` +
        `|${s.az.toFixed(2)}|${s.el.toFixed(2)}|${s.w.toFixed(3)}|${s.tx.toFixed(3)}|${s.tz.toFixed(3)}|${s.sx.toFixed(3)}|${s.sy.toFixed(3)}|${s.studioW.toFixed(2)}|${studio.version}|${studio.wrap.keep}|${s.glass.toFixed(2)}|${s.studioMode}`
      : "";
    if (reduced && key === lastKey && ready && bodyPhase === "idle") return;
    lastKey = key;

    placeCamera(s);
    const t = s.time;
    shared.uTime.value = t;
    skyU.uTime.value = floorU.uTime.value = sparkU.uTime.value = t;
    skyU.uHue.value = floorU.uHue.value = sparkU.uHue.value = s.hue;
    skyU.uFlare.value = s.flare;
    const skyWant = studio.sky.id;
    const skyIn = s.studioMode ? s.studioW : 0;
    if (skyWant !== skyShown && (reduced || skyMix < 0.02)) skyShown = skyWant;
    const skyGoal = skyWant === skyShown && skyShown !== "shop" ? skyIn : 0;
    skyMix = reduced ? skyGoal : skyMix + (skyGoal - skyMix) * (1 - Math.exp((-Math.max(0, dt) / 1000) * 5));
    skyU.uSkyMode.value = SKY_MODE[skyShown];
    skyU.uSkyMix.value = skyMix;
    skyU.uSkyCol.value.set(studio.sky.color);
    floorU.uSkyMix.value = skyMix;
    floorU.uFloorCol.value.copy(FLOOR_GLOW[skyShown] ?? skyU.uSkyCol.value);
    sparkU.uAmount.value = s.sparks;
    sparkU.uStir.value = s.stir;
    sparkU.uPixel.value = ratio;

    // Wrap: the color before and after the one going on now.
    const last = WRAP_COLORS.length - 1;
    const w = Math.min(last, Math.max(0, s.wrap));
    const i = Math.min(last - 1, Math.floor(w));
    const setLooks = (a: Look, b: Look, t: number) => {
      paintU.uColA.value.copy(a.color);
      paintU.uColB.value.copy(b.color);
      paintU.uFlipA.value.copy(a.flip);
      paintU.uFlipB.value.copy(b.flip);
      paintU.uFinA.value.copy(a.finish);
      paintU.uFinB.value.copy(b.finish);
      paintU.uTexA.value = a.tex;
      paintU.uTexB.value = b.tex;
      paintU.uDesA.value = a.design;
      paintU.uDesB.value = b.design;
      paintU.uAccA.value.copy(a.acc);
      paintU.uAccB.value.copy(b.acc);
      paintU.uAccFlipA.value.copy(a.accFlip);
      paintU.uAccFlipB.value.copy(b.accFlip);
      paintU.uAccFinA.value.copy(a.accFin);
      paintU.uAccFinB.value.copy(b.accFin);
      paintU.uAccTexA.value = a.accTex;
      paintU.uAccTexB.value = b.accTex;
      paintU.uWrap.value = t;
    };
    // The wrap studio's pick shows while it's on screen, and stays on the car below it.
    const pick = studio.wrap.pick && ((s.studioMode === "wrap" && s.studioW > 0.5) || studio.wrap.keep) ? studio.wrap.pick : null;
    const filmNow = WRAP_COLORS[Math.round(w)];
    const next = pick ? lookFor(pick) : filmNow;
    const wantKey = pick ? next.code : "film";
    if (wantKey !== swap.key) {
      const showing = swap.on ? (swap.t > 0.5 ? swap.to : swap.from) : filmNow;
      swap.from = showing;
      swap.to = next;
      swap.key = wantKey;
      swap.on = true;
      swap.t = reduced || showing.code === next.code ? 1 : 0;
    }
    if (swap.on) {
      if (swap.key === "film") swap.to = filmNow;
      swap.t = Math.min(1, swap.t + Math.max(0, dt) / 650);
      const e = swap.t * swap.t * (3 - 2 * swap.t);
      setLooks(swap.from, swap.to, swap.t >= 1 ? 1 : e);
      if (swap.key === "film" && swap.t >= 1) swap.on = false;
    } else {
      setLooks(WRAP_COLORS[Math.max(0, i)], WRAP_COLORS[Math.min(last, i + 1)], Math.min(1, Math.max(0, w - Math.max(0, i))));
    }

    // The visitor's text rides along with their pick, fading in and out with it.
    const txt = studio.wrap.text;
    const textKey = `${txt.value}|${txt.font}`;
    if (textKey !== textDrawn) {
      textDrawn = textKey;
      const draw = () => {
        if (textDrawn !== textKey) return;
        drawText(textCanvasEl, txt.value, txt.font);
        textTexture.needsUpdate = true;
        studio.version++;
      };
      if (txt.value && txt.font && document.fonts) document.fonts.load(txt.font.replace("SIZE", "64px"), txt.value).then(draw, draw);
      else draw();
    }
    paintU.uTextCol.value.set(txt.color);
    const textWant = pick && txt.value ? 1 : 0;
    paintU.uTextOn.value = reduced ? textWant : paintU.uTextOn.value + (textWant - paintU.uTextOn.value) * (1 - Math.exp(-Math.max(0, dt) / 1000 * 6));

    // PPF studio: light up the picked part, crossfading when the pick changes.
    const inPpf = s.studioMode === "ppf";
    const regions: number[] = inPpf ? PARTS[studio.ppf.part].regions : [];
    const kp = reduced ? 1 : 1 - Math.exp(-Math.max(0, dt) / 1000 * 7);
    for (let r = 0; r < REGIONS; r++) partW[r] += ((regions.includes(r) ? 1 : 0) - partW[r]) * kp;
    partOn += ((inPpf ? Math.min(1, Math.max(0, (s.studioW - 0.25) / 0.6)) : 0) - partOn) * kp;
    shared.uPartA.value.set(partW[0], partW[1], partW[2], partW[3]);
    shared.uPartB.value.set(partW[4], partW[5], partW[6], partW[7]);
    shared.uPartC.value.set(partW[8], partOn, reduced ? 9 : (now - studio.ppf.picked) / 1000);
    scene.environmentIntensity = 1 + 0.18 * s.studioW;
    paintU.uFilm.value = s.film;
    paintU.uPPF.value = s.ppf;
    paintU.uGloss.value = s.gloss;
    paintU.uLiquid.value = 1 - 0.6 * s.gloss;

    // Window film. In the tint studio each window sweeps to the visitor's shade; elsewhere the
    // side and back glass follow the scroll, each step laid on as a sweep rather than a fade.
    const tint = Math.min(1, Math.max(0, s.tint));
    let lo = CHAPTER_LEVELS[0];
    for (const l of CHAPTER_LEVELS) if (l <= tint + 1e-4) lo = l;
    const hi = CHAPTER_LEVELS.find((l) => l > lo + 1e-4) ?? lo;
    const cw = hi > lo ? Math.min(1, Math.max(0, (tint - lo) / (hi - lo))) : 0;
    const tintOn = s.studioMode === "tint" && s.studioW > 0.5;
    shared.uCabin.value = Math.max(s.glass, s.studioMode === "tint" ? s.studioW : 0) * active.cabin;
    let batch = 0;
    for (const g of GLASS) {
      const G = glass[g];
      const want = tintOn ? levelOf(studio.tint.vlt[g]) : g === "windshield" ? 0 : -1;
      const shown = G.w >= 0.5 ? G.b : G.a;
      if (want >= 0) {
        if (!G.timed || Math.abs(want - G.goal) > 1e-4) {
          // Several windows changing at once go on one after another.
          G.a = shown;
          G.b = want;
          G.goal = want;
          G.timed = true;
          G.start = now + batch++ * 200;
        }
        G.w = reduced ? 1 : Math.min(1, Math.max(0, (now - G.start) / (g === "windshield" ? 1100 : 950)));
      } else if (G.timed) {
        // Back out of the studio: sweep to the scroll's shade, then follow the scroll again.
        if (G.goal !== -1) {
          G.a = shown;
          G.goal = -1;
          G.start = now;
        }
        G.b = tint;
        G.w = reduced ? 1 : Math.min(1, Math.max(0, (now - G.start) / 700));
        if (G.w >= 1) G.timed = false;
      }
      if (!G.timed) {
        G.a = lo;
        G.b = hi;
        const split = active.sideSplit;
        G.w = g === "front" ? Math.min(1, cw / split) : g === "rear" ? Math.min(1, Math.max(0, (cw - split) / (1 - split))) : cw;
      }
      G.u.uTintA.value = G.a;
      G.u.uTintB.value = G.b;
      G.u.uWipe.value = G.w;
    }

    if (door) {
      const a = (-DOOR_OPEN_DEG * Math.PI * Math.min(1, Math.max(0, s.door))) / 180;
      doorTurn.setFromAxisAngle(doorAxis, a);
      door.quaternion.copy(doorRest).multiply(doorTurn);
      if (Math.abs(s.door - bakedDoor) > 0.04 || (s.door < 0.01 && bakedDoor !== 0)) {
        car.updateMatrixWorld(true);
        shadow.bake(scene);
        bakedDoor = s.door < 0.01 ? 0 : s.door;
      }
    }

    reel.update(s, t);
    composer.render();

    if (opts.onLabels) {
      const out: Record<string, LabelPoint> = {};
      for (const [name, p] of Object.entries(anchors)) {
        tmp.copy(p).project(camera);
        toCam.copy(camera.position).sub(p).normalize();
        out[name] = { x: ((tmp.x + 1) / 2) * width, y: ((1 - tmp.y) / 2) * height, front: toCam.dot(sideNormal[name]) > 0.05 };
      }
      // The PPF pick's pin goes on whichever side of the car the camera is.
      const [px, py, pz, nx, ny, nz] = PART_PINS[studio.ppf.part];
      const side = camera.position.x < 0 ? -1 : 1;
      partPin.set(px * side, py, pz);
      partNormal.set(nx * side, ny, nz).normalize();
      tmp.copy(partPin).project(camera);
      toCam.copy(camera.position).sub(partPin).normalize();
      out.part = { x: ((tmp.x + 1) / 2) * width, y: ((1 - tmp.y) / 2) * height, front: toCam.dot(partNormal) > 0.02 };

      // The window film tag: on the studio's window, or on the front side glass in the chapter,
      // showing the shade going on.
      const win: TintWindow = s.studioMode === "tint" ? studio.tint.win : "front";
      const gid: GlassId = win === "full" ? "front" : win;
      const [ap, an] = active.tagAt[gid];
      tagPos.set(ap.x * side, ap.y, ap.z);
      tagNormal.set(an.x * side, an.y, an.z);
      tmp.copy(tagPos).project(camera);
      toCam.copy(camera.position).sub(tagPos);
      const dist = toCam.length();
      toCam.divideScalar(dist);
      // Turn the tag a little to lie along the glass, as the glass turns away from the camera.
      const across = Math.atan2(toCam.x * tagNormal.z - toCam.z * tagNormal.x, toCam.x * tagNormal.x + toCam.z * tagNormal.z);
      const vlt = s.studioMode === "tint" ? studio.tint.vlt[gid] : vltOf(cw > 0.04 ? hi : lo);
      out.tint = {
        x: ((tmp.x + 1) / 2) * width,
        y: ((1 - tmp.y) / 2) * height,
        front: toCam.dot(tagNormal) > 0.05,
        vlt,
        win: s.studioMode === "tint" ? win : "chapter",
        tilt: Math.max(-26, Math.min(26, (across * 180) / Math.PI * 0.45)),
        scale: Math.max(0.86, Math.min(1.1, 4.4 / dist)),
      };
      opts.onLabels(out);
    }

    if (!ready) {
      ready = true;
      opts.onReady?.();
    }

    // If frames run long for a couple of seconds, drop the resolution a step.
    if (!reduced && dt > 0 && dt < 500) {
      slow = dt > 34 ? slow + dt : Math.max(0, slow - dt * 0.5);
      if (slow > 2500 && ratio > 1) {
        ratio = Math.max(1, ratio - 0.25);
        renderer.setPixelRatio(ratio);
        width = 0;
        resize();
        slow = 0;
      }
    }
  }

  return {
    frame,
    dispose() {
      reel.dispose();
      ro.disconnect();
      composer.dispose();
      renderer.dispose();
    },
  };
}

export type CinemaScene = Awaited<ReturnType<typeof createScene>>;
