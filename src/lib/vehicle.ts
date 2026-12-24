import { studio } from "@/three/studio";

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
