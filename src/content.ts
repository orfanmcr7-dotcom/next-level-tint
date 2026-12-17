/**
 * Every word on the site lives in this file, so updating the business is one edit.
 *
 * Contact details come from the shop's current website. Prices, reviews and job
 * counts are deliberately left out until the shop supplies real ones.
 */

export const business = {
  name: "Next Level Tint",
  legalName: "Next Level Tint & Vinyl Aesthetics",
  /** The live address (custom domain on GitHub Pages). Also in index.html, robots.txt and sitemap.xml. */
  site: "https://motinting.com/",
  city: "Chantilly, VA",
  phone: "(571) 346-9499",
  phoneHref: "tel:+15713469499",
  smsHref: "sms:+15713469499",
  // Read from a screenshot of the shop's current site.
  street: "25350 Pleasant Valley Rd #120",
  locality: "Chantilly",
  region: "VA",
  postalCode: "20152",
  address: ["25350 Pleasant Valley Rd #120", "Chantilly, VA 20152"],
  mapsHref: "https://www.google.com/maps/search/?api=1&query=25350%20Pleasant%20Valley%20Rd%20%23120%2C%20Chantilly%2C%20VA%2020152",
  hours: [
    ["Mon – Sat", "9:00 am – 6:00 pm"],
    ["Sunday", "By appointment"],
  ] as const,
  /** Machine-readable opening hours for search engines (Sunday is by appointment). */
  openingHours: { days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], opens: "09:00", closes: "18:00" },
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
    { href: "#coating", label: "Coating" },
    { href: "#work", label: "Our work" },
    { href: "#faq", label: "FAQ" },
  ],
  cta: { href: "#quote", label: "Get a free quote" },
};

export const hero = {
  words: ["Tint.", "PPF.", "Wraps."],
  sub: "Ceramic window tint, PPF, vinyl wraps and Ceramic Pro coating in Chantilly, VA, fitted to your car by hand.",
  primary: { href: "#quote", label: "Get a free quote" },
  scrollHint: "Scroll to see each one on the car",
};

/** Window film shades, darkest last. VLT = visible light transmission. */
export const shades = [
  { vlt: 70, name: "Nearly clear", note: "Heat and UV rejection without a tinted look." },
  { vlt: 50, name: "Light", note: "A subtle smoke that cuts glare." },
  { vlt: 35, name: "Medium", note: "Noticeably darker, still easy to see out at night." },
  { vlt: 20, name: "Dark", note: "Real privacy from outside the car." },
  { vlt: 5, name: "Limo", note: "Maximum privacy. In Virginia, only behind the driver on SUVs and pickups." },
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
  carAlt: "A silver Dodge Challenger. As you scroll, the driver's door opens, the windows darken shade by shade, film goes on the front, and a blue wrap wipes over the paint.",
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
      "Virginia sets separate limits for front side windows, rear windows and the windshield, and SUVs and pickups can go darker behind the driver than cars. We'll tell you exactly what's legal on yours before we cut.",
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

/**
 * Ceramic coating. The shop uses the Ceramic Pro range (clip filmed by the shop: 9H, Top Coat, Glass, Wheel & Caliper).
 * Claims stay general: no certification, warranty term or price until the shop confirms them.
 */
export const coating = {
  id: "coating",
  title: "Ceramic coating",
  intro:
    "A liquid nanoceramic layer that bonds to the clear coat and hardens. Paint gets deeper gloss, water beads and sheets off, and dirt has a harder time sticking, so every wash is quicker.",
  product: {
    name: "Ceramic Pro",
    note: "9H on the paint, with Top Coat, Glass and Wheel & Caliper from the same range.",
    tag: "In the shop",
    src: "media/ceramic-pro-kit.mp4",
    poster: "media/ceramic-pro-kit.jpg",
    label: "Ceramic Pro coatings boxed on a car's hood",
  },
  does: [
    { name: "Gloss", note: "A glassy, deeper shine that lasts far longer than wax or sealant." },
    { name: "Water beading", note: "Rain and wash water bead up and run off, taking light dirt with them." },
    { name: "Easier washing", note: "Bug splatter, tar and bird droppings release instead of etching in." },
    { name: "UV and chemicals", note: "A barrier against sun fade, oxidation and harsh cleaners." },
  ],
  doesnt: [
    "Stop rock chips or door dings. That's what PPF is for.",
    "Fix swirls or scratches. The paint gets corrected before it's coated.",
    "Make the car self-cleaning. It still needs a gentle wash.",
  ],
  facts: [
    { label: "Typical turnaround", value: "1–3 days with prep" },
    { label: "Coating", value: "Ceramic Pro 9H" },
    { label: "Pairs well with", value: "PPF up front" },
  ],
};

/**
 * The shop's own footage. Captions describe only what's on screen.
 * Files live in public/media; posters are each clip's first frame.
 */
export const work = {
  id: "work",
  title: "From the shop floor",
  intro: "Real jobs, filmed in our bays. No stock photos.",
  clips: [
    {
      src: "media/ppf-truck.mp4",
      poster: "media/ppf-truck.jpg",
      tag: "PPF",
      title: "Clear film over factory graphics",
      body: "PPF going on wet. The slip solution lets the film float into place before it's squeegeed down.",
    },
    {
      src: "media/satin-hood.mp4",
      poster: "media/satin-hood.jpg",
      tag: "Satin",
      title: "Satin stripe on a gloss-black hood",
      body: "Satin film turns part of a gloss panel flat, for a two-tone look with no paint involved.",
    },
    {
      src: "media/stripes-charger.mp4",
      poster: "media/stripes-charger.jpg",
      tag: "Stripes",
      title: "White stripes on a blue Charger",
      body: "Dual stripes run over the hood, through the grille and down the bumper.",
    },
  ],
  wall: {
    src: "media/film-wall.mp4",
    poster: "media/film-wall.jpg",
    title: "The film wall",
    body: "What's on our shelves right now.",
    brands: [
      { name: "Ceramic Pro", note: "Coatings" },
      { name: "KAVACA", note: "Paint protection and window film" },
      { name: "LLumar", note: "Window film" },
    ],
  },
  pause: "Pause video",
  play: "Play video",
};

/**
 * Word for word from the shop's current site. Only the part of the review that was
 * fully readable is used, and the reviewer's name was too small to read reliably,
 * so the car and the job stand in for it. Add more here as { quote, stars, source }.
 */
export const reviews = {
  title: "What our clients say",
  items: [
    {
      quote: "Had my 2021 Ford Mustang tinted at Next Level Tint and I am completely blown away by the results!",
      stars: 5,
      source: "2021 Ford Mustang, window tint",
    },
  ],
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
    { title: "Ceramic coating", body: "Keep it dry for the first day and skip washing for about a week while the coating cures." },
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
      a: "In Virginia it depends on the window and the vehicle. Front side windows have the strictest limit, SUVs and pickups can go darker behind the driver than sedans and coupes, and the windshield only takes a strip at the top. We check the rules for your car before we cut.",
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
      q: "Ceramic coating or PPF?",
      a: "They do different jobs. PPF is a physical layer that takes rock chips; a coating is a hard, slick layer that keeps paint glossy and easy to clean. Many owners do both: PPF on the front, coating over the whole car, film included.",
    },
    {
      q: "Can I put PPF and a wrap on the same car?",
      a: "Yes. The usual order is the wrap first for the color, then PPF over high-impact areas like the bumper and hood. We'll plan the layers together.",
    },
  ],
};

export const quote = {
  title: "Get a free quote",
  intro: "Revamp your ride and hit the streets in style. Tell us about the car and what you'd like done, and we'll reply with options and a price.",
  services: ["Window tint", "Paint protection film", "Vinyl wrap", "Ceramic coating", "Not sure yet"],
  shadeOptions: ["Not sure", "70%", "50%", "35%", "20%", "5%"],
  submit: "Send my request",
  // Shown when no quoteEndpoint is set: the request can't be emailed from the page.
  offline: {
    title: "Your request is ready to send",
    body: "Text it to us, or copy it into a message.",
  },
};

export const footer = {
  tagline: "Premium vehicle wraps, window tinting, PPF, ceramic coating and custom services in Chantilly, VA.",
};
