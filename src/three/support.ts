/** Shared, three.js-free bits the page needs before the 3D code loads. */

/** The footage pause button, read by the scene each frame. */
export const reelControl = { paused: false };

/** Set while a solid panel fills the screen (src/lib/sheets.ts): the 3D scene needn't draw. */
export const stage = { covered: false };

export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

let gl: boolean | null = null;
export function supportsWebGL2() {
  if (gl === null) {
    try {
      gl = !!document.createElement("canvas").getContext("webgl2");
    } catch {
      gl = false;
    }
  }
  return gl;
}

/** The 3D film runs with WebGL2 and full motion; otherwise the page falls back to plain sections. */
export const runs3d = () => supportsWebGL2() && !prefersReducedMotion();
