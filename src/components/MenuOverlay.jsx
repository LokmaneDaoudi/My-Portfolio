import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { nav } from "../data/site";
import "./MenuOverlay.css";

const EASE = [0.16, 1, 0.3, 1];

export default function MenuOverlay({ open, onToggle, onClose, onLight }) {
  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.button
            type="button"
            className="menu__scrim"
            aria-label="Close menu"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          />
        )}
      </AnimatePresence>

      <div className="menu-dock">
      <motion.div
        className={`menu ${onLight ? "is-onlight" : "is-ondark"}`}
        data-open={open}
        initial={false}
        animate={{ width: open ? 248 : 142 }}
        transition={{ duration: 0.5, ease: EASE }}
      >
        <AnimatePresence>
          {open && (
            <motion.nav
              id="menu-panel"
              className="menu__panel"
              aria-label="Primary"
              initial={{ height: 0, opacity: 0 }}
              animate={{
                height: "auto",
                opacity: 1,
                transition: { duration: 0.5, ease: EASE },
              }}
              exit={{
                height: 0,
                opacity: 0,
                transition: { duration: 0.32, ease: [0.7, 0, 0.84, 0] },
              }}
            >
              <ul>
                {nav.map((item, i) => (
                  <li key={item.to}>
                    <motion.span
                      style={{ display: "block" }}
                      initial={{ y: "120%", opacity: 0 }}
                      animate={{ y: "0%", opacity: 1 }}
                      transition={{
                        duration: 0.55,
                        ease: EASE,
                        delay: 0.12 + i * 0.07,
                      }}
                    >
                      <Link
                        to={item.to}
                        className="menu__link"
                        onClick={onClose}
                        data-cursor
                      >
                        {item.label}
                      </Link>
                    </motion.span>
                  </li>
                ))}
              </ul>
            </motion.nav>
          )}
        </AnimatePresence>

        <button
          type="button"
          className="menu__pill"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls="menu-panel"
          data-cursor
        >
          <span>Menu</span>
          <span className="menu__icon" aria-hidden="true">
            <i />
            <i />
          </span>
        </button>
      </motion.div>
      </div>
    </>
  );
}
