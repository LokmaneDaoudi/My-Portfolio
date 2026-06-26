import "./Marquee.css";

/**
 * Seamless looping marquee. The track is rendered twice and translated by
 * -50%, so the second copy lands exactly where the first started.
 */
export default function Marquee({
  text = "showreel",
  tail = "2025",
  speed = 22,
  className = "",
}) {
  const copies = Array.from({ length: 8 });

  return (
    <div className={`marquee ${className}`} role="presentation">
      <div
        className="marquee__track"
        style={{ animationDuration: `${speed}s` }}
      >
        {copies.map((_, i) => (
          <span key={`a-${i}`} className="marquee__unit" aria-hidden="true">
            <span>{text}</span>
            <span className="marquee__star">✲</span>
            <span className="marquee__tail">{tail}</span>
            <span className="marquee__dot">•</span>
          </span>
        ))}
        {copies.map((_, i) => (
          <span key={`b-${i}`} className="marquee__unit" aria-hidden="true">
            <span>{text}</span>
            <span className="marquee__star">✲</span>
            <span className="marquee__tail">{tail}</span>
            <span className="marquee__dot">•</span>
          </span>
        ))}
      </div>
      <span className="sr-only">
        {text} {tail}
      </span>
    </div>
  );
}
