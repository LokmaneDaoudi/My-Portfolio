import PageWrapper from "../components/PageWrapper";
import Reveal from "../components/Reveal";
import "./Resume.css";

const contact = {
  email: "lokmanedesigns@gmail.com",
  location: "Algeria · open to relocation & remote",
};

const summary =
  "Senior UX Designer, ~5 years across fintech, consumer, and SaaS, with a systems-led approach to interaction design. Founded CoreDS, a 40+ component design system powering three white-label banking products for Algeria's major banks. Targeting senior UX / interaction roles in EU and international fintech, with depth in eKYC and GDPR/eIDAS compliance.";

const experience = [
  {
    role: "Senior UX Designer",
    place: "Beyn",
    period: "2022 — present",
    note: "Fintech SaaS building white-label digital-banking and payments platforms used by major Algerian banks.",
    points: [
      "Founded and led CoreDS, a platform-agnostic design system of 40+ plug-and-play components — integrated into Storybook JS and adopted as the shared foundation for all three white-label products, eliminating per-platform styling rework while letting each bank keep its own brand.",
      "Architected the eKYC onboarding experience for OCB in line with GDPR and eIDAS, certified at 100% conformity with Algerian Central Bank requirements and contributing to ~90% lead-client acquisition.",
      "Led interaction design for 60% of Bridge, a next-generation digital-banking platform targeting 12 Algerian banks — delivering balance overview, fund transfers, card management, and admin panel.",
      "Set accessibility standards across the product suite to WCAG AAA where feasible (AA minimum), embedding contrast, hierarchy, and inclusive interaction patterns into CoreDS by default.",
      "Built interactive Figma and AI-assisted prototypes validated with cross-functional stakeholders, turning bank-supplied research into cross-platform UX standards and component governance.",
    ],
  },
  {
    role: "Junior UX/UI Designer",
    place: "Wajeez (formerly FoodBeeper)",
    period: "2021 — 2022",
    note: "Algeria-based food-delivery platform; also home to DZtenders, a public tenders / procurement product.",
    points: [
      "Led the end-to-end redesign of DZtenders across mobile and web, lifting Play Store downloads 400% and web traffic 30% through a modernized, cross-device experience.",
      "Built the first design systems for both Wajeez and DZtenders in Figma and Adobe XD, establishing scalable component standards that cut cross-functional UI/UX cycle time ~35%.",
      "Redesigned FoodBeeper to V3.0 and led its rebrand to Wajeez, while facilitating cross-team design workshops that set an end-to-end process and raised deliverable quality.",
    ],
  },
];

const skills = [
  "Figma",
  "Adobe XD",
  "Interaction Design",
  "Prototyping (Figma + AI-assisted)",
  "Design Systems & Design Ops",
  "Accessibility (WCAG AAA / AA)",
  "eKYC / Identity-Verification UX",
  "GDPR & eIDAS Compliance",
  "White-label & SaaS Product Design",
  "Component Documentation & Governance",
  "Research-Informed Design",
  "Cross-functional Stakeholder Validation",
  "UX Strategy",
  "Information Architecture",
];

const projects = [
  {
    name: "CoreDS — Design System",
    detail:
      "Fragmented per-brand UIs across white-label products; founded a platform-agnostic, plug-and-play system. 40+ components adopted across all three products.",
    availability: "Available on request",
  },
  {
    name: "OCB — eKYC Onboarding",
    detail:
      "Banks needed compliant customer onboarding; architected a GDPR/eIDAS-aligned eKYC flow. 100% Central Bank conformity and ~90% lead-client acquisition.",
    availability: "Available on request",
  },
  {
    name: "Bridge — Digital Banking",
    detail:
      "Aging banking app used by major Algerian banks; led redesign of core banking modules. 60% delivered, targeting 12 banks.",
    availability: "Available on request",
  },
  {
    name: "Wimpay — Mobile Payments",
    detail:
      "White-label mobile payment product; drove end-to-end interaction design from discovery to delivery.",
    availability: "Available on request",
  },
  {
    name: "DZtenders — Mobile + Web Redesign",
    detail:
      "Dated cross-device experience on a public tenders platform; led the full redesign and its first design system. +400% Play Store downloads, +30% web traffic.",
    availability: "Link on request",
  },
];

const education = [
  {
    title: "Master's Degree, Mining Engineering",
    place: "Université Badji Mokhtar Annaba (UBMA)",
    period: "2022",
  },
];

export default function Resume() {
  return (
    <PageWrapper className="surface">
      <section className="resume wrap">
        <header className="resume__head">
          <span className="label">resume</span>
          <div className="resume__head-row">
            <Reveal as="h1" className="resume__title" y={28}>
              Systems-led interaction design for fintech, built to scale.
            </Reveal>
            <Reveal delay={0.1}>
              <a
                className="resume__download"
                href="/resume.pdf"
                download
                data-cursor
              >
                Download CV
              </a>
            </Reveal>
          </div>
        </header>

        <div className="resume__cols">
          <div className="resume__col">
            <span className="label">summary</span>
            <p className="resume__summary">{summary}</p>

            <span className="label resume__section-label">experience</span>
            <ul className="resume__list">
              {experience.map((e) => (
                <li key={e.role}>
                  <span className="resume__list-period mono">{e.period}</span>
                  <span className="resume__list-role">{e.role}</span>
                  <span className="resume__list-place">{e.place}</span>
                  <p className="resume__list-note">{e.note}</p>
                  <ul className="resume__points">
                    {e.points.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>

            <span className="label resume__section-label">
              selected projects
            </span>
            <ul className="resume__projects">
              {projects.map((p) => (
                <li key={p.name}>
                  <span className="resume__list-role">{p.name}</span>
                  <p>{p.detail}</p>
                  <span className="resume__project-avail mono">
                    {p.availability}
                  </span>
                </li>
              ))}
            </ul>
            <p className="resume__projects-note">
              Full case studies are confidential client work; walkthroughs
              available on request.
            </p>
          </div>

          <div className="resume__col">
            <span className="label">skills</span>
            <ul className="resume__skills">
              {skills.map((s) => (
                <li key={s} className="mono">
                  {s}
                </li>
              ))}
            </ul>

            <span className="label resume__section-label">education</span>
            <ul className="resume__list">
              {education.map((ed) => (
                <li key={ed.title}>
                  <span className="resume__list-period mono">{ed.period}</span>
                  <span className="resume__list-role">{ed.title}</span>
                  <span className="resume__list-place">{ed.place}</span>
                </li>
              ))}
            </ul>

            <span className="label resume__section-label">contact</span>
            <p className="resume__contact">
              {contact.email}
              <br />
              {contact.location}
            </p>
          </div>
        </div>
      </section>
    </PageWrapper>
  );
}
