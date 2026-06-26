import { useSound } from "../context/EntryContext";
import "./MuteButton.css";

export default function MuteButton() {
  const { soundOn, toggleSound } = useSound();
  return (
    <button
      type="button"
      className={`mute ${soundOn ? "is-on" : ""}`}
      onClick={toggleSound}
      aria-pressed={soundOn}
      aria-label={soundOn ? "Mute ambient sound" : "Play ambient sound"}
      data-cursor
    >
      {soundOn ? (
        <span className="mute__bars" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </span>
      ) : (
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path
            d="M4 9v6h4l5 4V5L8 9H4z"
            fill="currentColor"
          />
          <path
            d="M16 9l5 5M21 9l-5 5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      )}
    </button>
  );
}
