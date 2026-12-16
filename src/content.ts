/**
 * Every word on the site lives in this file, so updating the business is one edit.
 *
 * SAMPLE marks a stand-in. Replace those with the shop's real details before the
 * site goes live. Prices, reviews and job counts are deliberately left out until
 * the shop supplies real ones.
 */

export const business = {
  name: "Next Level Tint",
  // SAMPLE: phone, address and hours.
  phone: "(555) 010-0199",
  phoneHref: "tel:+15550100199",
  smsHref: "sms:+15550100199",
  address: ["1200 Commerce Dr, Suite 4", "Springfield"],
  hours: [
    ["Mon – Fri", "9:00 am – 6:00 pm"],
    ["Saturday", "10:00 am – 3:00 pm"],
    ["Sunday", "Closed"],
  ] as const,
  sampleNote: "Sample phone, address and hours. Replace them in src/content.ts.",
  // Optional: leave empty to hide.
  email: "",
  instagram: "",
  /**
   * Optional: a form service URL that accepts POST (Formspree, Basin, Netlify Forms…).
   * While empty, the quote form builds the request for the visitor to text or copy.
   */
  quoteEndpoint: "",
};

export const nav = {
  links: [
    { href: "#tint", label: "Window tint" },
    { href: "#ppf", label: "PPF" },
    { href: "#wraps", label: "Wraps" },
    { href: "#process", label: "How it works" },
    { href: "#faq", label: "FAQ" },
  ],
  cta: { href: "#quote", label: "Get a free quote" },
};

export const hero = {
  words: ["Tint.", "PPF.", "Wraps."],
  sub: "Ceramic window tint, clear paint protection film and color-change vinyl, cut to your car's exact pattern and installed by hand.",
  primary: { href: "#quote", label: "Get a free quote" },
  scrollHint: "Scroll to see each one on the car",
};

/** Window film shades, darkest last. VLT = visible light transmission. */
export const shades = [
  { vlt: 70, name: "Nearly clear", note: "Heat and UV rejection without a tinted look." },
  { vlt: 50, name: "Light", note: "A subtle smoke that cuts glare." },
  { vlt: 35, name: "Medium", note: "Noticeably darker, still easy to see out at night." },
  { vlt: 20, name: "Dark", note: "Real privacy from outside the car." },
  { vlt: 5, name: "Limo", note: "Maximum privacy. Usually legal on rear glass only." },
] as const;

export const stage = {
  beats: [
    {
      id: "tint",
      short: "Tint",
      title: "Window tint",
      body: "Ceramic film blocks 99% of UV and rejects heat without going mirror-dark. You choose how much light gets through.",
      readoutLabel: "Light through the glass",
    },
    {
      id: "ppf",
      short: "PPF",
      title: "Paint protection film",
      body: "Clear urethane over the parts that take the hits from the road. Light swirls in the top coat heal with heat.",
      readoutLabel: "Shown: full front",
    },
    {
      id: "wrap",
      short: "Wrap",
      title: "Vinyl wrap",
      body: "A new color without a respray. The factory paint stays protected underneath, and the wrap peels off clean when you're done.",
      readoutLabel: "Shown: satin midnight blue",
    },
  ],
  finale: {
    title: "All three, planned in one visit",
    body: "Tell us the car and what you're after. We'll put the film, the shade and the finish together.",
  },
  ppfLabels: ["Hood", "Mirrors", "Fenders", "Bumper"],
};

export const services = {
  tint: {
    id: "tint",
    title: "Window tint",
    intro:
      "Most cars leave the factory with clear front glass and lightly dyed rear glass. Film evens that out, keeps the cabin cooler and blocks the UV that fades leather and dashboards.",
    films: [
      {
        name: "Ceramic",
        note: "The most heat rejection at any shade, no haze and no interference with phone, GPS or radio signals.",
      },
      {
        name: "Carbon",
        note: "A deep matte look that won't fade to purple, at a lower price than ceramic.",
      },
    ],
    coverage: ["Side and rear windows", "Windshield sun strip", "Full windshield in clear ceramic", "Sunroof and panoramic roofs"],
    facts: [
      { label: "Typical install", value: "2–4 hours" },
      { label: "UV blocked", value: "99%" },
      { label: "Warranty", value: "Manufacturer-backed" },
    ],
    legal:
      "Tint limits are set by each state and differ for front, rear and windshield glass. We check your state's limits before we cut.",
  },
  ppf: {
    id: "ppf",
    title: "Paint protection film",
    intro:
      "PPF is a clear, flexible urethane film that takes rock chips, bug acid and parking-lot scuffs instead of your paint. Gloss film disappears on the car; matte film turns gloss paint satin.",
    packages: [
      { name: "Partial front", covers: "Bumper, headlights, mirrors and the leading edge of the hood and fenders" },
      { name: "Full front", covers: "Full bumper, hood, fenders, mirrors and headlights" },
      { name: "Track pack", covers: "Full front plus rocker panels, A-pillars and the roof's leading edge" },
      { name: "Full body", covers: "Every painted panel on the car" },
    ],
    why: [
      { name: "Takes the hit", note: "Rock chips and road debris dent the film, not the clear coat underneath." },
      { name: "Heals itself", note: "Light swirls in the top coat level out in the sun or with warm water." },
      { name: "Stays clear", note: "Modern urethane is UV-stabilized, so it doesn't yellow the way old film did." },
    ],
    facts: [
      { label: "Typical install", value: "1–2 days, full front" },
      { label: "Finish", value: "Gloss or matte" },
      { label: "Warranty", value: "Usually 10 years on premium film" },
    ],
  },
  wraps: {
    id: "wraps",
    title: "Vinyl wraps",
    intro:
      "Cast vinyl changes the whole look of a car and comes off when you sell it or want something new. It also shields the paint underneath from sun and light scratches.",
    options: [
      { name: "Full color change", note: "Every painted surface, with door jambs on request" },
      { name: "Partial", note: "Roof, hood, mirrors or a contrasting accent" },
      { name: "Chrome delete", note: "Window trim, badges and grilles in gloss or satin black" },
      { name: "Commercial", note: "Lettering and graphics for work vehicles" },
    ],
    finishes: [
      { name: "Gloss", kind: "gloss" },
      { name: "Satin", kind: "satin" },
      { name: "Matte", kind: "matte" },
      { name: "Metallic", kind: "metallic" },
      { name: "Color-shift", kind: "shift" },
    ],
    facts: [
      { label: "Typical install", value: "3–5 days, full car" },
      { label: "Lifespan", value: "Typically 5–7 years with care" },
      { label: "Removal", value: "Clean on factory paint" },
    ],
  },
};

export const process = {
  title: "How a job goes",
  steps: [
    {
      title: "Get a quote",
      body: "Send your year, make and model and what you want done. We reply with film options and a price.",
    },
    {
      title: "Book a drop-off",
      body: "Tint is usually same-day. PPF and wraps need the car for a day or more, depending on coverage.",
    },
    {
      title: "Install",
      body: "The car is washed and decontaminated, the film is cut to your car's pattern, and every edge is finished clean.",
    },
    {
      title: "Inspect together",
      body: "We look over every panel and edge with you under good light, then go through aftercare before you drive off.",
    },
  ],
  aftercare: [
    { title: "Window tint", body: "Keep the windows up for 3–5 days. A little haze or small water pockets are normal while it cures." },
    { title: "PPF", body: "Wait a few days before the first wash, and keep pressure-washer tips away from the film's edges." },
    { title: "Wraps", body: "Hand wash only for the first week. No abrasive polish or wax on satin and matte finishes." },
  ],
};

export const faq = {
  title: "Questions we get every week",
  items: [
    {
      q: "Is ceramic tint worth it over carbon?",
      a: "Ceramic rejects more infrared heat at the same shade, so a lighter shade can still feel cooler inside. Carbon gives you the dark, matte look for less money. If heat is the main reason you're tinting, ceramic is the one to get.",
    },
    {
      q: "How dark can I legally go?",
      a: "It depends on your state and on which window. Front side windows are usually the most restricted, rear windows often allow darker film, and most windshields only allow a strip at the top. We check your state's limits before we cut.",
    },
    {
      q: "When can I roll my windows down?",
      a: "Give it 3–5 days, longer in cold or damp weather, so the adhesive can set. Haze or small bubbles in the first days are moisture drying out and clear on their own.",
    },
    {
      q: "Will PPF turn yellow?",
      a: "Modern urethane films are UV-stabilized, and premium films are usually warrantied against yellowing, cracking and peeling for 10 years. Older or bargain films are the ones that yellow.",
    },
    {
      q: "Will a wrap damage my paint?",
      a: "Quality cast vinyl comes off factory paint cleanly. Repainted panels or areas with chips can lift when vinyl is removed, so we inspect the paint first and tell you about any risk.",
    },
    {
      q: "Can I put PPF and a wrap on the same car?",
      a: "Yes. The usual order is the wrap first for the color, then PPF over high-impact areas like the bumper and hood. We'll plan the layers together.",
    },
  ],
};

export const quote = {
  title: "Get a free quote",
  intro: "Tell us about the car and what you'd like done. We'll reply with options and a price.",
  services: ["Window tint", "Paint protection film", "Vinyl wrap", "Not sure yet"],
  shadeOptions: ["Not sure", "70%", "50%", "35%", "20%", "5%"],
  submit: "Send my request",
  // Shown when no quoteEndpoint is set: the request can't be emailed from the page.
  offline: {
    title: "Your request is ready to send",
    body: "Text it to us, or copy it into a message.",
  },
};

export const footer = {
  tagline: "Window tint, paint protection film and vinyl wraps.",
};
