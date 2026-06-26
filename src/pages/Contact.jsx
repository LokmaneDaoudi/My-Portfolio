import PageWrapper from "../components/PageWrapper";
import Reveal from "../components/Reveal";
import { site, socials } from "../data/site";
import "./Contact.css";

export default function Contact() {
  return (
    <PageWrapper className="contact">
      <section className="contact__inner wrap">
        <div className="contact__top">
          <span className="label">contact</span>
          <span className="label">available — 2025 / 2026</span>
        </div>

        <Reveal as="h1" className="contact__lead" y={30}>
          got a project with
          <br />
          picture and sound?
        </Reveal>

        <Reveal className="contact__email-wrap" y={20} delay={0.1}>
          <a className="contact__email" href={`mailto:${site.email}`} data-cursor>
            {site.email}
          </a>
        </Reveal>

        <div className="contact__grid">
          <div className="contact__col">
            <span className="label">elsewhere</span>
            <ul>
              {socials.map((s) => (
                <li key={s.label}>
                  <a
                    className="link"
                    href={s.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    data-cursor
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="contact__col">
            <span className="label">studio</span>
            <p>
              {site.location}, france
              <br />
              working worldwide, remote or on set
            </p>
          </div>
          <div className="contact__col">
            <span className="label">enquiries</span>
            <p>
              direction, motion, original scores. solo or embedded with your
              team. typical lead time two to six weeks.
            </p>
          </div>
        </div>

        <div className="contact__base">
          <span className="mono">© {site.name} 2025</span>
          <span className="mono">made with picture and sound</span>
        </div>
      </section>
    </PageWrapper>
  );
}
