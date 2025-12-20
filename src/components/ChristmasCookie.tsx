import { motion, useReducedMotion } from "framer-motion";
import type { Easing } from "framer-motion";

interface ChristmasCookieProps {
  name: string;
  isVisible: boolean;
}

const ChristmasCookie = ({ name, isVisible }: ChristmasCookieProps) => {
  const prefersReducedMotion = useReducedMotion();
  
  // Aesthetically placed chocolate chips
  const chips = [
    { cx: 35, cy: 18, rx: 6, ry: 4, rotate: -8 },
    { cx: 62, cy: 20, rx: 5, ry: 3.5, rotate: 12 },
    { cx: 22, cy: 28, rx: 5.5, ry: 3.5, rotate: -15 },
    { cx: 75, cy: 30, rx: 6.5, ry: 4, rotate: 5 },
    { cx: 15, cy: 42, rx: 4.5, ry: 3, rotate: 20 },
    { cx: 85, cy: 45, rx: 5, ry: 3.5, rotate: -10 },
    { cx: 20, cy: 60, rx: 6, ry: 4, rotate: 8 },
    { cx: 82, cy: 58, rx: 5.5, ry: 3.5, rotate: -18 },
    { cx: 30, cy: 72, rx: 5, ry: 3.5, rotate: 15 },
    { cx: 68, cy: 74, rx: 6.5, ry: 4, rotate: -5 },
    { cx: 45, cy: 82, rx: 4.5, ry: 3, rotate: -12 },
    { cx: 58, cy: 84, rx: 5.5, ry: 3.5, rotate: 22 },
  ];

  if (!isVisible) return null;

  const smoothEase: Easing = [0.25, 0.46, 0.45, 0.94];
  const animDuration = prefersReducedMotion ? 0.15 : 0.45;

  return (
    <motion.div
      initial={{ opacity: 0, scale: prefersReducedMotion ? 1 : 0.98, y: prefersReducedMotion ? 0 : 8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: animDuration, ease: smoothEase }}
      className="relative w-72 h-72 md:w-80 md:h-80"
      style={{ willChange: "transform, opacity" }}
    >
      {/* Layer 1: Glow (background) */}
      <div 
        className="absolute -inset-6 rounded-full blur-2xl -z-10 pointer-events-none"
        style={{
          background: "radial-gradient(circle, hsl(35 55% 55% / 0.35) 0%, transparent 70%)",
        }}
        aria-hidden="true"
      />

      {/* Layer 2: Cookie Base (SVG) */}
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 w-full h-full"
        aria-label="Cookie"
        role="img"
      >
        <defs>
          {/* Cookie gradient */}
          <radialGradient id="cookieGradient" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor="hsl(38 48% 66%)" />
            <stop offset="50%" stopColor="hsl(33 42% 56%)" />
            <stop offset="100%" stopColor="hsl(28 38% 48%)" />
          </radialGradient>
          
          {/* Highlight gradient */}
          <radialGradient id="cookieHighlight" cx="30%" cy="25%" r="40%">
            <stop offset="0%" stopColor="hsl(42 50% 72%)" stopOpacity="0.5" />
            <stop offset="100%" stopColor="hsl(35 40% 60%)" stopOpacity="0" />
          </radialGradient>
          
          {/* Shadow gradient */}
          <radialGradient id="cookieShadow" cx="60%" cy="70%" r="50%">
            <stop offset="0%" stopColor="hsl(25 40% 40%)" stopOpacity="0.3" />
            <stop offset="100%" stopColor="hsl(28 35% 45%)" stopOpacity="0" />
          </radialGradient>

          {/* Chocolate chip gradient */}
          <linearGradient id="chipGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(22 55% 28%)" />
            <stop offset="50%" stopColor="hsl(18 50% 18%)" />
            <stop offset="100%" stopColor="hsl(15 45% 12%)" />
          </linearGradient>

          {/* Drop shadow filter */}
          <filter id="cookieDropShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="hsl(28 45% 25%)" floodOpacity="0.35" />
          </filter>

          {/* Chip shadow */}
          <filter id="chipShadow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="1" stdDeviation="0.8" floodColor="hsl(15 40% 10%)" floodOpacity="0.4" />
          </filter>

          {/* Noise texture */}
          <filter id="noiseTexture">
            <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="3" result="noise" />
            <feBlend in="SourceGraphic" in2="noise" mode="overlay" />
          </filter>
        </defs>

        {/* Cookie base circle */}
        <circle
          cx="50"
          cy="50"
          r="46"
          fill="url(#cookieGradient)"
          filter="url(#cookieDropShadow)"
        />
        
        {/* Highlight layer */}
        <circle
          cx="50"
          cy="50"
          r="44"
          fill="url(#cookieHighlight)"
        />
        
        {/* Shadow layer */}
        <circle
          cx="50"
          cy="50"
          r="44"
          fill="url(#cookieShadow)"
        />

        {/* Inner edge definition */}
        <circle
          cx="50"
          cy="50"
          r="43"
          fill="none"
          stroke="hsl(40 45% 70%)"
          strokeWidth="0.5"
          opacity="0.2"
        />
      </svg>

      {/* Layer 3: Chocolate Chips (SVG) */}
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        {chips.map((chip, index) => (
          <motion.ellipse
            key={index}
            cx={chip.cx}
            cy={chip.cy}
            rx={chip.rx}
            ry={chip.ry}
            fill="url(#chipGradient)"
            filter="url(#chipShadow)"
            transform={`rotate(${chip.rotate} ${chip.cx} ${chip.cy})`}
            initial={{ opacity: 0 }}
            animate={{ 
              opacity: 1,
              cy: prefersReducedMotion ? chip.cy : [chip.cy, chip.cy - 0.8, chip.cy, chip.cy + 0.8, chip.cy]
            }}
            transition={{
              opacity: { delay: prefersReducedMotion ? 0 : 0.25 + index * 0.03, duration: 0.3 },
              cy: { 
                delay: index * 0.2, 
                duration: 5 + index * 0.3, 
                repeat: Infinity, 
                ease: "easeInOut" as const 
              }
            }}
          />
        ))}
      </svg>

      {/* Layer 4: Icing Text */}
      <motion.div
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: prefersReducedMotion ? 0.15 : 0.4, duration: 0.3 }}
      >
        <motion.div
          className="overflow-hidden"
          initial={{ clipPath: prefersReducedMotion ? "inset(0)" : "inset(0 100% 0 0)" }}
          animate={{ clipPath: "inset(0 0% 0 0)" }}
          transition={{ 
            delay: prefersReducedMotion ? 0 : 0.5, 
            duration: prefersReducedMotion ? 0.1 : 0.7,
            ease: smoothEase
          }}
        >
          <span
            className="font-script text-3xl md:text-4xl text-center px-4 leading-tight block whitespace-nowrap select-none"
            style={{
              color: "hsl(48 35% 96%)",
              textShadow: `
                0 2px 4px hsl(25 30% 30% / 0.3),
                0 1px 0 hsl(42 28% 90%),
                1px 1px 0 hsl(38 22% 85%),
                -1px 0 0 hsl(45 25% 92%)
              `,
              letterSpacing: "0.01em",
              WebkitFontSmoothing: "antialiased",
            }}
          >
            {name}
          </span>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

export default ChristmasCookie;
