import { useEffect, useRef, useState } from "react";

import { studios } from "@/content";
import { type CarPhoto, findCarPhotos } from "@/lib/car-photos";
import type { Vehicle } from "@/three/studio";

type Found = { key: string; photos: CarPhoto[] | null; reached: boolean };

/**
 * A real photo of the visitor's car beside its name and body type, from free-licensed photo
 * sites, credited to its photographer. Arrows flip through the others found; tapping the photo
 * opens it bigger.
 */
export function CarPhotoCard({ vehicle }: { vehicle: Vehicle }) {
  const c = studios.vehicle;
  const key = `${vehicle.year}|${vehicle.make}|${vehicle.model}`;
  const [found, setFound] = useState<Found>({ key, photos: null, reached: true });
  const [index, setIndex] = useState(0);
  // Photos whose image wouldn't load (a moved file, a blocked site): skipped from then on.
  const [broken, setBroken] = useState<Set<string>>(() => new Set());
  const dialog = useRef<HTMLDialogElement>(null);
  // The big photo loads only once someone opens it.
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    let on = true;
    findCarPhotos(vehicle).then(({ photos, reached }) => {
      if (!on) return;
      setFound({ key, photos, reached });
      setIndex(0);
      // Try every photo's image now, so one that won't load never comes up.
      for (const p of photos) {
        const img = new Image();
        img.referrerPolicy = "no-referrer";
        img.onerror = () => on && setBroken((b) => new Set(b).add(p.src));
        img.src = p.src;
      }
    });
    return () => {
      on = false;
    };
    // The search depends on the car only, which the key spells out.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const name = `${vehicle.year} ${vehicle.make} ${vehicle.model}`;
  const body = c.bodyNames[vehicle.body] ?? "";
  const loading = found.key !== key || found.photos === null;
  const photos = loading ? [] : found.photos!.filter((p) => !broken.has(p.src));
  const at = Math.min(index, Math.max(0, photos.length - 1));
  const photo = photos[at];
  const step = (d: number) => setIndex((at + d + photos.length) % photos.length);

  const caption = photo && (
    <>
      <span className="car-photo-what">
        {photo.year === vehicle.year ? c.photoExact : c.photoClosest} {photo.title}
      </span>
      <span className="car-photo-credit">
        {c.photoBy}{" "}
        <a href={photo.page} target="_blank" rel="noopener noreferrer">
          {photo.author}
        </a>
        ,{" "}
        {photo.licenseUrl ? (
          <a href={photo.licenseUrl} target="_blank" rel="noopener noreferrer">
            {photo.license}
          </a>
        ) : (
          photo.license
        )}
        , {c.photoVia} {photo.site}
      </span>
    </>
  );

  return (
    <figure className="car-photo" aria-busy={loading} data-state={loading ? "loading" : photo ? "photo" : "none"}>
      {photo ? (
        <button type="button" className="car-photo-img" onClick={() => {
            setZoomed(true);
            dialog.current?.showModal();
          }}
          aria-label={`${c.enlarge}: ${photo.title}`}>
          <img
            key={photo.src}
            src={photo.src}
            alt={photo.title}
            width={photo.w}
            height={photo.h}
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setBroken((b) => new Set(b).add(photo.src))}
          />
        </button>
      ) : (
        <div className="car-photo-img car-photo-empty" aria-hidden="true">
          {!loading && (
            <svg viewBox="0 0 48 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 17v-3.5c0-1 .7-1.8 1.7-2l6.3-1.2 5.6-4.4c.8-.6 1.7-.9 2.7-.9h9.4c1 0 2 .4 2.7 1.1l4.3 4.2 6.4 1.2c1 .2 1.9 1.1 1.9 2.2V17" />
              <path d="M3 17h5M17 17h14M40 17h5" />
              <circle cx="12.5" cy="17.5" r="3.5" />
              <circle cx="35.5" cy="17.5" r="3.5" />
            </svg>
          )}
        </div>
      )}
      <figcaption className="car-photo-text">
        <span className="car-photo-name">{name}</span>
        {body && <span className="car-photo-body">{body}</span>}
        {loading ? (
          <span className="car-photo-what">{c.photoFinding}</span>
        ) : photo ? (
          caption
        ) : (
          <span className="car-photo-what">{found.reached ? c.photoNone : c.photoUnreachable}</span>
        )}
        {photos.length > 1 && (
          <span className="car-photo-nav">
            <button type="button" className="car-photo-step" onClick={() => step(-1)} aria-label={c.photoPrev}>
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M12.5 4.5 7 10l5.5 5.5" />
              </svg>
            </button>
            <span className="readout" aria-live="polite">
              {at + 1}/{photos.length}
            </span>
            <button type="button" className="car-photo-step" onClick={() => step(1)} aria-label={c.photoNext}>
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M7.5 4.5 13 10l-5.5 5.5" />
              </svg>
            </button>
          </span>
        )}
      </figcaption>
      {photo && (
        <dialog
          ref={dialog}
          className="car-photo-dialog"
          aria-label={name}
          onClose={() => setZoomed(false)}
          onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        >
          {zoomed && <img src={photo.big} alt={photo.title} referrerPolicy="no-referrer" />}
          <div className="car-photo-dialog-text">
            <span className="car-photo-name">{name}</span>
            {caption}
          </div>
          <button type="button" className="car-photo-close" onClick={() => dialog.current?.close()}>
            {c.close}
          </button>
        </dialog>
      )}
    </figure>
  );
}
