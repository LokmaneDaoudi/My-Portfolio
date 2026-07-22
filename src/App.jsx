import { useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import { AnimatePresence, MotionConfig } from "framer-motion";

import { EntryProvider, useEntry } from "./context/EntryContext";
import Cursor from "./components/Cursor";
import Grain from "./components/Grain";
import Header from "./components/Header";
import MuteButton from "./components/MuteButton";
import IntroGate from "./components/IntroGate";

import Works from "./pages/Works";
import ProjectDetail from "./pages/ProjectDetail";
import About from "./pages/About";
import Resume from "./pages/Resume";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Works />} />
        <Route path="/work/:slug" element={<ProjectDetail />} />
        <Route path="/about" element={<About />} />
        <Route path="/resume" element={<Resume />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AnimatePresence>
  );
}

function Shell() {
  const { entered } = useEntry();
  return (
    <>
      <Cursor />
      <Header />
      <main id="main">
        <ScrollToTop />
        <AnimatedRoutes />
      </main>
      <MuteButton />
      <AnimatePresence>{!entered && <IntroGate key="gate" />}</AnimatePresence>
      <Grain />
    </>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <EntryProvider>
          <Shell />
        </EntryProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}
