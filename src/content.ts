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
  scrollHint: "Scroll, and watch it happen on the car",
  where: "Chantilly, VA",
};

/** Window film shades, darkest last. VLT = visible light transmission. */
export const shades = [
  { vlt: 70, name: "Nearly clear", note: "Heat and UV rejection without a tinted look." },
  { vlt: 50, name: "Light", note: "A subtle smoke that cuts glare." },
  { vlt: 35, name: "Medium", note: "Noticeably darker, still easy to see out at night." },
  { vlt: 20, name: "Dark", note: "Real privacy from outside the car." },
  { vlt: 5, name: "Limo", note: "Maximum privacy. In Virginia, only behind the driver on SUVs and pickups." },
] as const;

/** Every shade in the tint studio, darkest first. */
export const tintShades = [
  { vlt: 5, name: "Limo", note: "Maximum privacy. In Virginia, only behind the driver on SUVs and pickups." },
  { vlt: 15, name: "Very dark", note: "Hard to see in, even up close. Darker to see out of at night." },
  { vlt: 20, name: "Dark", note: "Real privacy from outside the car." },
  { vlt: 30, name: "Medium dark", note: "A step darker than 35%, with more privacy in daylight." },
  { vlt: 35, name: "Medium", note: "Noticeably darker, still easy to see out at night." },
  { vlt: 50, name: "Light", note: "A subtle smoke that cuts glare." },
  { vlt: 70, name: "Nearly clear", note: "Heat and UV rejection without a tinted look." },
] as const;

/** The four 3D chapters, in scroll order. Each is followed by its full details section. */
export const chapters = {
  tint: {
    id: "tint",
    kicker: "Window tint",
    title: "Choose how much light gets in",
    body: "Ceramic film blocks 99% of UV and rejects heat without going mirror-dark. Scroll and the film goes on shade by shade.",
    readoutLabel: "Light through the glass",
  },
  ppf: {
    id: "ppf",
    kicker: "Paint protection film",
    title: "Clear armor for the front end",
    body: "Clear urethane over the parts that take the hits from the road. Light swirls in the top coat heal with heat.",
    note: "Shown: full front",
    labels: { hood: "Hood", mirrors: "Mirrors", fenders: "Fenders", bumper: "Bumper" },
  },
  wraps: {
    id: "wraps",
    kicker: "Vinyl wrap",
    title: "Any color, no respray",
    body: "Keep scrolling and the car changes color, one wrap at a time. The factory paint stays protected underneath, and the wrap peels off clean when you're done.",
    /**
     * Colors from the 3M 2080 Wrap Film chart the shop sent. Hex values were sampled from
     * the chart image, so they're approximate. `kind` sets how the film catches the light.
     * The first color is the car before it's wrapped; the last one stays on for the rest of the page.
     */
    colors: [
      { name: "Liquid Copper", finish: "Gloss", code: "G344", hex: "#d8692a", kind: "metallic" },
      { name: "Citric Acid", finish: "High Gloss", code: "HG65", hex: "#a2d204", kind: "gloss" },
      { name: "Hot Rod Red", finish: "Gloss", code: "G13", hex: "#cf2a1c", kind: "gloss" },
      { name: "Key West", finish: "Satin", code: "S57", hex: "#06bfc1", kind: "satin" },
      { name: "Military Green", finish: "Matte", code: "M26", hex: "#414b3a", kind: "matte" },
      { name: "Flip Psychedelic", finish: "Satin", code: "SP281", hex: "#a9c2d6", flip: "#d68fcf", kind: "flip" },
      { name: "Deep Blue Metallic", finish: "Gloss", code: "G217", hex: "#1d4fc8", kind: "metallic" },
    ],
    note: "3M 2080 Wrap Film colors. Screens show them approximately, so see the real film in the shop.",
  },
  coating: {
    id: "coating",
    kicker: "Ceramic coating",
    title: "A glass-hard layer of gloss",
    body: "Ceramic Pro bonds to the clear coat and hardens. Deeper gloss, water that beads and runs off, and quicker washes.",
    meter: "Gloss",
  },
  /** Read out to screen readers in place of the 3D scene. */
  sceneLabel:
    "A 3D concept car on a turntable, wrapped in forge sparks and molten light. As you scroll, the camera circles the car: the driver's door opens and the windows darken shade by shade, clear film sweeps over the front end, a wrap turns the paint from bronze to deep sapphire, and a ceramic coating pours over it from the roof down.",
};

/**
 * The two hands-on studios, each straight after its 3D chapter. PPF: pick a part and the
 * camera goes to it. Wraps: the full 3M 2080 lineup (in src/wrap-library.ts) on the car.
 */
export const studios = {
  tint: {
    id: "tint-studio",
    kicker: "Tint studio",
    title: "Compare every shade",
    body: "Pick a window and a shade. The camera moves in to the glass and the film goes on. Turn the car to see it from any side.",
    windowsLabel: "Select a window",
    windows: [
      { id: "windshield", name: "Front windshield", short: "Windshield", note: "In Virginia the windshield only takes a tinted strip at the top. Clear ceramic film can cover the whole windshield." },
      { id: "front", name: "Front driver and passenger windows", short: "Front sides", note: "The two front door windows, where Virginia's limit is strictest." },
      { id: "rear", name: "Rear passenger windows", short: "Rear sides", note: "The side windows behind the doors." },
      { id: "back", name: "Rear windshield", short: "Rear glass", note: "The back glass, all the way across." },
      { id: "full", name: "Full vehicle tint", short: "Full vehicle", note: "Every side window and the rear glass in one shade. The windshield is its own choice." },
    ],
    shadesLabel: "Select a shade",
    noFilm: "No film",
    factory: "Factory glass",
    factoryNote: "The glass as it left the factory, with no film on it.",
    mixed: "Mixed",
    mixedNote: "These windows have different shades. Pick one to put it on them all.",
    vlt: "VLT",
    vltHelp: "VLT is the share of light that gets through. The lower the number, the darker the film.",
    yours: "Your tint",
    law: "Virginia sets separate limits for each window, and SUVs and pickups can go darker behind the driver than cars. We'll tell you what's legal on yours before we cut.",
    quote: "Get a quote for this",
    noWebgl: "Your browser isn't showing the 3D car, so shades won't show on it. You can still build your tint and ask for a quote.",
  },
  ppf: {
    id: "ppf-studio",
    kicker: "Build your coverage",
    title: "Pick a part, see it covered",
    body: "Choose a part and the camera goes straight to it, outlined where the film goes. Drag the car to turn it all the way round.",
    partsLabel: "Select a vehicle part",
    parts: [
      { id: "front", name: "Full front package", note: "Front bumper, hood, front fenders, side mirrors and headlights." },
      { id: "bumper", name: "Front bumper", note: "The whole front bumper, from the grille down to the lip." },
      { id: "hood", name: "Hood", note: "The hood, wrapped round its leading edge." },
      { id: "fenders", name: "Front fenders", note: "Both front fenders, round the wheel arches." },
      { id: "mirrors", name: "Side mirrors", note: "Both mirror caps." },
      { id: "headlights", name: "Headlights", note: "Clear film over the headlight lenses." },
      { id: "doors", name: "Door panels", note: "The doors, where keys, bags and other car doors scuff them." },
      { id: "rockers", name: "Rocker panels", note: "The low sides between the wheels, where the tires throw grit." },
      { id: "rear", name: "Rear bumper", note: "The rear bumper, including the top where bags slide over it." },
      { id: "full", name: "Full vehicle PPF", note: "Every painted panel on the car." },
    ],
    quote: "Get a quote for this",
    noWebgl: "Your browser isn't showing the 3D car, so picks won't show on it. You can still choose a part and ask for a quote.",
  },
  wrap: {
    id: "wrap-studio",
    kicker: "Wrap studio",
    title: "Try every 3M color",
    body: "The full 3M 2080 Wrap Film lineup. Pick a color and it goes straight onto the car; drag to turn it and watch the finish catch the light.",
    search: "Search colors",
    searchHint: "Name, finish or code, like Nardo or G12",
    finishLabel: "Finish",
    familyLabel: "Color family",
    saved: "Saved",
    note: "Screens show wrap colors approximately. See the real film at the shop before you choose.",
    quote: "Get a quote for this color",
    noWebgl: "Your browser isn't showing the 3D car, so colors show on the swatch only.",
  },
  /** Turn controls over the car. */
  hud: { hint: "Drag to turn", hintTouch: "Swipe sideways to turn", left: "Turn the car left", right: "Turn the car right", whole: "View whole car" },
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
    {
      src: "media/white-stripes.mp4",
      poster: "media/white-stripes.jpg",
      tag: "Stripes",
      title: "White stripe film going on a blue hood",
      body: "The film is lifted and laid again until it sits straight, with green tape running down the middle as the guide.",
    },
    {
      src: "media/satin-stripes.mp4",
      poster: "media/satin-stripes.jpg",
      tag: "Satin",
      title: "Satin stripes on gloss black, in slow motion",
      body: "Satin film against gloss paint, with a line of green tape along the edge of the stripe.",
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
