// viewBox: the car spans x 94–1136, ground at y 392.
export const CAR_VIEWBOX = { x: 70, y: 96, w: 1090, h: 324 };

/** Points on the car (viewBox units) where the PPF beat pins its labels. */
export const PPF_POINTS: { x: number; y: number; side: "left" | "right" }[] = [
  { x: 1012, y: 214, side: "right" }, // hood
  { x: 934, y: 204, side: "left" }, // mirrors
  { x: 870, y: 258, side: "left" }, // fenders
  { x: 1120, y: 300, side: "right" }, // bumper
];
