import { motion } from "framer-motion";

const EASE = [0.16, 1, 0.3, 1];

export default function PageWrapper({ children, className = "" }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } }}
      exit={{ opacity: 0, y: -12, transition: { duration: 0.35, ease: [0.7, 0, 0.84, 0] } }}
    >
      {children}
    </motion.div>
  );
}
