import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import PageWrapper from "../components/PageWrapper";
import SwitchBar from "../components/SwitchBar";
import { getProject, nextProject, prevProject } from "../data/projects";
import NotFound from "./NotFound";
import "./ProjectDetail.css";

const EASE = [0.16, 1, 0.3, 1];

export default function ProjectDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [activeSlug, setActiveSlug] = useState(slug);
  useEffect(() => setActiveSlug(slug), [slug]);

  const project = getProject(activeSlug);
  if (!project) return <NotFound />;

  const next = nextProject(activeSlug);
  const prev = prevProject(activeSlug);
  const services = project.role.split(",").map((s) => s.trim()).filter(Boolean);

  const switchTo = (target) => {
    setActiveSlug(target.slug);
    navigate(`/work/${target.slug}`, { replace: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <PageWrapper className="surface projectx">
      <AnimatePresence mode="wait">
        <motion.article
          key={project.slug}
          className="projectx__inner"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          <nav className="projectx__crumbs" aria-label="Breadcrumb">
            <Link to="/" data-cursor>Projects</Link>
            <span aria-hidden="true">/</span>
            <span className="is-current">{project.title}</span>
          </nav>

          <header className="projectx__head">
            <div className="projectx__lockup">
              <span className="projectx__mark" aria-hidden="true">
                {project.title.charAt(0)}
              </span>
              <h1 className="projectx__title">{project.title}</h1>
            </div>
            <div className="projectx__eyebrow">
              <span>{project.category}</span>
              <span>{project.year}</span>
            </div>
          </header>

          <p className="projectx__intro">{project.summary}</p>

          <section className="projectx__services" aria-label="Services">
            <h2 className="projectx__label">Services</h2>
            <ul className="projectx__pills">
              {services.map((s) => (
                <li key={s} className="projectx__pill">{s}</li>
              ))}
            </ul>
          </section>

          <section className="projectx__grid2">
            <div className="projectx__cell">
              <h2 className="projectx__label">Challenge</h2>
              <p>{project.challenge}</p>
            </div>
            <div className="projectx__cell">
              <h2 className="projectx__label">Role</h2>
              <p>
                {project.role} for {project.client}, built with{" "}
                {project.tools}.
              </p>
            </div>
          </section>

          <figure className="projectx__hero">
            <img src={project.hero} alt={project.alt} loading="eager" />
          </figure>

          <div className="projectx__gallery">
            {project.gallery.map((m, i) => (
              <figure
                key={m.src + i}
                className={`projectx__shot ${
                  i === project.gallery.length - 1 &&
                  project.gallery.length % 2 === 1
                    ? "is-wide"
                    : ""
                }`}
              >
                <img src={m.src} alt={m.alt} loading="lazy" />
              </figure>
            ))}
          </div>

          <div className="projectx__actions">
            <Link to="/" className="projectx__action" data-cursor>
              <span aria-hidden="true">&larr;</span> Go back to projects
            </Link>
            <button
              type="button"
              className="projectx__action"
              onClick={toTop}
              data-cursor
            >
              Scroll to top <span aria-hidden="true">&uarr;</span>
            </button>
          </div>
        </motion.article>
      </AnimatePresence>

      <SwitchBar
        current={project}
        prev={prev}
        next={next}
        onPrev={() => switchTo(prev)}
        onNext={() => switchTo(next)}
      />
    </PageWrapper>
  );
}
