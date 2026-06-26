import { Link } from "react-router-dom";
import PageWrapper from "../components/PageWrapper";
import "./NotFound.css";

export default function NotFound() {
  return (
    <PageWrapper className="surface notfound">
      <div className="notfound__inner wrap">
        <span className="label">error 404</span>
        <h1 className="notfound__title">lost the signal</h1>
        <p className="notfound__copy measure">
          This frame does not exist. The page may have moved, or the link
          dropped a few bits on the way.
        </p>
        <Link to="/" className="notfound__link" data-cursor>
          ← back to works
        </Link>
      </div>
    </PageWrapper>
  );
}
