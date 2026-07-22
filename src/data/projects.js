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
    slug: "coreds",
    title: "CoreDS",
    category: "Design System",
    year: "2022 — present",
    client: "Beyn",
    role: "Design System Lead, Interaction Design, Component Governance",
    tools: "Figma, Storybook JS",
    summary:
      "A platform-agnostic, plug-and-play design system of 40+ components — the shared foundation for three white-label banking products.",
    hero: img("1667857431728-00884201d629", 2000, 80),
    thumb: img("1667857431728-00884201d629", 900, 75),
    alt: "Soft studio light across a minimal still life",
    gallery: [
      { src: img("1505274664176-44ccaa7969a8"), alt: "Layered surfaces catching soft light" },
      { src: img("1572283046480-e990be92d301"), alt: "Minimal component on a seamless backdrop" },
      { src: img("1633885274919-04b5af171f8c"), alt: "Gradient of warm light against shadow" },
    ],
  },
  {
    slug: "ocb",
    title: "OCB",
    category: "eKYC Onboarding",
    year: "2023",
    client: "Beyn",
    role: "Interaction Design, Compliance UX, Prototyping",
    tools: "Figma, GDPR / eIDAS frameworks",
    summary:
      "A GDPR/eIDAS-aligned eKYC onboarding flow, certified at 100% conformity with Algerian Central Bank requirements.",
    hero: img("1548746450-48dbc4747adc", 2000, 80),
    thumb: img("1548746450-48dbc4747adc", 900, 75),
    alt: "Ribbon of colored light against darkness",
    gallery: [
      { src: img("1550275994-2bc88dc68637"), alt: "Flowing line of light forming a path" },
      { src: img("1610911896332-a6d7b7774095"), alt: "Smooth gradient ribbon in motion" },
      { src: img("1615401318973-c78255cc9562"), alt: "Abstract luminous curve on dark ground" },
    ],
  },
  {
    slug: "bridge",
    title: "Bridge",
    category: "Digital Banking",
    year: "2023 — present",
    client: "Beyn",
    role: "Interaction Design, Core Modules, UX Strategy",
    tools: "Figma, CoreDS",
    summary:
      "A next-generation digital-banking platform targeting 12 Algerian banks — balance overview, transfers, cards, and admin.",
    card: "/thumbs/bridge.png",
    hero: img("1475070929565-c985b496cb9f", 2000, 80),
    thumb: img("1475070929565-c985b496cb9f", 900, 75),
    alt: "Figure lit by streaks of colored light at night",
    gallery: [
      { src: img("1483982258113-b72862e6cff6"), alt: "Grid of light reflected in a dark surface" },
      { src: img("1597839219216-a773cb2473e4"), alt: "Abstract motion blur of city lights" },
      { src: img("1489846986031-7cea03ab8fd0"), alt: "Silhouette against a glowing window at night" },
    ],
  },
  {
    slug: "wimpay",
    title: "Wimpay",
    category: "Mobile Payments",
    year: "2023",
    client: "Beyn",
    role: "End-to-end Interaction Design, Discovery to Delivery",
    tools: "Figma, CoreDS",
    summary:
      "A white-label mobile payment product, driven from discovery through delivery with interaction design at the core.",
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
    slug: "atlas-house",
    title: "Atlas House",
    category: "TODO — category",
    year: "TODO",
    client: "TODO — client",
    role: "TODO — role one, role two",
    tools: "TODO — tools",
    summary: "TODO — one-line summary of Atlas House.",
    hero: img("1534512291757-59c7c379db5d", 2000, 80),
    thumb: img("1534512291757-59c7c379db5d", 900, 75),
    alt: "Soft chromatic grid in motion",
    gallery: [
      { src: img("1488554378835-f7acf46e6c98"), alt: "Geometric structure in shifting light" },
      { src: img("1548362851-ea052637ad64"), alt: "Abstract grid forms in low light" },
      { src: img("1597839219216-a773cb2473e4"), alt: "Sharp light across a folded plane" },
    ],
  },
];

// Short per-project "challenge" line — the problem each piece set out to solve.
const CHALLENGES = {
  coreds:
    "Unify fragmented per-brand UIs across three white-label products without erasing each bank's identity — one plug-and-play system that engineering could adopt in Storybook and keep as the standard for every build since.",
  ocb:
    "Design a customer onboarding flow that satisfies GDPR and eIDAS and passes 100% Central Bank conformity, while staying smooth enough to convert — a balance that drove ~90% lead-client acquisition.",
  bridge:
    "Deliver every core banking module — balance, transfers, cards, admin — as one coherent experience flexible enough to serve 12 different banks from a shared foundation.",
  wimpay:
    "Take a white-label mobile payment product from discovery to delivery, owning the interaction design end to end so it drops cleanly into any partner brand.",
  "atlas-house":
    "TODO — the problem Atlas House set out to solve.",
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
