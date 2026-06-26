// Placeholder portfolio content for Lokmane. Original project names and copy;
// all imagery is verified Unsplash photography standing in for motion work.

const img = (id, w = 1600, q = 80) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=${q}`;

export const showreel = {
  thumb: img("1638716142311-c63d0a7ed57c", 800, 80),
  alt: "Long exposure of light trails sweeping through a dark interior",
};

export const projects = [
  {
    slug: "nightshift",
    title: "Nightshift",
    category: "Music Video",
    year: "2025",
    client: "Maison Atlas",
    role: "Direction, Motion, Sound Design",
    tools: "Houdini, After Effects, Ableton",
    summary:
      "A nocturnal city rendered as a single unbroken camera move, scored to a low analog pulse.",
    hero: img("1475070929565-c985b496cb9f", 2000, 80),
    thumb: img("1475070929565-c985b496cb9f", 900, 75),
    alt: "Figure lit by streaks of colored light at night",
    gallery: [
      { src: img("1483982258113-b72862e6cff6"), alt: "Neon-lit street reflected in wet asphalt" },
      { src: img("1597839219216-a773cb2473e4"), alt: "Abstract motion blur of city lights" },
      { src: img("1489846986031-7cea03ab8fd0"), alt: "Silhouette against a glowing window at night" },
    ],
  },
  {
    slug: "halcyon",
    title: "Halcyon",
    category: "Commercial",
    year: "2024",
    client: "Verge Audio",
    role: "Art Direction, Motion",
    tools: "Cinema4D, Redshift, After Effects",
    summary:
      "Sixty seconds of weightless product choreography for a studio monitor launch.",
    hero: img("1667857431728-00884201d629", 2000, 80),
    thumb: img("1667857431728-00884201d629", 900, 75),
    alt: "Soft studio light across a minimal still life",
    gallery: [
      { src: img("1505274664176-44ccaa7969a8"), alt: "Backlit smoke curling through a beam of light" },
      { src: img("1572283046480-e990be92d301"), alt: "Minimal product on a seamless backdrop" },
      { src: img("1633885274919-04b5af171f8c"), alt: "Gradient of warm light against shadow" },
    ],
  },
  {
    slug: "vapor-states",
    title: "Vapor States",
    category: "Title Sequence",
    year: "2025",
    client: "Festival du Réel",
    role: "Design, Animation, Sound",
    tools: "Houdini, Nuke, Ableton",
    summary:
      "An opening title built from simulated fluid and a generative type system.",
    hero: img("1729882429209-7db0cbadae33", 2000, 80),
    thumb: img("1729882429209-7db0cbadae33", 900, 75),
    alt: "Translucent vapor drifting through colored light",
    gallery: [
      { src: img("1686934674798-2e390dc94019"), alt: "Fluid abstract texture in motion" },
      { src: img("1675629229879-8823573b8d74"), alt: "Soft cloud of color dispersing" },
      { src: img("1673967965051-8a3d56a4bceb"), alt: "Light refracting through haze" },
    ],
  },
  {
    slug: "concrete-bloom",
    title: "Concrete Bloom",
    category: "Installation",
    year: "2024",
    client: "Biennale Nord",
    role: "Concept, Real-time Visuals",
    tools: "TouchDesigner, Notch",
    summary:
      "A room-scale projection where architecture slowly grows and decays.",
    hero: img("1674033846163-fe3ea31c1f97", 2000, 80),
    thumb: img("1674033846163-fe3ea31c1f97", 900, 75),
    alt: "Geometric light projected across a concrete surface",
    gallery: [
      { src: img("1534312527009-56c7016453e6"), alt: "Projected pattern bending over architecture" },
      { src: img("1488554378835-f7acf46e6c98"), alt: "Light and shadow across textured concrete" },
      { src: img("1548362851-ea052637ad64"), alt: "Abstract structural forms in low light" },
    ],
  },
  {
    slug: "signal-drift",
    title: "Signal Drift",
    category: "Short Film",
    year: "2023",
    client: "Self-initiated",
    role: "Direction, Edit, Score",
    tools: "Analog hardware, Resolve, Ableton",
    summary:
      "A four-minute meditation on broadcast static and lost transmissions.",
    hero: img("1532935702929-2a7df164ddea", 2000, 80),
    thumb: img("1532935702929-2a7df164ddea", 900, 75),
    alt: "Grainy abstract texture resembling broadcast static",
    gallery: [
      { src: img("1481966115753-963394378f23"), alt: "Distorted light through analog interference" },
      { src: img("1534512291757-59c7c379db5d"), alt: "Soft chromatic noise in motion" },
      { src: img("1533998839656-76f5e4b2bccb"), alt: "Abstract field of colored grain" },
    ],
  },
  {
    slug: "aurora-theory",
    title: "Aurora Theory",
    category: "Branding",
    year: "2025",
    client: "Aurora Labs",
    role: "Motion Identity, Sound Logo",
    tools: "After Effects, Cinema4D",
    summary:
      "A living brand system where a single ribbon of light writes the logo.",
    hero: img("1548746450-48dbc4747adc", 2000, 80),
    thumb: img("1548746450-48dbc4747adc", 900, 75),
    alt: "Ribbon of colored light against darkness",
    gallery: [
      { src: img("1550275994-2bc88dc68637"), alt: "Flowing line of light forming a shape" },
      { src: img("1610911896332-a6d7b7774095"), alt: "Smooth gradient ribbon in motion" },
      { src: img("1615401318973-c78255cc9562"), alt: "Abstract luminous curve on dark ground" },
    ],
  },
  {
    slug: "undertow",
    title: "Undertow",
    category: "Music Video",
    year: "2024",
    client: "Halve",
    role: "Direction, Compositing, Sound",
    tools: "Houdini, Nuke, Ableton",
    summary: "Performance footage submerged in slow, churning liquid light.",
    hero: img("1704780710133-016cdd7a5f81", 2000, 80),
    thumb: img("1704780710133-016cdd7a5f81", 900, 75),
    alt: "Rippling liquid distorting colored light",
    gallery: [
      { src: img("1622036900222-52acc29bc2c3"), alt: "Caustic light patterns under water" },
      { src: img("1642615835477-d303d7dc9ee9"), alt: "Abstract liquid surface catching light" },
      { src: img("1475070929565-c985b496cb9f"), alt: "Figure dissolving into streaks of light" },
    ],
  },
  {
    slug: "phantom-index",
    title: "Phantom Index",
    category: "Commercial",
    year: "2023",
    client: "Index Watches",
    role: "Motion, Sound Design",
    tools: "Cinema4D, Octane, After Effects",
    summary:
      "A precision product film where every component arrives on the beat.",
    hero: img("1597839219216-a773cb2473e4", 2000, 80),
    thumb: img("1597839219216-a773cb2473e4", 900, 75),
    alt: "Macro detail of light moving across a precise surface",
    gallery: [
      { src: img("1572283046480-e990be92d301"), alt: "Close detail on a minimal product" },
      { src: img("1686934674798-2e390dc94019"), alt: "Light sweeping across a polished form" },
      { src: img("1534312527009-56c7016453e6"), alt: "Geometric reflection in motion" },
    ],
  },
  {
    slug: "glasshouse",
    title: "Glasshouse",
    category: "Commercial",
    year: "2025",
    client: "Maison Verre",
    role: "Art Direction, 3D, Sound",
    tools: "Cinema4D, Redshift",
    summary:
      "Refraction studies turned into an ad for a perfume that does not exist yet.",
    hero: img("1615401318973-c78255cc9562", 2000, 80),
    thumb: img("1615401318973-c78255cc9562", 900, 75),
    alt: "Light refracting through curved glass",
    gallery: [
      { src: img("1533998839656-76f5e4b2bccb"), alt: "Prismatic light scattered across a surface" },
      { src: img("1610911896332-a6d7b7774095"), alt: "Smooth gradient of refracted color" },
      { src: img("1667857431728-00884201d629"), alt: "Soft studio light on a glass form" },
    ],
  },
  {
    slug: "tidal",
    title: "Tidal",
    category: "Music Video",
    year: "2023",
    client: "Ond",
    role: "Direction, Houdini FX, Score",
    tools: "Houdini, Resolve, Ableton",
    summary: "A coastline collapses and reforms in time with a slow techno set.",
    hero: img("1622036900222-52acc29bc2c3", 2000, 80),
    thumb: img("1622036900222-52acc29bc2c3", 900, 75),
    alt: "Abstract liquid surface catching cool light",
    gallery: [
      { src: img("1642615835477-d303d7dc9ee9"), alt: "Caustic ripples across deep water" },
      { src: img("1704780710133-016cdd7a5f81"), alt: "Churning liquid light" },
      { src: img("1481966115753-963394378f23"), alt: "Cold light through moving water" },
    ],
  },
  {
    slug: "format",
    title: "Format",
    category: "Title Sequence",
    year: "2024",
    client: "Channel Nord",
    role: "Design, Animation",
    tools: "After Effects, Cinema4D",
    summary:
      "A broadcast rebrand built from one grid that folds itself into every ident.",
    hero: img("1534512291757-59c7c379db5d", 2000, 80),
    thumb: img("1534512291757-59c7c379db5d", 900, 75),
    alt: "Soft chromatic grid in motion",
    gallery: [
      { src: img("1488554378835-f7acf46e6c98"), alt: "Geometric structure in shifting light" },
      { src: img("1548362851-ea052637ad64"), alt: "Abstract grid forms in low light" },
      { src: img("1597839219216-a773cb2473e4"), alt: "Sharp light across a folded plane" },
    ],
  },
  {
    slug: "afterglow",
    title: "Afterglow",
    category: "Installation",
    year: "2025",
    client: "Nuit Blanche",
    role: "Concept, Real-time, Sound",
    tools: "TouchDesigner, Ableton",
    summary:
      "An LED volume that holds the last colour of every sunset fed into it.",
    hero: img("1548362851-ea052637ad64", 2000, 80),
    thumb: img("1548362851-ea052637ad64", 900, 75),
    alt: "Soft volumetric color glowing in darkness",
    gallery: [
      { src: img("1638716142311-c63d0a7ed57c"), alt: "Light trails dissolving into dark" },
      { src: img("1675629229879-8823573b8d74"), alt: "Cloud of warm color fading" },
      { src: img("1633885274919-04b5af171f8c"), alt: "Gradient glow against shadow" },
    ],
  },
];

// Short per-project "challenge" line — the problem each piece set out to solve.
const CHALLENGES = {
  nightshift:
    "Hold a single unbroken camera move across an entire city without a visible cut, while keeping every light source reacting to the score in real time.",
  halcyon:
    "Make a static studio monitor feel weightless and alive in sixty seconds, with no human on screen to carry the performance.",
  "vapor-states":
    "Drive a generative type system from live fluid simulation so the title reads cleanly while never holding the same shape twice.",
  "concrete-bloom":
    "Map a growing-and-decaying architecture onto a real room so the projection reads as structure, not surface, from every angle.",
  "signal-drift":
    "Turn broadcast static and dead air into four minutes that hold attention, built almost entirely from analog hardware artifacts.",
  "aurora-theory":
    "Let one continuous ribbon of light write the full logo, flexible enough to live across motion, sound, and static lockups.",
  undertow:
    "Submerge real performance footage in churning liquid light without losing the performer, balancing simulation against the cut.",
  "phantom-index":
    "Land every watch component precisely on the beat at macro scale, where a single frame of drift breaks the illusion of precision.",
  glasshouse:
    "Sell a perfume that does not exist through refraction alone, making light through glass do the work of a product hero.",
  tidal:
    "Collapse and reform an entire coastline in time with a slow techno set, keeping the FX legible at feature scale.",
  format:
    "Build a whole broadcast identity from one grid that folds itself into every ident, distinct each time yet visibly one system.",
  afterglow:
    "Capture and hold the last colour of every sunset fed into an LED volume, so the installation slowly becomes its own archive.",
};

projects.forEach((p) => {
  p.challenge = CHALLENGES[p.slug];
});

export const getProject = (slug) => projects.find((p) => p.slug === slug);

export const nextProject = (slug) => {
  const i = projects.findIndex((p) => p.slug === slug);
  return projects[(i + 1) % projects.length];
};

export const prevProject = (slug) => {
  const i = projects.findIndex((p) => p.slug === slug);
  return projects[(i - 1 + projects.length) % projects.length];
};

// 3D layout for the spiral view, generated along an actual spiral curve so
// cards fan out from a dense, large center to smaller, deeper cards at the
// edges, each angled back toward the middle. Deterministic (no randomness),
// one entry per project.
const TWO_PI = Math.PI * 2;
const ASPECTS = ["16 / 10", "4 / 3", "5 / 4", "1 / 1", "3 / 4", "4 / 3", "5 / 4"];

export const spiralLayout = projects.map((_, i, arr) => {
  const n = arr.length;
  const t = i / (n - 1); // 0 (center) .. 1 (outer)
  const angle = -Math.PI / 2 + t * 1.5 * TWO_PI; // ~1.5 turns, starting at top
  const radius = 7 + Math.pow(t, 0.82) * 38; // grows outward, in scene %
  const wobble = ((i * 41) % 9) - 4; // -4..4, deterministic organic jitter

  const x = 50 + Math.cos(angle) * radius * 1.4 + wobble;
  const y = 46 + Math.sin(angle) * radius * 1.0 + wobble * 0.5;
  const z = 165 - t * 330; // front and large at center, back at the edges

  return {
    x,
    y,
    z,
    rx: (y - 46) * 0.2, // tilt with vertical position
    ry: (50 - x) * 0.4, // face back toward the center
    rz: Math.sin(angle * 1.25) * 7 + wobble * 0.4,
    s: 1.16 - t * 0.48, // biggest in the middle
    w: 330 - t * 130, // narrower toward the edges
    ar: ASPECTS[i % ASPECTS.length],
  };
});
