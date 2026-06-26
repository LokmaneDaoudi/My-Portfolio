import { useEntry } from "../context/EntryContext";
import "./SoundToggle.css";

export default function SoundToggle({ tone = "ink" }) {
  const { soundOn, toggleSound } = useEntry();

  return (
    <button
      type="button"
      className={`sound-toggle tone-${tone} ${soundOn ? "is-on" : ""}`}
      onClick={toggleSound}
      aria-pressed={soundOn}
      data-cursor
      aria-label={soundOn ? "Mute ambient sound" : "Play ambient sound"}
    >
      <span className="sound-toggle__bars" aria-hidden="true">
        <i style={{ "--d": "0ms" }} />
        <i style={{ "--d": "150ms" }} />
        <i style={{ "--d": "300ms" }} />
        <i style={{ "--d": "90ms" }} />
      </span>
      <span className="sound-toggle__label mono">
        {soundOn ? "sound on" : "sound off"}
      </span>
    </button>
  );
}
