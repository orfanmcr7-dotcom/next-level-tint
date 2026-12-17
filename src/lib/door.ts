/**
 * The driver's door of the photo car, swung open in true perspective.
 *
 * The camera was recovered from the photo: verticals are vertical (no pitch), the horizon sits at
 * cam.cy, and the vanishing points of the car's length and width give the two directions below.
 * The door is a flat panel hinged on a vertical line at its front seam. Opening it rotates the rear
 * edge out toward the camera; the projected corners give a homography that CSS applies as matrix3d.
 * Units: px of the cropped photo (CAR.view), camera space x right, y down, z away from the camera.
 */
import { CAR } from "@/lib/car-photo";

type V3 = [number, number, number];
type P2 = [number, number];

const { f, cx, cy } = CAR.cam;
const ALONG: V3 = [0.6866, 0, 0.7271]; // hinge toward the rear of the car
const OUT: V3 = [0.7271, 0, -0.6866]; // out of the door skin
const GROUND_Y = 0.29; // floor height in the same units (door bottom is 0.22, about 30 cm higher)

const hingeX = (CAR.doorQuad.ft[0] - cx) / f;
const TOP: V3 = [hingeX, (CAR.doorQuad.ft[1] - cy) / f, 1];
const BOTTOM: V3 = [hingeX, (CAR.doorQuad.fb[1] - cy) / f, 1];
// Door length chosen so the closed rear edge lands on the rear seam in the photo.
const rearDx = CAR.doorQuad.rt[0] - cx;
const LENGTH = (f * hingeX - rearDx) / (rearDx * ALONG[2] - f * ALONG[0]);

const add = (a: V3, b: V3, k: number): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const project = (p: V3): P2 => [cx + (f * p[0]) / p[2], cy + (f * p[1]) / p[2]];

function frame(deg: number) {
  const t = (deg * Math.PI) / 180;
  const c = Math.cos(t);
  const s = Math.sin(t);
  const dir: V3 = [ALONG[0] * c + OUT[0] * s, 0, ALONG[2] * c + OUT[2] * s];
  const normal: V3 = [OUT[0] * c - ALONG[0] * s, 0, OUT[2] * c - ALONG[2] * s];
  return { dir, normal };
}

function quad(deg: number): P2[] {
  const { dir } = frame(deg);
  return [project(TOP), project(add(TOP, dir, LENGTH)), project(add(BOTTOM, dir, LENGTH)), project(BOTTOM)];
}

/** Solve for the 3x3 homography (h33 = 1) taking quad a onto quad b. */
function homography(a: P2[], b: P2[]) {
  const m: number[][] = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = a[i];
    const [u, v] = b[i];
    m.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u]);
    m.push([0, 0, 0, x, y, 1, -v * x, -v * y, v]);
  }
  for (let col = 0; col < 8; col++) {
    let pivot = col;
    for (let r = col + 1; r < 8; r++) if (Math.abs(m[r][col]) > Math.abs(m[pivot][col])) pivot = r;
    [m[col], m[pivot]] = [m[pivot], m[col]];
    for (let r = 0; r < 8; r++) {
      if (r === col) continue;
      const k = m[r][col] / m[col][col];
      for (let c2 = col; c2 < 9; c2++) m[r][c2] -= k * m[col][c2];
    }
  }
  return m.map((row, i) => row[8] / row[i]);
}

const CLOSED = quad(0);

/** CSS transform for the door layer (transform-origin 0 0) at `deg` open. */
export function doorTransform(deg: number) {
  if (deg <= 0.01) return "none";
  const [a, b, c, d, e, g, h, i] = homography(CLOSED, quad(deg));
  const n = (v: number) => +v.toFixed(7);
  return `matrix3d(${n(a)},${n(d)},0,${n(h)},${n(b)},${n(e)},0,${n(i)},0,0,1,0,${n(c)},${n(g)},0,1)`;
}

/** Outline of the open door's shadow on the floor, as an SVG path in crop px. */
export function doorShadowPath(deg: number) {
  const { dir, normal } = frame(deg);
  const floor: V3 = [BOTTOM[0], GROUND_Y, BOTTOM[2]];
  const spread = 0.05;
  const pts = [
    add(floor, normal, -spread),
    add(add(floor, dir, LENGTH * 1.02), normal, -spread),
    add(add(floor, dir, LENGTH * 1.02), normal, spread * 1.6),
    add(floor, normal, spread * 1.6),
  ].map(project);
  return `M${pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("L")}Z`;
}

/** How squarely the door skin faces the camera, 0..1, for the moving reflection. */
export function doorFacing(deg: number) {
  const { normal } = frame(deg);
  const toCam: V3 = [-hingeX, -0.13, -1];
  const len = Math.hypot(...toCam);
  return Math.max(0, (normal[0] * toCam[0] + normal[2] * toCam[2]) / len);
}

export const DOOR_MAX_DEG = 30;
