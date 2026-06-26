import { Link } from "react-router-dom";
import { nav, socials, site } from "../data/site";
import Marquee from "./Marquee";
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="footer">
      <Link to="/contact" className="footer__cta" data-cursor>
        <Marquee text="let's work together" tail="✲" speed={26} />
      </Link>

      <div className="footer__grid wrap">
        <div className="footer__col footer__col--brand">
          <span className="footer__mark">
            Lokmane <span className="footer__star">✲</span>
          </span>
          <p className="footer__tag">
            {site.role}
            <br />
            based in {site.location}
          </p>
        </div>

        <nav className="footer__col" aria-label="Footer">
          <span className="label">menu</span>
          <ul>
            {nav.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="link" data-cursor>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="footer__col">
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

        <div className="footer__col">
          <span className="label">contact</span>
          <a className="footer__email link" href={`mailto:${site.email}`} data-cursor>
            {site.email}
          </a>
        </div>
      </div>

      <div className="footer__base wrap">
        <span className="mono">© {site.name} 2025</span>
        <span className="mono">paris, fr</span>
      </div>
    </footer>
  );
}
