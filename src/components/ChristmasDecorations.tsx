import { motion, useReducedMotion } from "framer-motion";

const ChristmasDecorations = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-[1]" aria-hidden="true">
      {/* Static decorative snowflakes - layered behind content */}
      <svg
        className="absolute top-[10%] left-[5%] w-16 h-16 md:w-24 md:h-24 opacity-[0.12]"
        viewBox="0 0 100 100"
        fill="white"
      >
        <path d="M50 0L52 40L60 35L55 45L95 50L55 55L60 65L52 60L50 100L48 60L40 65L45 55L5 50L45 45L40 35L48 40Z" />
      </svg>

      <svg
        className="absolute top-[25%] right-[8%] w-12 h-12 md:w-20 md:h-20 opacity-[0.08]"
        viewBox="0 0 100 100"
        fill="white"
      >
        <path d="M50 0L52 40L60 35L55 45L95 50L55 55L60 65L52 60L50 100L48 60L40 65L45 55L5 50L45 45L40 35L48 40Z" />
      </svg>

      <svg
        className="absolute bottom-[20%] left-[12%] w-10 h-10 md:w-16 md:h-16 opacity-[0.1]"
        viewBox="0 0 100 100"
        fill="white"
      >
        <path d="M50 0L52 40L60 35L55 45L95 50L55 55L60 65L52 60L50 100L48 60L40 65L45 55L5 50L45 45L40 35L48 40Z" />
      </svg>

      <svg
        className="absolute bottom-[35%] right-[15%] w-8 h-8 md:w-14 md:h-14 opacity-[0.06]"
        viewBox="0 0 100 100"
        fill="white"
      >
        <path d="M50 0L52 40L60 35L55 45L95 50L55 55L60 65L52 60L50 100L48 60L40 65L45 55L5 50L45 45L40 35L48 40Z" />
      </svg>

      {/* Christmas ornaments / baubles */}
      <motion.div
        className="absolute top-[8%] right-[20%] md:right-[25%]"
        animate={prefersReducedMotion ? {} : { y: [0, -5, 0], rotate: [-2, 2, -2] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      >
        <svg className="w-8 h-10 md:w-12 md:h-14" viewBox="0 0 40 50" fill="none">
          {/* String */}
          <path d="M20 0V8" stroke="hsl(45, 60%, 70%)" strokeWidth="1.5" />
          {/* Cap */}
          <rect x="16" y="6" width="8" height="4" rx="1" fill="hsl(45, 70%, 55%)" />
          {/* Bauble */}
          <circle cx="20" cy="28" r="16" fill="url(#baubleGradient1)" />
          <circle cx="14" cy="22" r="4" fill="white" fillOpacity="0.3" />
          <defs>
            <radialGradient id="baubleGradient1" cx="0.3" cy="0.3">
              <stop offset="0%" stopColor="hsl(0, 75%, 55%)" />
              <stop offset="100%" stopColor="hsl(0, 65%, 35%)" />
            </radialGradient>
          </defs>
        </svg>
      </motion.div>

      <motion.div
        className="absolute top-[15%] left-[10%] md:left-[15%]"
        animate={prefersReducedMotion ? {} : { y: [0, -4, 0], rotate: [2, -2, 2] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
      >
        <svg className="w-6 h-8 md:w-10 md:h-12" viewBox="0 0 40 50" fill="none">
          <path d="M20 0V8" stroke="hsl(45, 60%, 70%)" strokeWidth="1.5" />
          <rect x="16" y="6" width="8" height="4" rx="1" fill="hsl(45, 70%, 55%)" />
          <circle cx="20" cy="28" r="16" fill="url(#baubleGradient2)" />
          <circle cx="14" cy="22" r="4" fill="white" fillOpacity="0.3" />
          <defs>
            <radialGradient id="baubleGradient2" cx="0.3" cy="0.3">
              <stop offset="0%" stopColor="hsl(45, 80%, 60%)" />
              <stop offset="100%" stopColor="hsl(35, 70%, 40%)" />
            </radialGradient>
          </defs>
        </svg>
      </motion.div>

      <motion.div
        className="absolute bottom-[12%] right-[8%] md:right-[12%]"
        animate={prefersReducedMotion ? {} : { y: [0, -3, 0], rotate: [-1, 1, -1] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 2 }}
      >
        <svg className="w-7 h-9 md:w-10 md:h-12" viewBox="0 0 40 50" fill="none">
          <path d="M20 0V8" stroke="hsl(45, 60%, 70%)" strokeWidth="1.5" />
          <rect x="16" y="6" width="8" height="4" rx="1" fill="hsl(45, 70%, 55%)" />
          <circle cx="20" cy="28" r="16" fill="url(#baubleGradient3)" />
          <circle cx="14" cy="22" r="4" fill="white" fillOpacity="0.3" />
          <defs>
            <radialGradient id="baubleGradient3" cx="0.3" cy="0.3">
              <stop offset="0%" stopColor="hsl(120, 50%, 45%)" />
              <stop offset="100%" stopColor="hsl(140, 45%, 28%)" />
            </radialGradient>
          </defs>
        </svg>
      </motion.div>

      {/* Stars */}
      <motion.svg
        className="absolute top-[5%] left-[30%] w-4 h-4 md:w-6 md:h-6"
        viewBox="0 0 24 24"
        fill="hsl(45, 90%, 70%)"
        animate={prefersReducedMotion ? {} : { opacity: [0.4, 0.8, 0.4], scale: [1, 1.1, 1] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      >
        <path d="M12 2L13.09 8.26L19 7L14.74 11.26L21 14L14.74 15.09L19 21L12 17.5L5 21L9.26 15.09L3 14L9.26 11.26L5 7L10.91 8.26L12 2Z" />
      </motion.svg>

      <motion.svg
        className="absolute top-[18%] right-[35%] w-3 h-3 md:w-4 md:h-4"
        viewBox="0 0 24 24"
        fill="hsl(45, 85%, 75%)"
        animate={prefersReducedMotion ? {} : { opacity: [0.3, 0.7, 0.3], scale: [1, 1.15, 1] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
      >
        <path d="M12 2L13.09 8.26L19 7L14.74 11.26L21 14L14.74 15.09L19 21L12 17.5L5 21L9.26 15.09L3 14L9.26 11.26L5 7L10.91 8.26L12 2Z" />
      </motion.svg>

      <motion.svg
        className="absolute bottom-[25%] left-[25%] w-3 h-3 md:w-5 md:h-5"
        viewBox="0 0 24 24"
        fill="hsl(45, 80%, 65%)"
        animate={prefersReducedMotion ? {} : { opacity: [0.35, 0.75, 0.35], scale: [1, 1.12, 1] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
      >
        <path d="M12 2L13.09 8.26L19 7L14.74 11.26L21 14L14.74 15.09L19 21L12 17.5L5 21L9.26 15.09L3 14L9.26 11.26L5 7L10.91 8.26L12 2Z" />
      </motion.svg>
    </div>
  );
};

export default ChristmasDecorations;
