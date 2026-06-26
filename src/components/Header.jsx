import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import LogoMark from "./LogoMark";
import MenuOverlay from "./MenuOverlay";
import "./Header.css";

export default function Header() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  // Home and contact sit on dark surfaces; every other route is light paper.
  const onLight =
    location.pathname !== "/" && location.pathname !== "/contact";

  useEffect(() => setOpen(false), [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <header className="header">
        <LogoMark onLight={onLight} />
      </header>

      <MenuOverlay
        open={open}
        onToggle={() => setOpen((v) => !v)}
        onClose={() => setOpen(false)}
        onLight={onLight}
      />
    </>
  );
}
