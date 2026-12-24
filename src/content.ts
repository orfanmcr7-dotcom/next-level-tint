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
  sub: "Window tint, PPF, wraps and ceramic coating, done by hand at our shop in Chantilly, VA.",
  primary: { href: "#quote", label: "Get a free quote" },
  scrollHint: "Scroll down and we'll show you on the car",
  where: "Chantilly, VA",
  /** Handwritten aside by the scroll hint. */
  note: "scroll slow, watch the car",
};

/** Window film shades, darkest last. VLT = visible light transmission. */
export const shades = [
  { vlt: 70, name: "Nearly clear", note: "Barely there, but you still get the heat and UV cut." },
  { vlt: 50, name: "Light", note: "A light smoke that takes the edge off glare." },
  { vlt: 35, name: "Medium", note: "Darker, and still easy to see out of at night." },
  { vlt: 20, name: "Dark", note: "Hard to see in from outside." },
  { vlt: 5, name: "Limo", note: "Limo dark. In Virginia, only behind the driver on SUVs and pickups." },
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
    title: "How dark do you want to go?",
    body: "Keep scrolling and the film goes on one shade at a time. Even the light ones block 99% of UV.",
    readoutLabel: "Light through the glass",
  },
  ppf: {
    id: "ppf",
    kicker: "Paint protection film",
    title: "Rock chips? Not on your paint.",
    body: "Clear film on the parts that take the hits. You won't see it, and light swirls in it heal in the sun.",
    note: "Shown: full front",
    labels: { hood: "Hood", mirrors: "Mirrors", fenders: "Fenders", bumper: "Bumper" },
  },
  wraps: {
    id: "wraps",
    kicker: "Vinyl wrap",
    title: "New color, same paint underneath",
    body: "Watch the car try on a few colors. When you want a change, the wrap peels off and your paint's still there.",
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
    note: "3M 2080 colors. Screens only get close, so come see the real film at the shop.",
  },
  coating: {
    id: "coating",
    kicker: "Ceramic coating",
    title: "Gloss that's easy to keep",
    body: "Ceramic Pro bonds to your clear coat and hardens. Water beads right off and dirt rinses away easier.",
    meter: "Gloss",
  },
  /** Read out to screen readers in place of the 3D scene. */
  sceneLabel:
    "A 3D Range Rover Sport on a turntable, wrapped in forge sparks and molten light. As you scroll, the camera circles the car: the driver's door opens and the windows darken shade by shade, clear film sweeps over the front end, a wrap turns the paint from bronze to deep sapphire, and a ceramic coating pours over it from the roof down.",
};

/**
 * The two hands-on studios, each straight after its 3D chapter. PPF: pick a part and the
 * camera goes to it. Wraps: every brand's films (src/wrap-library.ts and src/wrap-brands.ts),
 * freestyle designs (src/wrap-designs.ts) and the visitor's own name, on the car.
 */
export const studios = {
  tint: {
    id: "tint-studio",
    kicker: "Tint studio",
    title: "Try it on your windows",
    body: "Tap a window, pick a shade, and we'll zoom right in. Drag the car to look around.",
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
    law: "Virginia has a limit for each window, and SUVs and pickups can go darker in back than cars. We'll tell you what's legal on yours before we cut.",
    quote: "Get a quote for this",
    noWebgl: "Your browser isn't showing the 3D car, so shades won't show on it. You can still build your tint and ask for a quote.",
  },
  ppf: {
    id: "ppf-studio",
    kicker: "Build your coverage",
    title: "Pick a part, see it covered",
    body: "Tap a part and the camera flies to it. The glowing outline shows where the film goes.",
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
    title: "Build your wrap",
    body: "Pick a brand and a color, add a design or your name, and see it on the car before we cut a thing.",
    tabsLabel: "Wrap options",
    tabs: { colors: "Colors", designs: "Designs", name: "Your name" },
    brandLabel: "Brand",
    allBrands: "All brands",
    everyBrand: "Every maker at once",
    brandRange: "Full lineup",
    loading: "Loading…",
    search: "Search colors",
    searchHint: "Name, finish or code, like Nardo or SW900",
    finishLabel: "Finish",
    familyLabel: "Color family",
    gridLabel: "Wrap films",
    saved: "Saved",
    targetLabel: "Which film you're picking",
    baseLabel: "Base film",
    accentLabel: "Accent film",
    change: "Change",
    designsLabel: "Freestyle designs",
    onCar: "On the car",
    shownIn: "Shown in",
    designNote: "Designs are starting points. We'll lay yours out on your actual car before anything goes on it.",
    nameLabel: "Your name, a word or a number",
    namePlaceholder: "Type it here",
    nameWhere: "on both sides, along the doors",
    fontLabel: "Style",
    textColorLabel: "Color",
    nameSee: "Turn the car to the door",
    estimated: "This maker doesn't publish swatch colors we could match, so the screen color is our best guess. Ask to see the real sample.",
    note: "Screens only get close. Come see the real film at the shop before you pick.",
    quote: "Get a quote for this wrap",
    noWebgl: "Your browser isn't showing the 3D car, so colors show on the swatch only.",
  },
  /**
   * The visitor's own car, in the tint and wrap studios. Every US car, SUV, pickup and van from
   * 2000 to 2026 (NHTSA's vPIC list, src/vehicles.ts), shown on a 3D car of the same shape.
   */
  vehicle: {
    label: "Your car",
    year: "Year",
    make: "Make",
    model: "Model",
    loading: "Loading cars…",
    clear: "Back to the Range Rover",
    clearSame: "Clear",
    bodies: { s: "a sedan", h: "a hatchback", c: "a coupe", u: "an SUV", p: "a pickup", v: "a van", n: "a minivan" } as Record<string, string>,
    /** What the note says about the car on screen, by how close it is to the visitor's. */
    fit: {
      exact: "Here it is: our 3D {name}.",
      year: "Shown on our 3D {name}. Your {year} looks a little different.",
      make: "We don't have a 3D {make} {model} yet, so this is our {name}, the closest {make} we have.",
      shape: "We don't have a 3D {make} {model} yet, so this is our {name}, {body} like yours.",
    },
    exactFilm: "We fit the film to your exact car.",
    loadingCar: "Loading it…",
    failedCar: "That 3D car didn't load, so you're seeing our Range Rover.",
    help: "Pick yours to see it in 3D.",
  },
  /** Backdrops behind the car in the studios. */
  sky: {
    label: "Background",
    options: [
      { id: "shop", name: "Shop light" },
      { id: "galaxy", name: "Galaxy" },
      { id: "night", name: "Night sky" },
      { id: "aurora", name: "Aurora" },
      { id: "sunset", name: "Sunset" },
      { id: "custom", name: "Your color" },
    ],
  },
  /** Turn controls over the car. */
  hud: { hint: "Drag to turn", hintTouch: "Swipe sideways to turn", left: "Turn the car left", right: "Turn the car right", whole: "View whole car" },
  /** The phone option menu: big tabs, and a button that pulls it up over the car for more room. */
  sheet: {
    label: "Options",
    grow: "Bigger menu",
    shrink: "Show the car",
    car: "Your car",
    windows: "Windows",
    shade: "Shade",
    name: "Name",
    filters: "Filters",
  },
};

export const services = {
  tint: {
    id: "tint",
    title: "Window tint",
    intro: "Film keeps the inside cooler, cuts glare and stops the sun from fading your seats and dash. Here's what you're choosing between.",
    films: [
      { name: "Ceramic", note: "Blocks the most heat at any shade, with no haze and no trouble for your phone or GPS." },
      { name: "Carbon", note: "The dark matte look for less. It won't fade to purple." },
    ],
    coverage: ["Side and rear windows", "Windshield strip", "Clear ceramic windshield", "Sunroofs"],
    legal: "Virginia has a limit for each window, and SUVs and pickups can go darker in back than cars. We'll tell you what's legal on yours before we cut anything.",
  },
  ppf: {
    id: "ppf",
    title: "Paint protection film",
    intro: "Clear, tough film that takes the rock chips, bug guts and parking-lot scuffs so your paint doesn't. Once it's on, you'll forget it's there.",
    packages: [
      { name: "Partial front", covers: "Bumper, headlights, mirrors and the front edge of the hood and fenders" },
      { name: "Full front", covers: "The whole bumper, hood, fenders, mirrors and headlights" },
      { name: "Track pack", covers: "Full front, plus rockers, A-pillars and the front of the roof" },
      { name: "Full body", covers: "Every painted panel" },
    ],
    why: [
      { name: "Takes the hit", note: "Chips land on the film, not your clear coat." },
      { name: "Heals itself", note: "Light swirls fade out in the sun or with warm water." },
      { name: "Stays clear", note: "Today's film doesn't yellow like the old stuff." },
    ],
  },
  wraps: {
    id: "wraps",
    title: "Vinyl wraps",
    intro: "A wrap changes the whole look, then comes off when you're ready for something new. While it's on, it protects the paint underneath.",
    options: [
      { name: "Full color change", note: "The whole car, door jambs if you want them" },
      { name: "Partial", note: "Roof, hood, mirrors or an accent" },
      { name: "Chrome delete", note: "Trim, badges and grilles in black" },
      { name: "Commercial", note: "Lettering and graphics for work trucks and vans" },
    ],
    finishes: [
      { name: "Gloss", kind: "gloss" },
      { name: "Satin", kind: "satin" },
      { name: "Matte", kind: "matte" },
      { name: "Metallic", kind: "metallic" },
      { name: "Color-shift", kind: "shift" },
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
  intro: "A hard, slick layer that bonds to your paint. More gloss, water that beads right off, and dirt that doesn't hang on.",
  product: {
    name: "Ceramic Pro",
    note: "9H on the paint, with Top Coat, Glass and Wheel & Caliper from the same range.",
    tag: "In the shop",
    src: "media/ceramic-pro-kit.mp4",
    poster: "media/ceramic-pro-kit.jpg",
    label: "Ceramic Pro coatings boxed on a car's hood",
  },
  doesntTitle: "Straight talk: what it won't do",
  doesnt: [
    "Stop rock chips. That's what PPF is for.",
    "Hide swirls or scratches. The paint gets corrected first.",
    "Wash itself. It still needs a gentle wash now and then.",
  ],
};

/**
 * The shop's own footage. Captions describe only what's on screen.
 * Files live in public/media; posters are each clip's first frame.
 */
export const work = {
  id: "work",
  title: "From the shop floor",
  intro: "Real jobs from our bays. No stock photos.",
  clips: [
    {
      src: "media/ppf-truck.mp4",
      poster: "media/ppf-truck.jpg",
      tag: "PPF",
      title: "Clear film over factory graphics",
      body: "It goes on wet, so the film can float into place before it's squeegeed down.",
    },
    {
      src: "media/satin-hood.mp4",
      poster: "media/satin-hood.jpg",
      tag: "Satin",
      title: "Satin stripe on a gloss-black hood",
      body: "Satin on gloss for a two-tone look, no paint involved.",
    },
    {
      src: "media/stripes-charger.mp4",
      poster: "media/stripes-charger.jpg",
      tag: "Stripes",
      title: "White stripes on a blue Charger",
      body: "Over the hood, through the grille and down the bumper.",
    },
    {
      src: "media/white-stripes.mp4",
      poster: "media/white-stripes.jpg",
      tag: "Stripes",
      title: "White stripe film going on a blue hood",
      body: "Laid, lifted and laid again until it's dead straight.",
    },
    {
      src: "media/satin-stripes.mp4",
      poster: "media/satin-stripes.jpg",
      tag: "Satin",
      title: "Satin stripes on gloss black, in slow motion",
      body: "Satin against gloss black, slowed right down.",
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
  title: "Don't just take our word for it",
  items: [
    {
      quote: "Had my 2021 Ford Mustang tinted at Next Level Tint and I am completely blown away by the results!",
      stars: 5,
      source: "2021 Ford Mustang, window tint",
    },
  ],
};

export const process = {
  title: "How it works",
  steps: [
    { title: "Tell us about your car", body: "Text us or fill in the form with the year, make and model. We'll come back with options and a price." },
    { title: "Drop it off", body: "Tint is usually done the same day. PPF and wraps take a day or more." },
    { title: "We get to work", body: "We clean the car, cut the film to fit and finish every edge by hand." },
    { title: "Look it over with us", body: "We walk around it together in good light before you drive off." },
  ],
};

export const faq = {
  title: "Questions we get every week",
  items: [
    {
      q: "How dark can I legally go?",
      a: "It depends on the window and the vehicle. Front sides are the strictest, SUVs and pickups can go darker in back, and the windshield only gets a strip up top. We check your car before we cut.",
    },
    {
      q: "Ceramic or carbon tint?",
      a: "Ceramic keeps out more heat, so even a lighter shade feels cooler. Carbon gets you the dark look for less. If heat's your main reason, go ceramic.",
    },
    {
      q: "When can I roll my windows down?",
      a: "Give it 3 to 5 days, a bit longer when it's cold or damp. A little haze early on is just moisture drying out.",
    },
    {
      q: "Will a wrap hurt my paint?",
      a: "Not factory paint. Repainted or chipped spots can lift when it comes off, so we look the paint over first and tell you.",
    },
    {
      q: "Coating or PPF?",
      a: "They do different jobs. PPF takes the rock chips; a coating keeps things glossy and easy to clean. Plenty of people do both: PPF up front, coating over everything.",
    },
  ],
  note: "Didn't see yours? Just text us.",
};

export const quote = {
  title: "Get a free quote",
  intro: "Revamp your ride and hit the streets in style. Tell us about your car and what you're after, and we'll get back to you with options and a price.",
  /** Handwritten aside next to the form. */
  note: "or just text us",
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
