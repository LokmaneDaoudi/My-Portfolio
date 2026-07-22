import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { startAudio, setMuted as engineSetMuted } from "../lib/audioEngine";

const SoundContext = createContext(null);

export function EntryProvider({ children }) {
  // Sound is on by default; the ambient layer starts on the first gesture
  // (browsers block audio until then). The UI sound effects self-arm in sfx.js.
  const [soundOn, setSoundOn] = useState(true);
  // Intro gate shows on every load.
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const arm = () => {
      if (soundOn) {
        startAudio();
        engineSetMuted(false);
      }
      window.removeEventListener("pointerdown", arm);
      window.removeEventListener("keydown", arm);
      window.removeEventListener("touchstart", arm);
    };
    window.addEventListener("pointerdown", arm);
    window.addEventListener("keydown", arm);
    window.addEventListener("touchstart", arm);
    return () => {
      window.removeEventListener("pointerdown", arm);
      window.removeEventListener("keydown", arm);
      window.removeEventListener("touchstart", arm);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleSound = useCallback(() => {
    setSoundOn((prev) => {
      const next = !prev;
      if (next) startAudio();
      engineSetMuted(!next);
      return next;
    });
  }, []);

  const enter = useCallback((withSound) => {
    startAudio();
    engineSetMuted(!withSound ? true : false);
    setSoundOn(withSound);
    setEntered(true);
  }, []);

  return (
    <SoundContext.Provider value={{ soundOn, toggleSound, entered, enter }}>
      {children}
    </SoundContext.Provider>
  );
}

export function useSound() {
  const ctx = useContext(SoundContext);
  if (!ctx) throw new Error("useSound must be used within EntryProvider");
  return ctx;
}

export function useEntry() {
  const ctx = useContext(SoundContext);
  if (!ctx) throw new Error("useEntry must be used within EntryProvider");
  return ctx;
}
