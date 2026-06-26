import PageWrapper from "../components/PageWrapper";
import Reveal from "../components/Reveal";
import { site } from "../data/site";
import "./About.css";

const capabilities = [
  "Art Direction",
  "Motion Design",
  "Sound Design",
  "Title Sequences",
  "Real-time / TouchDesigner",
  "3D & Simulation",
  "Brand Systems",
  "Creative Coding",
];

const clients = [
  "Maison Atlas",
  "Verge Audio",
  "Festival du Réel",
  "Aurora Labs",
  "Index Watches",
  "Biennale Nord",
  "Halve",
  "Studio Mira",
];

const portrait =
  "https://images.unsplash.com/photo-1633885274919-04b5af171f8c?auto=format&fit=crop&w=1200&q=80";

export default function About() {
  return (
    <PageWrapper className="surface">
      <section className="about wrap">
        <header className="about__head">
          <span className="label">about</span>
          <Reveal as="h1" className="about__title" y={28}>
            I make pictures that move and sound that moves with them.
          </Reveal>
        </header>

        <div className="about__intro">
          <figure className="about__portrait">
            <img
              src={portrait}
              alt="Studio portrait of Lokmane lit by warm directional light"
              loading="lazy"
            />
          </figure>
          <div className="about__copy">
            <Reveal as="p" y={20}>
              {site.name} is a {site.role} based in {site.location}. The work
              lives at the seam between image and audio: reels, title sequences,
              brand identities and installations where the two are designed as
              one gesture rather than stitched together afterward.
            </Reveal>
            <Reveal as="p" y={20} delay={0.05}>
              Ten years in, the method has stayed the same. Start from a sound,
              find the movement it implies, then build the picture backward from
              that feeling. The result is work that reads on a phone with the
              volume off and rewards anyone who turns it up.
            </Reveal>
            <Reveal as="p" y={20} delay={0.1}>
              Available for direction, design and original scores, solo or
              embedded with your team.
            </Reveal>
          </div>
        </div>

        <div className="about__lists">
          <div className="about__list">
            <span className="label">capabilities</span>
            <ul>
              {capabilities.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
          <div className="about__list">
            <span className="label">selected clients</span>
            <ul>
              {clients.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
          <div className="about__list">
            <span className="label">recognition</span>
            <ul>
              <li>FWA, Site of the Day</li>
              <li>Vimeo Staff Pick ×4</li>
              <li>Lovie Awards, Gold</li>
              <li>ADC Young Guns, shortlist</li>
            </ul>
          </div>
        </div>
      </section>
    </PageWrapper>
  );
}
