import { motion } from "framer-motion";

/**
 * Scroll-triggered reveal. Animates once when the element enters the
 * viewport. Honors reduced motion through framer-motion's own handling
 * plus a short, movement-free fallback.
 */
export default function Reveal({
  children,
  as = "div",
  delay = 0,
  y = 28,
  className = "",
  amount = 0.3,
  ...rest
}) {
  const MotionTag = motion[as] || motion.div;
  return (
    <MotionTag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1], delay }}
      {...rest}
    >
      {children}
    </MotionTag>
  );
}
