import { Link, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import PageWrapper from "../components/PageWrapper";
import InteractiveBentoGallery from "../components/InteractiveBentoGallery";
import { getProject } from "../data/projects";
import NotFound from "./NotFound";
import "./ProjectDetail.css";

const EASE = [0.16, 1, 0.3, 1];

// Shape each project's gallery into the bento gallery's media-item model.
// Layout is driven by frame position in the CSS grid (see the component's
// stylesheet), so no per-item span key is needed here.
const toMediaItems = (project) =>
  project.gallery.map((m, i) => ({
    id: i + 1,
    type: /\.(mp4|webm|mov)(\?|$)/i.test(m.src) ? "video" : "image",
    title: project.title,
    desc: m.alt,
    url: m.src,
  }));

export default function ProjectDetail() {
  const { slug } = useParams();

  const project = getProject(slug);
  if (!project) return <NotFound />;

  // Film-credit rows: label + value. Role subsumes the old "Services" list
  // (they were the same content), so it isn't shown twice.
  const credits = [
    { label: "Role", value: project.role },
    { label: "Client", value: project.client },
    { label: "Year", value: project.year },
    { label: "Tools", value: project.tools },
  ];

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
            <p className="projectx__category">{project.category}</p>
          </header>

          <p className="projectx__statement">{project.summary}</p>

          <section className="projectx__challenge" aria-label="Challenge">
            <h2 className="projectx__label">Challenge</h2>
            <p>{project.challenge}</p>
          </section>

          <dl className="projectx__credits">
            {credits.map(({ label, value }) => (
              <div className="projectx__credit" key={label}>
                <dt className="projectx__label">{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>

          <section className="projectx__bento" aria-label="Project gallery">
            <InteractiveBentoGallery
              mediaItems={toMediaItems(project)}
              title="Selected Frames"
              description="Drag to rearrange, or tap any frame to open the viewer."
            />
          </section>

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
    </PageWrapper>
  );
}
