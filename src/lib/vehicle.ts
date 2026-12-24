import { useSyncExternalStore } from "react";

import { setVehicle, studio, type Vehicle } from "@/three/studio";

const CAR_KEY = "nlt-vehicle";

/** Year, make and model as chosen so far, shared by the tint and wrap studios and kept between visits. */
export type Draft = { year: number | null; make: string | null; model: string | null };
let draft: Draft = { year: null, make: null, model: null };
const listeners = new Set<() => void>();
export function setDraft(next: Draft, vehicle?: Vehicle | null) {
  draft = next;
  if (vehicle !== undefined) {
    setVehicle(vehicle);
    try {
      if (vehicle) localStorage.setItem(CAR_KEY, JSON.stringify(vehicle));
      else localStorage.removeItem(CAR_KEY);
    } catch {
      // Private browsing can refuse storage; the pick still works for this visit.
    }
  }
  for (const l of listeners) l();
}
try {
  const v = JSON.parse(localStorage.getItem(CAR_KEY) ?? "null") as Vehicle | null;
  if (v && typeof v.year === "number" && typeof v.make === "string" && typeof v.model === "string" && typeof v.body === "string") {
    draft = { year: v.year, make: v.make, model: v.model };
    setVehicle(v);
  }
} catch {
  // Nothing saved, or something unreadable: start fresh.
}
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export const useDraft = () => useSyncExternalStore(subscribe, () => draft);

/** The visitor's car once year, make and model are all picked; null before that. */
export function useChosenVehicle(): Vehicle | null {
  const d = useDraft();
  const v = studio.vehicle;
  return v && d.model === v.model && d.make === v.make && d.year === v.year ? v : null;
}

/** "2019 Honda Accord", or "" before a model is picked in the studios. */
export const vehicleName = () => {
  const v = studio.vehicle;
  return v ? `${v.year} ${v.make} ${v.model}` : "";
};

/** Put the visitor's car into the quote form's vehicle field, unless they've typed one there already. */
export function fillQuoteVehicle() {
  const name = vehicleName();
  const field = document.querySelector<HTMLInputElement>("#q-vehicle");
  if (name && field && !field.value.trim()) field.value = name;
}
