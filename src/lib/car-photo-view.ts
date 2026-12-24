import { type RefObject, useEffect, useSyncExternalStore } from "react";

import { type CarPhoto, findCarPhotos } from "@/lib/car-photos";
import { setPhotoView, type Vehicle } from "@/three/studio";

/**
 * The photos of the visitor's car, shared by the card in each studio's panel and the big photo
 * that stands in for the 3D car. Picking a new car brings its photo up; changing the film
 * (a shade, a color, a design, turning the car) brings the 3D car back to show it.
 */
export type PhotoView = {
  /** The car these photos are of, as "year|make|model"; null before one is picked. */
  key: string | null;
  loading: boolean;
  photos: CarPhoto[];
  /** False when no photo site could be reached. */
  reached: boolean;
  /** Which photo is up. */
  index: number;
  /** The photo shows in place of the 3D car (once there is one). */
  show: boolean;
};

let view: PhotoView = { key: null, loading: false, photos: [], reached: true, index: 0, show: true };
const listeners = new Set<() => void>();
/** Photos whose image wouldn't load (a moved file, a blocked site): skipped from then on. */
const broken = new Set<string>();

const keyOf = (v: Vehicle) => `${v.year}|${v.make}|${v.model}`;

function update(next: Partial<PhotoView>) {
  view = { ...view, ...next };
  view.index = Math.min(view.index, Math.max(0, view.photos.length - 1));
  setPhotoView(view.show && !view.loading && view.photos.length > 0);
  for (const l of listeners) l();
}

function lookFor(v: Vehicle | null) {
  const key = v ? keyOf(v) : null;
  if (key === view.key) return;
  if (!v) return update({ key: null, loading: false, photos: [], index: 0 });
  update({ key, loading: true, photos: [], reached: true, index: 0, show: true });
  findCarPhotos(v).then(({ photos, reached }) => {
    if (view.key !== key) return;
    update({ loading: false, photos: photos.filter((p) => !broken.has(p.src)), reached });
    // Try every photo now, so one that won't load never comes up.
    for (const p of photos) {
      const img = new Image();
      img.referrerPolicy = "no-referrer";
      img.onerror = () => {
        broken.add(p.src);
        if (view.key === key) update({ photos: view.photos.filter((x) => x.src !== p.src) });
      };
      img.src = p.src;
    }
  });
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/**
 * The photos of this car. They're looked up once `near` comes close to the screen, so a car
 * remembered from an earlier visit isn't searched for until the visitor reaches a studio.
 */
export function useCarPhotos(vehicle: Vehicle | null, near: RefObject<Element | null>) {
  const state = useSyncExternalStore(subscribe, () => view);
  const key = vehicle ? keyOf(vehicle) : "";
  useEffect(() => {
    if (!vehicle) return lookFor(null);
    const el = near.current;
    if (!el || typeof IntersectionObserver === "undefined") return lookFor(vehicle);
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        lookFor(vehicle);
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
    // The search depends on the car only, which the key spells out.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, near]);
  return state;
}

/** The photo up now, or null while searching or when there's none. */
export const currentPhoto = (v: PhotoView): CarPhoto | null => (v.loading ? null : (v.photos[v.index] ?? null));

/** Show the photo in place of the 3D car, or the 3D car again. */
export function showPhoto(on: boolean) {
  if (view.show !== on) update({ show: on });
}

/** Flip to the next (1) or previous (-1) photo, and show it. */
export function stepPhoto(d: number) {
  const n = view.photos.length;
  if (n) update({ index: (view.index + d + n) % n, show: true });
}
