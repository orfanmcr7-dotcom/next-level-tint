import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { business, footer } from "./content";
import { watchFly } from "./lib/fly";
import { watchMusic } from "./lib/music";
import { watchSheets } from "./lib/sheets";

document.documentElement.classList.add("js");

// Shop details for search engines, built from the same content file as the page.
const ld = document.createElement("script");
ld.type = "application/ld+json";
ld.textContent = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "AutomotiveBusiness",
  name: business.legalName,
  alternateName: business.name,
  description: footer.tagline,
  url: business.site,
  image: `${business.site}og.jpg`,
  telephone: business.phoneHref.replace("tel:", ""),
  address: {
    "@type": "PostalAddress",
    streetAddress: business.street,
    addressLocality: business.locality,
    addressRegion: business.region,
    postalCode: business.postalCode,
    addressCountry: "US",
  },
  openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: business.openingHours.days, opens: business.openingHours.opens, closes: business.openingHours.closes }],
});
document.head.append(ld);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Text and panels swing in from the side as they scroll into view.
watchFly();
// Panels slide up over each other and over the car, so the page reads as one screen.
watchSheets();
// Background music starts on the visitor's first tap, click or key press.
watchMusic();
