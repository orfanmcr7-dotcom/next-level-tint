import { type CSSProperties, useRef, useState } from "react";

import { studios } from "@/content";
import { type CarPhoto } from "@/lib/car-photos";
import { currentPhoto, showPhoto, stepPhoto, useCarPhotos } from "@/lib/car-photo-view";
import { useChosenVehicle } from "@/lib/vehicle";
import type { Vehicle } from "@/three/studio";

const c = studios.vehicle;
const nameOf = (v: Vehicle) => `${v.year} ${v.make} ${v.model}`;

/** "By Kevauto, CC BY-SA 4.0, via Wikimedia Commons", linked to the photo's page and its license. */
function Credit({ photo, className }: { photo: CarPhoto; className: string }) {
  return (
    <span className={className}>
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
  );
}

function Chevron({ dir }: { dir: "left" | "right" }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d={dir === "left" ? "M12.5 4.5 7 10l5.5 5.5" : "M7.5 4.5 13 10l-5.5 5.5"} />
    </svg>
  );
}

/**
 * Under the Year, Make and Model menus: the car's name and body type, and a switch between its
 * photo and the 3D car. The photo itself, its credit and the arrows are on the big photo.
 */
export function CarPhotoCard({ vehicle }: { vehicle: Vehicle }) {
  const root = useRef<HTMLDivElement>(null);
  const view = useCarPhotos(vehicle, root);
  const loading = view.loading || view.key !== `${vehicle.year}|${vehicle.make}|${vehicle.model}`;
  const photo = loading ? null : currentPhoto(view);
  const showing = !!photo && view.show;
  const body = c.bodyNames[vehicle.body] ?? "";
  const n = view.photos.length;

  return (
    <div ref={root} className="car-photo" aria-busy={loading} data-state={loading ? "loading" : photo ? "photo" : "none"}>
      <p className="car-photo-line">
        <span className="car-photo-name">{nameOf(vehicle)}</span>
        {body && <span className="car-photo-body">{body}</span>}
      </p>
      <p className="car-photo-line car-photo-what" aria-live="polite">
        {loading ? (
          c.photoFinding
        ) : photo ? (
          <>
            <button type="button" className="car-photo-swap" aria-pressed={showing} onClick={() => showPhoto(!showing)}>
              {showing ? c.see3d : c.seePhoto}
            </button>
            {n > 1 && <span className="car-photo-count">{c.photoCount.replace("{n}", String(n))}</span>}
          </>
        ) : view.reached ? (
          c.photoNone
        ) : (
          c.photoUnreachable
        )}
      </p>
    </div>
  );
}

/**
 * The visitor's car, big, where the 3D car stands in the tint and wrap studios. It comes up
 * each time they pick a car and steps aside (the 3D car fades back in) when they try a film.
 */
export function CarStage() {
  const vehicle = useChosenVehicle();
  const root = useRef<HTMLDivElement>(null);
  const view = useCarPhotos(vehicle, root);
  const photo = vehicle ? currentPhoto(view) : null;
  const on = !!photo && view.show;
  // The big photo, falling back to the card's size if the big one won't load.
  const [small, setSmall] = useState<Set<string>>(() => new Set());

  return (
    <div ref={root} className="car-stage" data-on={on ? "" : undefined} aria-hidden={!on} inert={!on}>
      {photo && vehicle && (
        <figure className="car-stage-frame" style={{ "--ar": (photo.w / photo.h).toFixed(4) } as CSSProperties}>
          <img
            key={photo.big}
            src={small.has(photo.big) ? photo.src : photo.big}
            alt={`${nameOf(vehicle)}: ${photo.title}`}
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setSmall((s) => new Set(s).add(photo.big))}
          />
          <figcaption className="car-stage-tag">
            <span className="car-stage-name">{nameOf(vehicle)}</span>
            <span className="car-stage-body">
              {[c.bodyNames[vehicle.body], photo.year !== vehicle.year && photo.year ? `${c.photoYear} ${photo.year}` : ""].filter(Boolean).join(" · ")}
            </span>
          </figcaption>
          <Credit photo={photo} className="car-stage-credit" />
          {view.photos.length > 1 && (
            <>
              <button type="button" className="car-stage-step is-prev" onClick={() => stepPhoto(-1)} aria-label={c.photoPrev}>
                <Chevron dir="left" />
              </button>
              <button type="button" className="car-stage-step is-next" onClick={() => stepPhoto(1)} aria-label={c.photoNext}>
                <Chevron dir="right" />
              </button>
            </>
          )}
          <button type="button" className="car-stage-3d" onClick={() => showPhoto(false)}>
            {c.see3d}
          </button>
        </figure>
      )}
    </div>
  );
}
